import mongoose, { Schema, Document } from 'mongoose';

export interface IOpeningHour {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface IRestaurantInfo extends Document {
  slug: string;
  name: string;
  tagline: string;
  cuisine: string;
  description: string;
  storyHeadline: string;
  storyParagraphs: string[];
  phone: string;
  phoneVerified: boolean;
  email: string;
  emailVerified: boolean;
  location: {
    area: string;
    addressLine: string;
    addressVerified: boolean;
    city: string;
    state: string;
    country: string;
    mapsUrl: string;
  };
  openingHours: IOpeningHour[];
  hoursVerified: boolean;
  noticeBanner: string;
  currency: 'INR';
  taxRatePercent: number;
  deliveryFeeInr: number;
  freeDeliveryThresholdInr: number;
  socialLinks: {
    instagram: string;
    facebook: string;
    whatsapp: string;
    youtube: string;
  };
  reservationSettings: {
    maxSeatsPerSlot: number;
    maxPartySize: number;
    slotDurationMinutes: number;
    timeSlots: string[];
  };
  demoModeEnabled: boolean;
  paymentProviderStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

const openingHourSchema = new Schema<IOpeningHour>(
  {
    day: { type: String, required: true, trim: true },
    open: { type: String, default: '' },
    close: { type: String, default: '' },
    closed: { type: Boolean, default: false },
  },
  { _id: false },
);

const restaurantInfoSchema = new Schema<IRestaurantInfo>(
  {
    slug: { type: String, required: true, unique: true, default: 'arabeiq-tirupati' },
    name: { type: String, required: true, trim: true, default: 'ARABEiQ RESTAURANT' },
    tagline: { type: String, required: true, trim: true, default: 'A Taste of Arabia.' },
    cuisine: { type: String, required: true, trim: true, default: 'Arabian / Indo-Arabic' },
    description: { type: String, required: true, trim: true },
    storyHeadline: { type: String, required: true, trim: true },
    storyParagraphs: { type: [String], default: [] },
    phone: { type: String, required: true, trim: true },
    phoneVerified: { type: Boolean, default: false },
    email: { type: String, trim: true, default: '' },
    emailVerified: { type: Boolean, default: false },
    location: {
      area: { type: String, default: 'Mangalam' },
      addressLine: { type: String, default: 'Mangalam, Tirupati, Andhra Pradesh, India (Exact street address to be confirmed)' },
      addressVerified: { type: Boolean, default: false },
      city: { type: String, default: 'Tirupati' },
      state: { type: String, default: 'Andhra Pradesh' },
      country: { type: String, default: 'India' },
      mapsUrl: { type: String, default: 'https://maps.app.goo.gl/fpxs7w3a9JyhtWWq5' },
    },
    openingHours: { type: [openingHourSchema], default: [] },
    hoursVerified: { type: Boolean, default: false },
    noticeBanner: { type: String, default: '' },
    currency: { type: String, enum: ['INR'], default: 'INR' },
    taxRatePercent: { type: Number, min: 0, max: 30, default: 5 },
    deliveryFeeInr: { type: Number, min: 0, max: 1000, default: 40 },
    freeDeliveryThresholdInr: { type: Number, min: 0, max: 10000, default: 999 },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    reservationSettings: {
      maxSeatsPerSlot: { type: Number, min: 4, max: 200, default: 36 },
      maxPartySize: { type: Number, min: 2, max: 20, default: 12 },
      slotDurationMinutes: { type: Number, min: 30, max: 180, default: 90 },
      timeSlots: {
        type: [String],
        default: ['12:30', '13:30', '14:30', '18:30', '19:30', '20:30', '21:30', '22:15'],
      },
    },
    demoModeEnabled: { type: Boolean, default: true },
    paymentProviderStatus: { type: String, default: 'Demo mode active — live payments disabled until authorized' },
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

export const RestaurantInfo = mongoose.model<IRestaurantInfo>('RestaurantInfo', restaurantInfoSchema);
