import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, AlertTriangle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatInr } from '../services/api';

export const CartDrawer: React.FC = () => {
  const { items, isOpen, closeCart, updateQty, removeItem, subtotalInr, hasUnverifiedPrices } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const estimatedTax = Math.round(subtotalInr * 0.05 * 100) / 100;

  return (
    <div className="backdrop backdrop-right" role="dialog" aria-modal="true" aria-label="Shopping cart drawer">
      <div style={{ flex: 1 }} onClick={closeCart} />
      <aside className="drawer-card">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShoppingBag size={18} color="var(--gold)" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', margin: 0, letterSpacing: '0.08em' }}>
              Your Order
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={closeCart} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--stone)' }}>
              <ShoppingBag size={36} style={{ opacity: 0.35, margin: '0 auto 1rem' }} />
              <p style={{ margin: '0 0 1.25rem' }}>Your platter is currently empty.</p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  closeCart();
                  navigate('/menu');
                }}
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              {hasUnverifiedPrices && (
                <div className="badge badge-warn" style={{ padding: '0.6rem 0.8rem', whiteSpace: 'normal', lineHeight: 1.45 }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                  Contains editable sample prices awaiting owner verification. Final totals are recalculated server-side in demo mode.
                </div>
              )}

              {items.map(({ item, quantity }) => (
                <div
                  key={item._id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '68px minmax(0, 1fr)',
                    gap: '0.85rem',
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 68, height: 68, objectFit: 'cover', borderRadius: 4 }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', alignItems: 'flex-start' }}>
                      <strong style={{ fontSize: '0.88rem', lineHeight: 1.3 }}>{item.name}</strong>
                      <button
                        type="button"
                        onClick={() => removeItem(item._id)}
                        style={{ background: 'none', border: 0, color: 'var(--stone)', padding: 2 }}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="qty-control">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateQty(item._id, quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateQty(item._id, quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <span style={{ color: 'var(--gold-bright)', fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>
                        {formatInr(item.priceInr * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', color: 'var(--stone)', marginBottom: 6 }}>
              <span>Subtotal (preview)</span>
              <span>{formatInr(subtotalInr)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', color: 'var(--stone)', marginBottom: 12 }}>
              <span>Est. Tax (5%)</span>
              <span>{formatInr(estimatedTax)}</span>
            </div>
            <button
              type="button"
              id="cart-checkout-btn"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                closeCart();
                navigate('/checkout');
              }}
            >
              Proceed to Demo Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
