import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  FolderKanban,
  ScrollText,
  Settings,
  ShoppingBag,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { api, formatInr } from '../services/api';
import { useToast } from '../context/ToastContext';
import type {
  AdminOverview,
  AuditLogEntry,
  Category,
  MenuItem,
  Order,
  OrderStatus,
  Reservation,
  ReservationStatus,
  RestaurantInfo,
  User,
} from '../types';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'menu'
  | 'categories'
  | 'reservations'
  | 'customers'
  | 'info'
  | 'logs';

const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview & Analytics', icon: <BarChart3 size={16} /> },
  { id: 'orders', label: 'Orders', icon: <ShoppingBag size={16} /> },
  { id: 'menu', label: 'Menu & Pricing', icon: <UtensilsCrossed size={16} /> },
  { id: 'categories', label: 'Categories', icon: <FolderKanban size={16} /> },
  { id: 'reservations', label: 'Reservations', icon: <CalendarDays size={16} /> },
  { id: 'customers', label: 'Customers', icon: <Users size={16} /> },
  { id: 'info', label: 'Restaurant Info', icon: <Settings size={16} /> },
  { id: 'logs', label: 'Audit Logs', icon: <ScrollText size={16} /> },
];

export const AdminPage: React.FC<{ onInfoUpdated?: (info: RestaurantInfo) => void }> = ({ onInfoUpdated }) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const { notify } = useToast();

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [customers, setCustomers] = useState<(User & { addressCount: number; orderCount: number; totalSpentInr: number })[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [info, setInfo] = useState<RestaurantInfo | null>(null);
  const [loading, setLoading] = useState(false);

  // New Menu Item Form
  const [newDish, setNewDish] = useState({
    name: '',
    category: '',
    description: '',
    priceInr: '300',
    isVegetarian: false,
    isPriceVerified: false,
    image: '/images/chicken-mandi.jpg',
  });

  // New Category Form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const loadTab = async (target: AdminTab) => {
    setLoading(true);
    try {
      if (target === 'overview') {
        const data = await api.admin.getOverview();
        setOverview(data);
      } else if (target === 'orders') {
        const data = await api.admin.getOrders();
        setOrders(data.orders);
      } else if (target === 'menu') {
        const [menuRes, catRes] = await Promise.all([api.admin.getMenu(), api.admin.getCategories()]);
        setMenuItems(menuRes.items);
        setCategories(catRes.categories);
        if (!newDish.category && catRes.categories[0]) {
          setNewDish((d) => ({ ...d, category: catRes.categories[0]._id }));
        }
      } else if (target === 'categories') {
        const data = await api.admin.getCategories();
        setCategories(data.categories);
      } else if (target === 'reservations') {
        const data = await api.admin.getReservations();
        setReservations(data.reservations);
      } else if (target === 'customers') {
        const data = await api.admin.getCustomers();
        setCustomers(data.customers);
      } else if (target === 'info') {
        const data = await api.getRestaurantInfo();
        setInfo(data.info);
      } else if (target === 'logs') {
        const data = await api.admin.getAuditLogs();
        setLogs(data.logs);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTab(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      const res = await api.admin.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o._id === id ? res.order : o)));
      notify(`Order updated to ${status.replace(/_/g, ' ')}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleMenuPatch = async (id: string, patch: Record<string, unknown>) => {
    try {
      const res = await api.admin.updateMenuItem(id, patch);
      setMenuItems((prev) => prev.map((m) => (m._id === id ? res.item : m)));
      notify('Menu item updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleCreateDish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.admin.createMenuItem({
        name: newDish.name.trim(),
        category: newDish.category,
        description: newDish.description.trim(),
        shortDescription: newDish.description.trim().slice(0, 120),
        priceInr: Number(newDish.priceInr),
        isVegetarian: newDish.isVegetarian,
        isPriceVerified: newDish.isPriceVerified,
        isSampleData: !newDish.isPriceVerified,
        image: newDish.image,
      });
      setMenuItems((prev) => [res.item, ...prev]);
      setNewDish((d) => ({ ...d, name: '', description: '' }));
      notify(`Added "${res.item.name}".`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Create failed.', 'error');
    }
  };

  const handleDeleteDish = async (id: string) => {
    try {
      await api.admin.deleteMenuItem(id);
      setMenuItems((prev) => prev.filter((m) => m._id !== id));
      notify('Dish deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.admin.createCategory({
        name: newCatName.trim(),
        description: newCatDesc.trim(),
        sortOrder: categories.length + 1,
      });
      setCategories((prev) => [...prev, res.category]);
      setNewCatName('');
      setNewCatDesc('');
      notify(`Created category "${res.category.name}".`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Create failed.', 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await api.admin.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      notify('Category deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleReservationStatus = async (id: string, status: ReservationStatus) => {
    try {
      const res = await api.admin.updateReservationStatus(id, status);
      setReservations((prev) => prev.map((r) => (r._id === id ? res.reservation : r)));
      notify(`Reservation set to ${status}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!info) return;
    try {
      const res = await api.admin.updateRestaurantInfo({
        name: info.name,
        tagline: info.tagline,
        phone: info.phone,
        phoneVerified: info.phoneVerified,
        hoursVerified: info.hoursVerified,
        taxRatePercent: info.taxRatePercent,
        deliveryFeeInr: info.deliveryFeeInr,
        freeDeliveryThresholdInr: info.freeDeliveryThresholdInr,
        location: info.location,
        socialLinks: info.socialLinks,
        reservationSettings: info.reservationSettings,
        noticeBanner: info.noticeBanner,
      });
      setInfo(res.info);
      onInfoUpdated?.(res.info);
      notify('Restaurant information saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const maxDailyRev = Math.max(1, ...(overview?.dailyRevenue.map((d) => d.revenueInr) || [1]));

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div style={{ padding: '0 0.75rem 0.9rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '0.4rem' }}>
          <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', letterSpacing: '0.12em', color: 'var(--gold-bright)', display: 'block' }}>
            ARABEiQ ADMIN
          </strong>
          <span style={{ fontSize: '0.72rem', color: 'var(--stone)' }}>Protected Console</span>
        </div>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`admin-nav-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </aside>

      <main className="admin-main">
        {loading && (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading console data…</p>
          </div>
        )}

        {!loading && tab === 'overview' && overview && (
          <div>
            <span className="eyebrow">Operations Snapshot</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>
              Sales Overview &amp; Analytics
            </h1>

            <div className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-label">Demo Revenue (INR)</span>
                <span className="kpi-val">{formatInr(overview.metrics.demoRevenueInr)}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Total / Active Orders</span>
                <span className="kpi-val">
                  {overview.metrics.totalOrders} / {overview.metrics.activeOrders}
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Today&apos;s Reservations</span>
                <span className="kpi-val">{overview.metrics.todayReservations}</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Unverified Sample Prices</span>
                <span className="kpi-val" style={{ color: overview.metrics.unverifiedPriceItems > 0 ? '#f0be6a' : '#8fd4a2' }}>
                  {overview.metrics.unverifiedPriceItems}
                </span>
              </div>
            </div>

            <div className="split-grid" style={{ alignItems: 'start', gap: '1.5rem' }}>
              <div className="surface-card">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', margin: '0 0 1.2rem' }}>
                  Daily Demo Revenue (Last 7 Days)
                </h2>
                {overview.dailyRevenue.length === 0 ? (
                  <p style={{ color: 'var(--stone)', fontSize: '0.88rem' }}>No recent orders recorded.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {overview.dailyRevenue.map((d) => (
                      <div key={d._id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
                          <span>{d._id} ({d.orders} {d.orders === 1 ? 'order' : 'orders'})</span>
                          <strong style={{ color: 'var(--gold-bright)' }}>{formatInr(d.revenueInr)}</strong>
                        </div>
                        <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                          <div
                            style={{
                              height: '100%',
                              width: `${Math.max(8, (d.revenueInr / maxDailyRev) * 100)}%`,
                              background: 'linear-gradient(90deg, var(--gold-deep), var(--gold-bright))',
                              borderRadius: 999,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="surface-card">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', margin: '0 0 1rem' }}>
                  Top Ordered Dishes
                </h2>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Dish</th>
                        <th>Units</th>
                        <th>Demo Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.topItems.map((it) => (
                        <tr key={it._id}>
                          <td>{it._id}</td>
                          <td>{it.unitsSold}</td>
                          <td style={{ color: 'var(--gold-bright)' }}>{formatInr(it.revenueInr)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {!loading && tab === 'orders' && (
          <div>
            <span className="eyebrow">Fulfillment</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>
              Orders Management
            </h1>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Mode</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td><strong>{o.orderNumber}</strong></td>
                      <td>
                        <div>{o.customerName}</div>
                        <small style={{ color: 'var(--stone)' }}>{o.contactPhone}</small>
                      </td>
                      <td style={{ maxWidth: 260 }}>{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</td>
                      <td style={{ color: 'var(--gold-bright)' }}>{formatInr(o.pricing.totalInr)}</td>
                      <td><span className="badge badge-warn">{o.payment.mode}</span></td>
                      <td>
                        <select
                          className="select"
                          style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}
                          value={o.status}
                          onChange={(e) => void handleOrderStatus(o._id, e.target.value as OrderStatus)}
                        >
                          {['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => (
                            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && tab === 'menu' && (
          <div>
            <span className="eyebrow">Catalog Control</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.25rem' }}>
              Menu &amp; Price Verification
            </h1>

            <form className="surface-card" onSubmit={handleCreateDish} style={{ marginBottom: '1.75rem' }}>
              <strong style={{ display: 'block', marginBottom: '0.9rem', fontSize: '0.8rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                <ClipboardList size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Add New Dish
              </strong>
              <div className="form-grid">
                <div className="field">
                  <label>Dish Name</label>
                  <input className="input" value={newDish.name} onChange={(e) => setNewDish((d) => ({ ...d, name: e.target.value }))} required />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select className="select" value={newDish.category} onChange={(e) => setNewDish((d) => ({ ...d, category: e.target.value }))}>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Price (INR)</label>
                  <input type="number" min="0" className="input" value={newDish.priceInr} onChange={(e) => setNewDish((d) => ({ ...d, priceInr: e.target.value }))} required />
                </div>
                <div className="field">
                  <label>Image Path</label>
                  <select className="select" value={newDish.image} onChange={(e) => setNewDish((d) => ({ ...d, image: e.target.value }))}>
                    <option value="/images/chicken-mandi.jpg">Chicken Mandi</option>
                    <option value="/images/mutton-mandi.jpg">Mutton Mandi</option>
                    <option value="/images/al-faham.jpg">Al Faham</option>
                    <option value="/images/bbq-chicken.jpg">BBQ Chicken</option>
                    <option value="/images/grilled-chicken.jpg">Grilled Chicken</option>
                    <option value="/images/starters.jpg">Starters</option>
                    <option value="/images/rice-dishes.jpg">Rice Dishes</option>
                    <option value="/images/desserts.jpg">Desserts</option>
                  </select>
                </div>
                <div className="field full">
                  <label>Description</label>
                  <input className="input" value={newDish.description} onChange={(e) => setNewDish((d) => ({ ...d, description: e.target.value }))} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginTop: '0.9rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', gap: 6, fontSize: '0.84rem', alignItems: 'center' }}>
                  <input type="checkbox" checked={newDish.isVegetarian} onChange={(e) => setNewDish((d) => ({ ...d, isVegetarian: e.target.checked }))} />
                  Vegetarian
                </label>
                <label style={{ display: 'inline-flex', gap: 6, fontSize: '0.84rem', alignItems: 'center' }}>
                  <input type="checkbox" checked={newDish.isPriceVerified} onChange={(e) => setNewDish((d) => ({ ...d, isPriceVerified: e.target.checked }))} />
                  Mark Price Verified
                </label>
                <button type="submit" className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }}>
                  Create Dish
                </button>
              </div>
            </form>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Category</th>
                    <th>Price (₹)</th>
                    <th>Verified</th>
                    <th>Available</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map((m) => (
                    <tr key={m._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img src={m.image} alt="" style={{ width: 42, height: 34, objectFit: 'cover', borderRadius: 4 }} />
                          <strong>{m.name}</strong>
                        </div>
                      </td>
                      <td>{typeof m.category === 'object' ? m.category.name : ''}</td>
                      <td>
                        <input
                          type="number"
                          className="input"
                          style={{ width: 92, padding: '0.35rem 0.5rem' }}
                          defaultValue={m.priceInr}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val >= 0 && val !== m.priceInr) void handleMenuPatch(m._id, { priceInr: val });
                          }}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`badge ${m.isPriceVerified ? 'badge-ok' : 'badge-warn'}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => void handleMenuPatch(m._id, { isPriceVerified: !m.isPriceVerified, isSampleData: m.isPriceVerified })}
                        >
                          {m.isPriceVerified ? 'Verified' : 'Sample'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`badge ${m.isAvailable ? 'badge-ok' : 'badge-danger'}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => void handleMenuPatch(m._id, { isAvailable: !m.isAvailable })}
                        >
                          {m.isAvailable ? 'Available' : 'Sold Out'}
                        </button>
                      </td>
                      <td>
                        <button type="button" className="icon-btn" aria-label={`Delete ${m.name}`} onClick={() => void handleDeleteDish(m._id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && tab === 'categories' && (
          <div>
            <span className="eyebrow">Taxonomy</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.25rem' }}>
              Categories Management
            </h1>
            <form className="surface-card" onSubmit={handleCreateCategory} style={{ marginBottom: '1.5rem' }}>
              <div className="form-grid">
                <div className="field">
                  <label>Category Name</label>
                  <input className="input" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Description</label>
                  <input className="input" value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '0.9rem' }}>
                Add Category
              </button>
            </form>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c._id}>
                      <td><strong>{c.name}</strong></td>
                      <td style={{ color: 'var(--stone)' }}>{c.slug}</td>
                      <td>{c.sortOrder}</td>
                      <td><span className={`badge ${c.isActive ? 'badge-ok' : 'badge-danger'}`}>{c.isActive ? 'Active' : 'Hidden'}</span></td>
                      <td>
                        <button type="button" className="icon-btn" onClick={() => void handleDeleteCategory(c._id)} aria-label={`Delete ${c.name}`}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && tab === 'reservations' && (
          <div>
            <span className="eyebrow">Seating Ledger</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>
              Reservations Management
            </h1>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Guest</th>
                    <th>Date &amp; Time</th>
                    <th>Party</th>
                    <th>Seating</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((r) => (
                    <tr key={r._id}>
                      <td><strong>{r.reservationCode}</strong></td>
                      <td>
                        <div>{r.guestName}</div>
                        <small style={{ color: 'var(--stone)' }}>{r.guestPhone}</small>
                      </td>
                      <td>{r.date} · {r.timeSlot}</td>
                      <td>{r.partySize}</td>
                      <td>{r.seatingPreference.replace('_', ' ')}</td>
                      <td>
                        <select
                          className="select"
                          style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}
                          value={r.status}
                          onChange={(e) => void handleReservationStatus(r._id, e.target.value as ReservationStatus)}
                        >
                          {['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'].map((s) => (
                            <option key={s} value={s}>{s.replace('_', ' ')}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && tab === 'customers' && (
          <div>
            <span className="eyebrow">Directory</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>
              Customers
            </h1>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Orders</th>
                    <th>Demo Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c._id}>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.email}</td>
                      <td>{c.phone}</td>
                      <td>{c.orderCount}</td>
                      <td style={{ color: 'var(--gold-bright)' }}>{formatInr(c.totalSpentInr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && tab === 'info' && info && (
          <form className="surface-card" onSubmit={handleSaveInfo} style={{ maxWidth: 820 }}>
            <span className="eyebrow">Business Settings</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.25rem' }}>
              Restaurant Information
            </h1>
            <div className="form-grid">
              <div className="field">
                <label>Restaurant Name</label>
                <input className="input" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Tagline</label>
                <input className="input" value={info.tagline} onChange={(e) => setInfo({ ...info, tagline: e.target.value })} />
              </div>
              <div className="field">
                <label>Phone Number</label>
                <input className="input" value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} />
              </div>
              <div className="field">
                <label>Tax Rate (%)</label>
                <input type="number" className="input" value={info.taxRatePercent} onChange={(e) => setInfo({ ...info, taxRatePercent: Number(e.target.value) })} />
              </div>
              <div className="field">
                <label>Delivery Fee (INR)</label>
                <input type="number" className="input" value={info.deliveryFeeInr} onChange={(e) => setInfo({ ...info, deliveryFeeInr: Number(e.target.value) })} />
              </div>
              <div className="field">
                <label>Max Seats Per Slot</label>
                <input
                  type="number"
                  className="input"
                  value={info.reservationSettings.maxSeatsPerSlot}
                  onChange={(e) =>
                    setInfo({
                      ...info,
                      reservationSettings: { ...info.reservationSettings, maxSeatsPerSlot: Number(e.target.value) },
                    })
                  }
                />
              </div>
              <div className="field full">
                <label>Address Line</label>
                <input
                  className="input"
                  value={info.location.addressLine}
                  onChange={(e) => setInfo({ ...info, location: { ...info.location, addressLine: e.target.value } })}
                />
              </div>
              <div className="field full">
                <label>Instagram URL (Placeholder)</label>
                <input
                  className="input"
                  placeholder="https://instagram.com/..."
                  value={info.socialLinks.instagram}
                  onChange={(e) => setInfo({ ...info, socialLinks: { ...info.socialLinks, instagram: e.target.value } })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', margin: '1.25rem 0' }}>
              <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: '0.86rem' }}>
                <input type="checkbox" checked={info.phoneVerified} onChange={(e) => setInfo({ ...info, phoneVerified: e.target.checked })} />
                Phone Verified
              </label>
              <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: '0.86rem' }}>
                <input
                  type="checkbox"
                  checked={info.location.addressVerified}
                  onChange={(e) => setInfo({ ...info, location: { ...info.location, addressVerified: e.target.checked } })}
                />
                Address Verified
              </label>
              <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: '0.86rem' }}>
                <input type="checkbox" checked={info.hoursVerified} onChange={(e) => setInfo({ ...info, hoursVerified: e.target.checked })} />
                Opening Hours Verified
              </label>
            </div>

            <button type="submit" className="btn btn-primary">
              Save Restaurant Settings
            </button>
          </form>
        )}

        {!loading && tab === 'logs' && (
          <div>
            <span className="eyebrow">Security Trail</span>
            <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>
              Audit Logs
            </h1>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l._id}>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--stone)' }}>
                        {new Date(l.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <div>{l.actorEmail}</div>
                        <small className="badge badge-gold">{l.actorRole}</small>
                      </td>
                      <td><code style={{ color: 'var(--gold-bright)', fontSize: '0.78rem' }}>{l.action}</code></td>
                      <td>{l.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
