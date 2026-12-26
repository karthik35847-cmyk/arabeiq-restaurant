import mongoose, { Schema, Document, Types } from 'mongoose';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface IOrderItem {
  menuItem: Types.ObjectId;
  name: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
  isVegetarian: boolean;
  isPriceVerified: boolean;
  image: string;
}

export interface IOrderAddress {
  label: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface IOrderStatusEvent {
  status: OrderStatus;
  note: string;
  updatedAt: Date;
  updatedBy?: Types.ObjectId;
}

export interface IOrder extends Document {
  orderNumber: string;
  user: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  contactPhone: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress?: IOrderAddress;
  notes: string;
  items: IOrderItem[];
  pricing: {
    currency: 'INR';
    subtotalInr: number;
    taxRatePercent: number;
    taxInr: number;
    deliveryFeeInr: number;
    totalInr: number;
    containsUnverifiedSamplePrices: boolean;
  };
  payment: {
    mode: 'demo' | 'live';
    provider: 'none' | 'razorpay' | 'stripe';
    status: 'demo_paid' | 'pending_capture' | 'failed';
    transactionRef: string;
    message: string;
  };
  status: OrderStatus;
  statusHistory: IOrderStatusEvent[];
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    menuItem: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: { type: String, required: true, trim: true },
    unitPriceInr: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 30 },
    lineTotalInr: { type: Number, required: true, min: 0 },
    isVegetarian: { type: Boolean, default: false },
    isPriceVerified: { type: Boolean, default: false },
    image: { type: String, default: '' },
  },
  { _id: false },
);

const orderAddressSchema = new Schema<IOrderAddress>(
  {
    label: { type: String, trim: true, maxlength: 40, default: 'Delivery' },
    line1: { type: String, required: true, trim: true, maxlength: 160 },
    line2: { type: String, trim: true, maxlength: 160, default: '' },
    landmark: { type: String, trim: true, maxlength: 120, default: '' },
    city: { type: String, required: true, trim: true, maxlength: 60 },
    state: { type: String, required: true, trim: true, maxlength: 60 },
    pincode: { type: String, required: true, trim: true, maxlength: 10 },
  },
  { _id: false },
);

const orderStatusEventSchema = new Schema<IOrderStatusEvent>(
  {
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
      required: true,
    },
    note: { type: String, trim: true, maxlength: 240, default: '' },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    contactPhone: { type: String, required: true, trim: true },
    fulfillmentType: { type: String, enum: ['delivery', 'pickup'], required: true, default: 'delivery' },
    deliveryAddress: { type: orderAddressSchema },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    items: { type: [orderItemSchema], required: true },
    pricing: {
      currency: { type: String, enum: ['INR'], default: 'INR' },
      subtotalInr: { type: Number, required: true, min: 0 },
      taxRatePercent: { type: Number, required: true, min: 0 },
      taxInr: { type: Number, required: true, min: 0 },
      deliveryFeeInr: { type: Number, required: true, min: 0 },
      totalInr: { type: Number, required: true, min: 0 },
      containsUnverifiedSamplePrices: { type: Boolean, default: true },
    },
    payment: {
      mode: { type: String, enum: ['demo', 'live'], default: 'demo' },
      provider: { type: String, enum: ['none', 'razorpay', 'stripe'], default: 'none' },
      status: { type: String, enum: ['demo_paid', 'pending_capture', 'failed'], default: 'demo_paid' },
      transactionRef: { type: String, required: true },
      message: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'confirmed',
      index: true,
    },
    statusHistory: { type: [orderStatusEventSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);
