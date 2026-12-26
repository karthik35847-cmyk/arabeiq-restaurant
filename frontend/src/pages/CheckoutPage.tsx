import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api, formatInr } from '../services/api';
import type { Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const { items, subtotalInr, clearCart, hasUnverifiedPrices } = useCart();
  const { notify } = useToast();

  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [contactPhone, setContactPhone] = useState('');
  const [label, setLabel] = useState('Home');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Tirupati');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [pincode, setPincode] = useState('517507');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setContactPhone((p) => p || user.phone);
      const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      if (def) {
        setLabel((v) => (v === 'Home' ? def.label : v));
        setLine1((v) => v || def.line1);
        setLine2((v) => v || def.line2 || '');
        setLandmark((v) => v || def.landmark || '');
        setCity(def.city);
        setStateName(def.state);
        setPincode(def.pincode);
      }
    }
  }, [user]);

  const estTax = Math.round(subtotalInr * 0.05 * 100) / 100;
  const estDelivery = fulfillmentType === 'pickup' || subtotalInr >= 999 ? 0 : 40;
  const estTotal = Math.round((subtotalInr + estTax + estDelivery) * 100) / 100;

  if (placedOrder) {
    return (
      <div className="container section" style={{ maxWidth: 680 }}>
        <div className="surface-card" style={{ textAlign: 'center', padding: '2.75rem 2rem' }}>
          <CheckCircle2 size={50} color="#5ea873" style={{ margin: '0 auto 1rem' }} />
          <span className="eyebrow" style={{ justifyContent: 'center' }}>Demo Order Confirmed</span>
          <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: '0.6rem' }}>
            {placedOrder.orderNumber}
          </h1>
          <p style={{ color: 'var(--ivory-soft)', margin: '0 0 1rem' }}>
            Server-calculated total: <strong style={{ color: 'var(--gold-bright)' }}>{formatInr(placedOrder.pricing.totalInr)}</strong>
          </p>
          <div className="badge badge-warn" style={{ marginBottom: '1.5rem', whiteSpace: 'normal', padding: '0.6rem 0.9rem' }}>
            {placedOrder.payment.message}
          </div>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary">
              Track Order
            </Link>
            <Link to="/menu" className="btn btn-outline">
              Back to Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in to place a demo order.');
      return;
    }
    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await api.createOrder({
        items: items.map((c) => ({ menuItemId: c.item._id, quantity: c.quantity })),
        fulfillmentType,
        contactPhone: contactPhone.trim(),
        deliveryAddress:
          fulfillmentType === 'delivery'
            ? {
                label: label.trim(),
                line1: line1.trim(),
                line2: line2.trim(),
                landmark: landmark.trim(),
                city: city.trim(),
                state: stateName.trim(),
                pincode: pincode.trim(),
              }
            : undefined,
        notes: notes.trim(),
      });
      setPlacedOrder(res.order);
      clearCart();
      notify(`Demo order ${res.order.orderNumber} confirmed!`, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Demo Checkout</span>
          <h1 className="display-title">Complete Your Order</h1>
          <p className="section-desc" style={{ maxWidth: 660 }}>
            No real payment details are collected in demo mode. All item prices, taxes, and delivery fees are recalculated exclusively by the backend from MongoDB records.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          {items.length === 0 ? (
            <div className="surface-card" style={{ textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
              <p style={{ color: 'var(--stone)', margin: '0 0 1.25rem' }}>Your shopping cart is empty.</p>
              <Link to="/menu" className="btn btn-primary">
                Browse Menu
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="split-grid" style={{ alignItems: 'start' }}>
              <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <span className="eyebrow">Fulfillment</span>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${fulfillmentType === 'delivery' ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setFulfillmentType('delivery')}
                    >
                      Home Delivery
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${fulfillmentType === 'pickup' ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setFulfillmentType('pickup')}
                    >
                      Self Pickup
                    </button>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="field full">
                    <label htmlFor="co-phone">Contact Phone</label>
                    <input
                      id="co-phone"
                      type="tel"
                      className="input"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      required
                    />
                  </div>

                  {fulfillmentType === 'delivery' && (
                    <>
                      <div className="field">
                        <label htmlFor="co-label">Address Label</label>
                        <input id="co-label" className="input" value={label} onChange={(e) => setLabel(e.target.value)} required />
                      </div>
                      <div className="field">
                        <label htmlFor="co-pin">Pincode</label>
                        <input id="co-pin" className="input" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
                      </div>
                      <div className="field full">
                        <label htmlFor="co-line1">Street Address / Flat</label>
                        <input id="co-line1" className="input" value={line1} onChange={(e) => setLine1(e.target.value)} required />
                      </div>
                      <div className="field">
                        <label htmlFor="co-line2">Area / Locality</label>
                        <input id="co-line2" className="input" value={line2} onChange={(e) => setLine2(e.target.value)} />
                      </div>
                      <div className="field">
                        <label htmlFor="co-landmark">Landmark</label>
                        <input id="co-landmark" className="input" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
                      </div>
                      <div className="field">
                        <label htmlFor="co-city">City</label>
                        <input id="co-city" className="input" value={city} onChange={(e) => setCity(e.target.value)} required />
                      </div>
                      <div className="field">
                        <label htmlFor="co-state">State</label>
                        <input id="co-state" className="input" value={stateName} onChange={(e) => setStateName(e.target.value)} required />
                      </div>
                    </>
                  )}

                  <div className="field full">
                    <label htmlFor="co-notes">Order Notes</label>
                    <textarea
                      id="co-notes"
                      className="textarea"
                      placeholder="Spice preferences, cutlery request, delivery instructions…"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(201,162,75,0.08)', border: '1px solid var(--border-gold)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-bright)', fontWeight: 600, fontSize: '0.84rem', marginBottom: 4 }}>
                    <ShieldCheck size={16} /> Payment Mode: Demo Sandbox
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ivory-soft)' }}>
                    Live payment gateways (Razorpay/UPI/cards) remain intentionally inactive until authorized merchant credentials are configured. No card or bank information is collected here.
                  </p>
                </div>

                {error && <div className="form-error">{error}</div>}
              </div>

              <div className="surface-card">
                <span className="eyebrow">Order Summary</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
                  {items.map(({ item, quantity }) => (
                    <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.9rem' }}>
                      <span>
                        {quantity} × {item.name}
                      </span>
                      <span style={{ color: 'var(--gold-bright)' }}>{formatInr(item.priceInr * quantity)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--stone)' }}>
                    <span>Subtotal (preview)</span>
                    <span>{formatInr(subtotalInr)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--stone)' }}>
                    <span>Tax (5%)</span>
                    <span>{formatInr(estTax)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--stone)' }}>
                    <span>Delivery Fee</span>
                    <span>{estDelivery === 0 ? 'FREE' : formatInr(estDelivery)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--gold-bright)', marginTop: 8, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                    <span>Est. Total</span>
                    <span>{formatInr(estTotal)}</span>
                  </div>
                </div>

                {hasUnverifiedPrices && (
                  <div className="badge badge-warn" style={{ marginTop: '1rem', whiteSpace: 'normal', padding: '0.6rem 0.8rem' }}>
                    <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                    Prices above are editable sample values awaiting owner verification.
                  </div>
                )}

                <button
                  type="submit"
                  id="place-demo-order-btn"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', marginTop: '1.4rem' }}
                  disabled={submitting}
                >
                  {submitting ? 'Placing Demo Order…' : 'Place Demo Order'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
