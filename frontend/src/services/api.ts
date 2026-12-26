import type {
  Address,
  AdminOverview,
  AuditLogEntry,
  AvailabilitySlot,
  Category,
  MenuItem,
  Order,
  OrderStatus,
  Reservation,
  ReservationStatus,
  RestaurantInfo,
  User,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  code: string;
  details?: { field: string; message: string }[];

  constructor(status: number, message: string, code = 'API_ERROR', details?: { field: string; message: string }[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include', // Send HTTP-only auth cookie automatically
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      response.status,
      payload?.error?.message || `Request failed (${response.status})`,
      payload?.error?.code,
      payload?.error?.details,
    );
  }

  return payload.data as T;
}

export const api = {
  // Public
  getRestaurantInfo: () => request<{ info: RestaurantInfo }>('/api/restaurant-info'),
  getCategories: () => request<{ categories: Category[] }>('/api/categories'),
  getMenu: (params?: { category?: string; search?: string; veg?: string; available?: string; signature?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    if (params?.veg) qs.set('veg', params.veg);
    if (params?.available) qs.set('available', params.available);
    if (params?.signature) qs.set('signature', params.signature);
    const query = qs.toString();
    return request<{ items: MenuItem[]; total: number }>(`/api/menu${query ? `?${query}` : ''}`);
  },
  getMenuItem: (idOrSlug: string) => request<{ item: MenuItem }>(`/api/menu/${idOrSlug}`),

  // Auth & Profile
  register: (data: { name: string; email: string; phone: string; password: string }) =>
    request<{ user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request<{ message: string }>('/api/auth/logout', { method: 'POST' }),
  me: () => request<{ user: User }>('/api/auth/me'),
  updateProfile: (data: { name?: string; phone?: string }) =>
    request<{ user: User }>('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  addAddress: (address: Omit<Address, '_id'>) =>
    request<{ addresses: Address[] }>('/api/auth/addresses', { method: 'POST', body: JSON.stringify(address) }),
  deleteAddress: (id: string) =>
    request<{ addresses: Address[] }>(`/api/auth/addresses/${id}`, { method: 'DELETE' }),

  // Orders
  createOrder: (data: {
    items: { menuItemId: string; quantity: number }[];
    fulfillmentType: 'delivery' | 'pickup';
    contactPhone: string;
    deliveryAddress?: Omit<Address, '_id' | 'isDefault'>;
    notes?: string;
  }) => request<{ order: Order }>('/api/orders', { method: 'POST', body: JSON.stringify(data) }),
  getMyOrders: () => request<{ orders: Order[] }>('/api/orders/my'),
  getOrder: (id: string) => request<{ order: Order }>(`/api/orders/${id}`),
  cancelOrder: (id: string) => request<{ order: Order }>(`/api/orders/${id}/cancel`, { method: 'POST' }),

  // Reservations
  getAvailability: (date: string) =>
    request<{ date: string; maxPartySize: number; maxSeatsPerSlot: number; slots: AvailabilitySlot[] }>(
      `/api/reservations/availability?date=${encodeURIComponent(date)}`,
    ),
  createReservation: (data: {
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    date: string;
    timeSlot: string;
    partySize: number;
    seatingPreference: 'main_hall' | 'majlis_booth' | 'quiet_corner' | 'any';
    specialRequests?: string;
  }) => request<{ reservation: Reservation }>('/api/reservations', { method: 'POST', body: JSON.stringify(data) }),
  getMyReservations: () => request<{ reservations: Reservation[] }>('/api/reservations/my'),
  cancelReservation: (id: string) =>
    request<{ reservation: Reservation }>(`/api/reservations/${id}/cancel`, { method: 'POST' }),

  // Admin
  admin: {
    getOverview: () => request<AdminOverview>('/api/admin/overview'),
    getOrders: (status?: string) =>
      request<{ orders: Order[] }>(`/api/admin/orders${status && status !== 'all' ? `?status=${status}` : ''}`),
    updateOrderStatus: (id: string, status: OrderStatus, note?: string) =>
      request<{ order: Order }>(`/api/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      }),
    getCategories: () => request<{ categories: Category[] }>('/api/admin/categories'),
    createCategory: (data: Partial<Category>) =>
      request<{ category: Category }>('/api/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
    updateCategory: (id: string, data: Partial<Category>) =>
      request<{ category: Category }>(`/api/admin/categories/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteCategory: (id: string) =>
      request<{ deletedId: string }>(`/api/admin/categories/${id}`, { method: 'DELETE' }),
    getMenu: () => request<{ items: MenuItem[] }>('/api/admin/menu'),
    createMenuItem: (data: Partial<MenuItem> & { category: string }) =>
      request<{ item: MenuItem }>('/api/admin/menu', { method: 'POST', body: JSON.stringify(data) }),
    updateMenuItem: (id: string, data: Record<string, unknown>) =>
      request<{ item: MenuItem }>(`/api/admin/menu/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteMenuItem: (id: string) =>
      request<{ deletedId: string }>(`/api/admin/menu/${id}`, { method: 'DELETE' }),
    getReservations: (params?: { status?: string; date?: string }) => {
      const qs = new URLSearchParams();
      if (params?.status && params.status !== 'all') qs.set('status', params.status);
      if (params?.date) qs.set('date', params.date);
      const q = qs.toString();
      return request<{ reservations: Reservation[] }>(`/api/admin/reservations${q ? `?${q}` : ''}`);
    },
    updateReservationStatus: (id: string, status: ReservationStatus) =>
      request<{ reservation: Reservation }>(`/api/admin/reservations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    getCustomers: () =>
      request<{
        customers: (User & { addressCount: number; orderCount: number; totalSpentInr: number })[];
      }>('/api/admin/customers'),
    updateRestaurantInfo: (data: Partial<RestaurantInfo>) =>
      request<{ info: RestaurantInfo }>('/api/admin/restaurant-info', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    getAuditLogs: (limit = 80) => request<{ logs: AuditLogEntry[] }>(`/api/admin/audit-logs?limit=${limit}`),
  },
};

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
