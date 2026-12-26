import { Router } from 'express';
import { Order } from '../models/Order.js';
import { MenuItem } from '../models/MenuItem.js';
import { Category } from '../models/Category.js';
import { Reservation } from '../models/Reservation.js';
import { User } from '../models/User.js';
import { RestaurantInfo } from '../models/RestaurantInfo.js';
import { AuditLog } from '../models/AuditLog.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  categorySchema,
  menuItemPatchSchema,
  menuItemSchema,
  restaurantInfoPatchSchema,
  updateOrderStatusSchema,
  updateReservationStatusSchema,
} from '../validators/schemas.js';
import { AppError, isObjectId, paramStr, roundMoney, slugify } from '../utils/errors.js';
import { recordAuditLog } from '../utils/audit.js';

export const adminRouter = Router();

// Enforce admin RBAC on every route inside /api/admin
adminRouter.use(...requireAdmin);

adminRouter.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const today = new Date().toISOString().slice(0, 10);

    const [
      totalOrders,
      activeOrders,
      deliveredOrders,
      revenueAgg,
      todayReservations,
      totalCustomers,
      totalMenuItems,
      unavailableItems,
      unverifiedPriceItems,
      recentOrders,
      statusBreakdown,
      topItems,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'] } }),
      Order.countDocuments({ status: 'delivered' }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$pricing.totalInr' }, avg: { $avg: '$pricing.totalInr' } } },
      ]),
      Reservation.countDocuments({ date: today, status: { $in: ['pending', 'confirmed', 'seated'] } }),
      User.countDocuments({ role: 'customer' }),
      MenuItem.countDocuments(),
      MenuItem.countDocuments({ isAvailable: false }),
      MenuItem.countDocuments({ isPriceVerified: false }),
      Order.find().sort({ createdAt: -1 }).limit(8).select('orderNumber customerName pricing status payment createdAt'),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.name',
            unitsSold: { $sum: '$items.quantity' },
            revenueInr: { $sum: '$items.lineTotalInr' },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 6 },
      ]),
    ]);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          orders: { $sum: 1 },
          revenueInr: { $sum: '$pricing.totalInr' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        metrics: {
          totalOrders,
          activeOrders,
          deliveredOrders,
          demoRevenueInr: roundMoney(revenueAgg[0]?.total || 0),
          averageOrderValueInr: roundMoney(revenueAgg[0]?.avg || 0),
          todayReservations,
          totalCustomers,
          totalMenuItems,
          unavailableItems,
          unverifiedPriceItems,
        },
        recentOrders,
        statusBreakdown,
        topItems,
        dailyRevenue,
      },
    });
  }),
);

// --- ORDERS ---
adminRouter.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: { orders } });
  }),
);

adminRouter.patch(
  '/orders/:id/status',
  validate(updateOrderStatusSchema),
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid order ID.', 'INVALID_ID');
    }
    const order = await Order.findById(id);
    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
    }

    const previousStatus = order.status;
    order.status = req.body.status;
    order.statusHistory.push({
      status: req.body.status,
      note: req.body.note || `Updated by ${req.user!.name}`,
      updatedAt: new Date(),
      updatedBy: req.user!.id as unknown as typeof order.user,
    });
    await order.save();

    await recordAuditLog({
      req,
      action: 'ORDER_STATUS_UPDATED',
      entityType: 'Order',
      entityId: order._id.toString(),
      summary: `Order ${order.orderNumber} status changed: ${previousStatus} -> ${order.status}`,
    });

    res.json({ success: true, data: { order } });
  }),
);

// --- CATEGORIES ---
adminRouter.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
    res.json({ success: true, data: { categories } });
  }),
);

adminRouter.post(
  '/categories',
  validate(categorySchema),
  asyncHandler(async (req, res) => {
    const slug = slugify(req.body.slug || req.body.name);
    const category = await Category.create({ ...req.body, slug });

    await recordAuditLog({
      req,
      action: 'CATEGORY_CREATED',
      entityType: 'Category',
      entityId: category._id.toString(),
      summary: `Created category "${category.name}"`,
    });

    res.status(201).json({ success: true, data: { category } });
  }),
);

adminRouter.patch(
  '/categories/:id',
  validate(categorySchema.partial()),
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid category ID.', 'INVALID_ID');
    }
    const updates = { ...req.body };
    if (updates.slug) updates.slug = slugify(updates.slug);

    const category = await Category.findByIdAndUpdate(id, { $set: updates }, { new: true });
    if (!category) {
      throw new AppError(404, 'Category not found.', 'CATEGORY_NOT_FOUND');
    }

    await recordAuditLog({
      req,
      action: 'CATEGORY_UPDATED',
      entityType: 'Category',
      entityId: category._id.toString(),
      summary: `Updated category "${category.name}"`,
    });

    res.json({ success: true, data: { category } });
  }),
);

adminRouter.delete(
  '/categories/:id',
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid category ID.', 'INVALID_ID');
    }

    const itemCount = await MenuItem.countDocuments({ category: id });
    if (itemCount > 0) {
      throw new AppError(
        409,
        `Cannot delete category while ${itemCount} menu item(s) belong to it.`,
        'CATEGORY_IN_USE',
      );
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError(404, 'Category not found.', 'CATEGORY_NOT_FOUND');
    }

    await recordAuditLog({
      req,
      action: 'CATEGORY_DELETED',
      entityType: 'Category',
      entityId: id,
      summary: `Deleted category "${deleted.name}"`,
    });

    res.json({ success: true, data: { deletedId: id } });
  }),
);

// --- MENU ITEMS ---
adminRouter.get(
  '/menu',
  asyncHandler(async (_req, res) => {
    const items = await MenuItem.find()
      .populate('category', 'name slug')
      .sort({ sortOrder: 1, name: 1 });
    res.json({ success: true, data: { items } });
  }),
);

adminRouter.post(
  '/menu',
  validate(menuItemSchema),
  asyncHandler(async (req, res) => {
    const category = await Category.findById(req.body.category);
    if (!category) {
      throw new AppError(400, 'Selected category does not exist.', 'CATEGORY_NOT_FOUND');
    }

    const baseSlug = slugify(req.body.slug || req.body.name);
    const exists = await MenuItem.exists({ slug: baseSlug });
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const item = await MenuItem.create({ ...req.body, slug });
    await item.populate('category', 'name slug');

    await recordAuditLog({
      req,
      action: 'MENU_ITEM_CREATED',
      entityType: 'MenuItem',
      entityId: item._id.toString(),
      summary: `Created menu item "${item.name}" (INR ${item.priceInr})`,
    });

    res.status(201).json({ success: true, data: { item } });
  }),
);

adminRouter.patch(
  '/menu/:id',
  validate(menuItemPatchSchema),
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid menu item ID.', 'INVALID_ID');
    }

    const updates = { ...req.body };
    if (updates.category) {
      const catExists = await Category.exists({ _id: updates.category });
      if (!catExists) {
        throw new AppError(400, 'Selected category does not exist.', 'CATEGORY_NOT_FOUND');
      }
    }
    if (updates.slug) updates.slug = slugify(updates.slug);

    const item = await MenuItem.findByIdAndUpdate(id, { $set: updates }, { new: true }).populate(
      'category',
      'name slug',
    );
    if (!item) {
      throw new AppError(404, 'Menu item not found.', 'MENU_ITEM_NOT_FOUND');
    }

    await recordAuditLog({
      req,
      action: 'MENU_ITEM_UPDATED',
      entityType: 'MenuItem',
      entityId: item._id.toString(),
      summary: `Updated menu item "${item.name}" (INR ${item.priceInr}, available: ${item.isAvailable})`,
      metadata: { updatedFields: Object.keys(updates) },
    });

    res.json({ success: true, data: { item } });
  }),
);

adminRouter.delete(
  '/menu/:id',
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid menu item ID.', 'INVALID_ID');
    }

    const deleted = await MenuItem.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError(404, 'Menu item not found.', 'MENU_ITEM_NOT_FOUND');
    }

    await recordAuditLog({
      req,
      action: 'MENU_ITEM_DELETED',
      entityType: 'MenuItem',
      entityId: id,
      summary: `Deleted menu item "${deleted.name}"`,
    });

    res.json({ success: true, data: { deletedId: id } });
  }),
);

// --- RESERVATIONS ---
adminRouter.get(
  '/reservations',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
      filter.date = req.query.date;
    }

    const reservations = await Reservation.find(filter).sort({ date: -1, timeSlot: 1 }).limit(150);
    res.json({ success: true, data: { reservations } });
  }),
);

adminRouter.patch(
  '/reservations/:id/status',
  validate(updateReservationStatusSchema),
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid reservation ID.', 'INVALID_ID');
    }

    const reservation = await Reservation.findByIdAndUpdate(
      id,
      { $set: { status: req.body.status } },
      { new: true },
    );
    if (!reservation) {
      throw new AppError(404, 'Reservation not found.', 'RESERVATION_NOT_FOUND');
    }

    await recordAuditLog({
      req,
      action: 'RESERVATION_STATUS_UPDATED',
      entityType: 'Reservation',
      entityId: reservation._id.toString(),
      summary: `Reservation ${reservation.reservationCode} status set to ${reservation.status}`,
    });

    res.json({ success: true, data: { reservation } });
  }),
);

// --- CUSTOMERS ---
adminRouter.get(
  '/customers',
  asyncHandler(async (_req, res) => {
    const customers = await User.find({ role: 'customer' })
      .sort({ createdAt: -1 })
      .select('name email phone isActive lastLoginAt createdAt addresses')
      .limit(150);

    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpentInr: { $sum: '$pricing.totalInr' },
        },
      },
    ]);

    const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));

    const enriched = customers.map((c) => {
      const stats = statsMap.get(c._id.toString());
      return {
        ...c.toJSON(),
        addressCount: c.addresses.length,
        orderCount: stats?.orderCount || 0,
        totalSpentInr: roundMoney(stats?.totalSpentInr || 0),
      };
    });

    res.json({ success: true, data: { customers: enriched } });
  }),
);

// --- RESTAURANT INFO ---
adminRouter.patch(
  '/restaurant-info',
  validate(restaurantInfoPatchSchema),
  asyncHandler(async (req, res) => {
    const current = await RestaurantInfo.findOne({ slug: 'arabeiq-tirupati' });
    if (!current) {
      throw new AppError(404, 'Restaurant info record not found.', 'INFO_NOT_FOUND');
    }

    const body = req.body;
    if (body.location) {
      current.location = { ...current.location, ...body.location };
      delete body.location;
    }
    if (body.socialLinks) {
      current.socialLinks = { ...current.socialLinks, ...body.socialLinks };
      delete body.socialLinks;
    }
    if (body.reservationSettings) {
      current.reservationSettings = { ...current.reservationSettings, ...body.reservationSettings };
      delete body.reservationSettings;
    }

    Object.assign(current, body);
    await current.save();

    await recordAuditLog({
      req,
      action: 'RESTAURANT_INFO_UPDATED',
      entityType: 'RestaurantInfo',
      entityId: current._id.toString(),
      summary: 'Updated restaurant profile / business settings',
      metadata: { fields: Object.keys(req.body) },
    });

    res.json({ success: true, data: { info: current } });
  }),
);

// --- AUDIT LOGS ---
adminRouter.get(
  '/audit-logs',
  asyncHandler(async (req, res) => {
    const limit = Math.min(200, Math.max(10, Number(req.query.limit) || 60));
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit);
    res.json({ success: true, data: { logs } });
  }),
);
