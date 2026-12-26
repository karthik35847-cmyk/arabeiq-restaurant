export type UserRole = 'customer' | 'admin';

export interface Address {
  _id?: string;
  label: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  addresses: Address[];
  createdAt?: string;
  lastLoginAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  _id: string;
  name: string;
  slug: string;
  category: Category | string;
  shortDescription: string;
  description: string;
  priceInr: number;
  isPriceVerified: boolean;
  isSampleData: boolean;
  image: string;
  isVegetarian: boolean;
  spiceLevel: 'mild' | 'medium' | 'spicy';
  servingSize: string;
  prepTimeMinutes: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isSignature: boolean;
  tags: string[];
  allergens: string[];
  sortOrder: number;
}

export interface OpeningHour {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface RestaurantInfo {
  _id: string;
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
  openingHours: OpeningHour[];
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
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface Order {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  contactPhone: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress?: Omit<Address, '_id' | 'isDefault'>;
  notes: string;
  items: {
    menuItem: string;
    name: string;
    unitPriceInr: number;
    quantity: number;
    lineTotalInr: number;
    isVegetarian: boolean;
    isPriceVerified: boolean;
    image: string;
  }[];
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
    provider: string;
    status: string;
    transactionRef: string;
    message: string;
  };
  status: OrderStatus;
  statusHistory: { status: OrderStatus; note: string; updatedAt: string }[];
  createdAt: string;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';

export interface Reservation {
  _id: string;
  reservationCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seatingPreference: 'main_hall' | 'majlis_booth' | 'quiet_corner' | 'any';
  specialRequests: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface AvailabilitySlot {
  timeSlot: string;
  reservedSeats: number;
  availableSeats: number;
  maxSeatsPerSlot: number;
  isAvailable: boolean;
}

export interface AuditLogEntry {
  _id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  createdAt: string;
}

export interface AdminOverview {
  metrics: {
    totalOrders: number;
    activeOrders: number;
    deliveredOrders: number;
    demoRevenueInr: number;
    averageOrderValueInr: number;
    todayReservations: number;
    totalCustomers: number;
    totalMenuItems: number;
    unavailableItems: number;
    unverifiedPriceItems: number;
  };
  recentOrders: Pick<Order, '_id' | 'orderNumber' | 'customerName' | 'pricing' | 'status' | 'payment' | 'createdAt'>[];
  statusBreakdown: { _id: string; count: number }[];
  topItems: { _id: string; unitsSold: number; revenueInr: number }[];
  dailyRevenue: { _id: string; orders: number; revenueInr: number }[];
}
