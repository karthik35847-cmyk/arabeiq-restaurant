import { z } from 'zod';

const phoneRegex = /^[+0-9\s()-]{8,20}$/;
const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid identifier format');

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  line1: z.string().trim().min(3).max(160),
  line2: z.string().trim().max(160).optional().default(''),
  landmark: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().min(2).max(60).default('Tirupati'),
  state: z.string().trim().min(2).max(60).default('Andhra Pradesh'),
  pincode: z.string().trim().regex(/^[0-9]{5,6}$/, 'Enter a valid 5 or 6 digit pincode'),
  isDefault: z.boolean().optional().default(false),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').max(120).toLowerCase(),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required').max(100),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number').optional(),
});

export const createOrderSchema = z
  .object({
    items: z
      .array(
        z.object({
          menuItemId: objectIdSchema,
          quantity: z.coerce.number().int().min(1).max(30),
        }),
      )
      .min(1, 'Your cart is empty.')
      .max(30),
    fulfillmentType: z.enum(['delivery', 'pickup']).default('delivery'),
    contactPhone: z.string().trim().regex(phoneRegex, 'Enter a valid contact phone number'),
    deliveryAddress: addressSchema.optional(),
    notes: z.string().trim().max(500).optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillmentType === 'delivery' && !data.deliveryAddress) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deliveryAddress'],
        message: 'Delivery address is required for delivery orders.',
      });
    }
  });

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'out_for_delivery',
    'delivered',
    'cancelled',
  ]),
  note: z.string().trim().max(240).optional().default(''),
});

export const createReservationSchema = z.object({
  guestName: z.string().trim().min(2).max(80),
  guestEmail: z.string().trim().email().max(120).toLowerCase(),
  guestPhone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, 'Select a valid time slot'),
  partySize: z.coerce.number().int().min(1).max(12),
  seatingPreference: z
    .enum(['main_hall', 'majlis_booth', 'quiet_corner', 'any'])
    .optional()
    .default('any'),
  specialRequests: z.string().trim().max(500).optional().default(''),
});

export const updateReservationStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show']),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(320).optional().default(''),
  image: z.string().trim().max(300).optional().default('/images/chicken-mandi.jpg'),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const menuItemSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  category: objectIdSchema,
  shortDescription: z.string().trim().max(180).optional().default(''),
  description: z.string().trim().min(5).max(1200),
  priceInr: z.coerce.number().min(0).max(100000),
  isPriceVerified: z.boolean().optional().default(false),
  isSampleData: z.boolean().optional().default(false),
  image: z.string().trim().max(300).optional().default('/images/chicken-mandi.jpg'),
  isVegetarian: z.boolean().optional().default(false),
  spiceLevel: z.enum(['mild', 'medium', 'spicy']).optional().default('medium'),
  servingSize: z.string().trim().max(60).optional().default('Serves 1–2'),
  prepTimeMinutes: z.coerce.number().int().min(5).max(180).optional().default(25),
  isAvailable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isSignature: z.boolean().optional().default(false),
  tags: z.array(z.string().trim().max(32)).max(10).optional().default([]),
  allergens: z.array(z.string().trim().max(32)).max(10).optional().default([]),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const menuItemPatchSchema = menuItemSchema.partial();

export const restaurantInfoPatchSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  tagline: z.string().trim().min(2).max(120).optional(),
  cuisine: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(10).max(1000).optional(),
  storyHeadline: z.string().trim().min(2).max(140).optional(),
  storyParagraphs: z.array(z.string().trim().max(600)).max(6).optional(),
  phone: z.string().trim().regex(phoneRegex).optional(),
  phoneVerified: z.boolean().optional(),
  email: z.string().trim().max(120).optional(),
  emailVerified: z.boolean().optional(),
  location: z
    .object({
      area: z.string().trim().max(80).optional(),
      addressLine: z.string().trim().max(260).optional(),
      addressVerified: z.boolean().optional(),
      city: z.string().trim().max(60).optional(),
      state: z.string().trim().max(60).optional(),
      country: z.string().trim().max(60).optional(),
      mapsUrl: z.string().trim().url().optional(),
    })
    .optional(),
  openingHours: z
    .array(
      z.object({
        day: z.string().trim().min(2).max(20),
        open: z.string().trim().max(20).default(''),
        close: z.string().trim().max(20).default(''),
        closed: z.boolean().default(false),
      }),
    )
    .max(7)
    .optional(),
  hoursVerified: z.boolean().optional(),
  noticeBanner: z.string().trim().max(300).optional(),
  taxRatePercent: z.coerce.number().min(0).max(30).optional(),
  deliveryFeeInr: z.coerce.number().min(0).max(1000).optional(),
  freeDeliveryThresholdInr: z.coerce.number().min(0).max(10000).optional(),
  socialLinks: z
    .object({
      instagram: z.string().trim().max(240).optional(),
      facebook: z.string().trim().max(240).optional(),
      whatsapp: z.string().trim().max(240).optional(),
      youtube: z.string().trim().max(240).optional(),
    })
    .optional(),
  reservationSettings: z
    .object({
      maxSeatsPerSlot: z.coerce.number().int().min(4).max(200).optional(),
      maxPartySize: z.coerce.number().int().min(2).max(20).optional(),
      slotDurationMinutes: z.coerce.number().int().min(30).max(180).optional(),
      timeSlots: z.array(z.string().regex(/^\d{2}:\d{2}$/)).min(1).max(20).optional(),
    })
    .optional(),
});
