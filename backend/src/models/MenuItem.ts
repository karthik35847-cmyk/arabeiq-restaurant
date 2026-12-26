import mongoose, { Schema, Document, Types } from 'mongoose';

export type SpiceLevel = 'mild' | 'medium' | 'spicy';

export interface IMenuItem extends Document {
  name: string;
  slug: string;
  category: Types.ObjectId;
  shortDescription: string;
  description: string;
  priceInr: number;
  isPriceVerified: boolean;
  isSampleData: boolean;
  image: string;
  isVegetarian: boolean;
  spiceLevel: SpiceLevel;
  servingSize: string;
  prepTimeMinutes: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isSignature: boolean;
  tags: string[];
  allergens: string[];
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const menuItemSchema = new Schema<IMenuItem>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
      index: true,
    },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    shortDescription: { type: String, trim: true, maxlength: 180, default: '' },
    description: { type: String, required: true, trim: true, maxlength: 1200 },
    priceInr: { type: Number, required: true, min: 0, max: 100000 },
    isPriceVerified: { type: Boolean, default: false },
    isSampleData: { type: Boolean, default: true },
    image: { type: String, trim: true, maxlength: 300, default: '/images/chicken-mandi.jpg' },
    isVegetarian: { type: Boolean, default: false, index: true },
    spiceLevel: { type: String, enum: ['mild', 'medium', 'spicy'], default: 'medium' },
    servingSize: { type: String, trim: true, maxlength: 60, default: 'Serves 1–2 (Sample)' },
    prepTimeMinutes: { type: Number, min: 5, max: 180, default: 25 },
    isAvailable: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isSignature: { type: Boolean, default: false, index: true },
    tags: { type: [String], default: [] },
    allergens: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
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

menuItemSchema.index({ name: 'text', shortDescription: 'text', description: 'text', tags: 'text' });

export const MenuItem = mongoose.model<IMenuItem>('MenuItem', menuItemSchema);
