import { Router } from 'express';
import crypto from 'node:crypto';
import { MenuItem } from '../models/MenuItem.js';
import { Order, IOrderItem } from '../models/Order.js';
import { RestaurantInfo } from '../models/RestaurantInfo.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { writeLimiter } from '../middleware/rateLimit.js';
import { createOrderSchema } from '../validators/schemas.js';
import { AppError, isObjectId, paramStr, roundMoney } from '../utils/errors.js';
import { getPaymentGateway } from '../services/paymentGateway.js';
import { recordAuditLog } from '../utils/audit.js';

export const orderRouter = Router();

orderRouter.use(requireAuth);

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(10000, 99999);
  return `ARQ-${year}-${suffix}`;
}

orderRouter.post(
  '/',
  writeLimiter,
  validate(createOrderSchema),
  asyncHandler(async (req, res) => {
    const { items: requestedItems, fulfillmentType, contactPhone, deliveryAddress, notes } = req.body;

    // Combine duplicate menuItemIds defensively
    const qtyMap = new Map<string, number>();
    for (const entry of requestedItems) {
      const nextQty = (qtyMap.get(entry.menuItemId) || 0) + entry.quantity;
      if (nextQty > 30) {
        throw new AppError(400, 'Maximum 30 units per dish in a single order.', 'QTY_LIMIT');
      }
      qtyMap.set(entry.menuItemId, nextQty);
    }

    const ids = Array.from(qtyMap.keys());
    const dbItems = await MenuItem.find({ _id: { $in: ids } });

    if (dbItems.length !== ids.length) {
      throw new AppError(400, 'One or more dishes in your cart no longer exist.', 'ITEM_NOT_FOUND');
    }

    const orderItems: IOrderItem[] = [];
    let subtotalInr = 0;
    let containsUnverifiedSamplePrices = false;

    for (const dbItem of dbItems) {
      if (!dbItem.isAvailable) {
        throw new AppError(
          409,
          `"${dbItem.name}" is currently unavailable. Please remove it from your cart.`,
          'ITEM_UNAVAILABLE',
        );
      }

      const quantity = qtyMap.get(dbItem._id.toString())!;
      // Always compute prices exclusively from trusted MongoDB records
      const unitPriceInr = roundMoney(dbItem.priceInr);
      const lineTotalInr = roundMoney(unitPriceInr * quantity);
      subtotalInr = roundMoney(subtotalInr + lineTotalInr);

      if (!dbItem.isPriceVerified || dbItem.isSampleData) {
        containsUnverifiedSamplePrices = true;
      }

      orderItems.push({
        menuItem: dbItem._id,
        name: dbItem.name,
        unitPriceInr,
        quantity,
        lineTotalInr,
        isVegetarian: dbItem.isVegetarian,
        isPriceVerified: dbItem.isPriceVerified,
        image: dbItem.image,
      });
    }

    const info = await RestaurantInfo.findOne({ slug: 'arabeiq-tirupati' });
    const taxRatePercent = info?.taxRatePercent ?? 5;
    const baseDeliveryFee = info?.deliveryFeeInr ?? 40;
    const freeDeliveryThreshold = info?.freeDeliveryThresholdInr ?? 999;

    const taxInr = roundMoney((subtotalInr * taxRatePercent) / 100);
    const deliveryFeeInr =
      fulfillmentType === 'pickup' || subtotalInr >= freeDeliveryThreshold ? 0 : roundMoney(baseDeliveryFee);
    const totalInr = roundMoney(subtotalInr + taxInr + deliveryFeeInr);

    const orderNumber = generateOrderNumber();
    const gateway = getPaymentGateway();
    const payment = await gateway.createDemoOrLiveCharge({
      orderNumber,
      amountInr: totalInr,
      currency: 'INR',
      customerEmail: req.user!.email,
      customerPhone: contactPhone,
    });

    const order = await Order.create({
      orderNumber,
      user: req.user!.id,
      customerName: req.user!.name,
      customerEmail: req.user!.email,
      contactPhone,
      fulfillmentType,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : undefined,
      notes,
      items: orderItems,
      pricing: {
        currency: 'INR',
        subtotalInr,
        taxRatePercent,
        taxInr,
        deliveryFeeInr,
        totalInr,
        containsUnverifiedSamplePrices,
      },
      payment,
      status: 'confirmed',
      statusHistory: [
        {
          status: 'confirmed',
          note: 'Demo order received and confirmed.',
          updatedAt: new Date(),
        },
      ],
    });

    await recordAuditLog({
      req,
      action: 'ORDER_CREATED',
      entityType: 'Order',
      entityId: order._id.toString(),
      summary: `Order ${order.orderNumber} placed (INR ${order.pricing.totalInr}, mode: ${payment.mode})`,
      metadata: { orderNumber: order.orderNumber, totalInr: order.pricing.totalInr },
    });

    res.status(201).json({ success: true, data: { order } });
  }),
);

orderRouter.get(
  '/my',
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user!.id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: { orders } });
  }),
);

orderRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    const query = isObjectId(id) ? { _id: id } : { orderNumber: id.toUpperCase() };
    const order = await Order.findOne(query);

    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
    }

    if (order.user.toString() !== req.user!.id && req.user!.role !== 'admin') {
      throw new AppError(403, 'You do not have access to this order.', 'FORBIDDEN');
    }

    res.json({ success: true, data: { order } });
  }),
);

orderRouter.post(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid order ID.', 'INVALID_ID');
    }

    const order = await Order.findById(id);
    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
    }

    if (order.user.toString() !== req.user!.id && req.user!.role !== 'admin') {
      throw new AppError(403, 'You do not have access to this order.', 'FORBIDDEN');
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      throw new AppError(
        409,
        `Orders in "${order.status}" state can no longer be cancelled.`,
        'CANNOT_CANCEL',
      );
    }

    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: 'Cancelled by customer.',
      updatedAt: new Date(),
    });
    await order.save();

    res.json({ success: true, data: { order } });
  }),
);
