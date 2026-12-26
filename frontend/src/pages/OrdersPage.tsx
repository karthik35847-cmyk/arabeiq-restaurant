import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { api, formatInr } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { Order, OrderStatus } from '../types';

const STATUS_STEPS: OrderStatus[] = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getMyOrders();
      setOrders(res.orders);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load orders.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async (id: string) => {
    try {
      await api.cancelOrder(id);
      notify('Order cancelled.', 'info');
      void loadOrders();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not cancel order.', 'error');
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="eyebrow">Order Tracking</span>
            <h1 className="display-title">Your Orders</h1>
            <p className="section-desc">Track your demo orders from confirmation through preparation and delivery.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => void loadOrders()}>
            <RefreshCw size={14} /> Refresh Status
          </button>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading order history…</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="surface-card" style={{ textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
              <p style={{ color: 'var(--stone)', margin: '0 0 1.25rem' }}>No orders placed yet.</p>
              <Link to="/menu" className="btn btn-primary">
                Explore Menu
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {orders.map((order) => {
                const currentIdx = STATUS_STEPS.indexOf(order.status);
                return (
                  <article key={order._id} className="surface-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--gold-bright)' }}>
                          {order.orderNumber}
                        </strong>
                        <div style={{ fontSize: '0.82rem', color: 'var(--stone)', marginTop: 2 }}>
                          {new Date(order.createdAt).toLocaleString('en-IN')} · {order.fulfillmentType.toUpperCase()} · Demo Mode
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--ivory)' }}>
                          {formatInr(order.pricing.totalInr)}
                        </span>
                        <span
                          className={`badge ${
                            order.status === 'delivered'
                              ? 'badge-ok'
                              : order.status === 'cancelled'
                                ? 'badge-danger'
                                : 'badge-gold'
                          }`}
                        >
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    {order.status !== 'cancelled' && (
                      <div className="status-track" style={{ marginBottom: '1.1rem' }}>
                        {STATUS_STEPS.map((step, i) => (
                          <span
                            key={step}
                            className={`badge ${i <= currentIdx ? 'badge-ok' : ''}`}
                            style={{ opacity: i <= currentIdx ? 1 : 0.45 }}
                          >
                            {step.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                    )}

                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.85rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.88rem', color: 'var(--ivory-soft)' }}>
                        {order.items.map((it) => `${it.quantity}× ${it.name}`).join(' · ')}
                      </div>
                      {['pending', 'confirmed'].includes(order.status) && (
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleCancel(order._id)}>
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
