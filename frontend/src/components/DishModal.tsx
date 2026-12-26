import React, { useState } from 'react';
import { Clock, Flame, Minus, Plus, ShoppingBag, Users, X } from 'lucide-react';
import type { Category, MenuItem } from '../types';
import { formatInr } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

interface DishModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const DishModal: React.FC<DishModalProps> = ({ item, onClose }) => {
  const [qty, setQty] = useState(1);
  const { addItem, openCart } = useCart();
  const { notify } = useToast();

  if (!item) return null;

  const categoryName = typeof item.category === 'object' && item.category ? (item.category as Category).name : '';

  const handleAdd = () => {
    addItem(item, qty);
    notify(`Added ${qty} × ${item.name} to your platter`, 'success');
    onClose();
    openCart();
  };

  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-label={item.name} onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Close dish details"
          style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10, background: 'rgba(8,7,6,0.78)' }}
        >
          <X size={18} />
        </button>

        <div className="split-grid" style={{ gap: 0 }}>
          <div style={{ minHeight: 320, height: '100%' }}>
            <img
              src={item.image}
              alt={item.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 300 }}
            />
          </div>
          <div style={{ padding: '1.85rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span className={`diet-dot ${item.isVegetarian ? 'veg' : ''}`} title={item.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'} />
              {categoryName && <span className="badge badge-gold">{categoryName}</span>}
              {!item.isAvailable && <span className="badge badge-danger">Unavailable</span>}
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', margin: 0, letterSpacing: '0.04em' }}>
              {item.name}
            </h2>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--gold-bright)' }}>
                {formatInr(item.priceInr)}
              </span>
              {!item.isPriceVerified && (
                <span className="badge badge-warn">Sample Price · Unverified</span>
              )}
            </div>

            <p style={{ color: 'var(--ivory-soft)', fontSize: '0.92rem', lineHeight: 1.65, margin: 0 }}>
              {item.description}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', color: 'var(--stone)', paddingTop: '0.4rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Flame size={15} color="var(--amber)" /> {item.spiceLevel.toUpperCase()}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Users size={15} color="var(--gold)" /> {item.servingSize}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Clock size={15} color="var(--gold)" /> ~{item.prepTimeMinutes} min
              </span>
            </div>

            {item.allergens.length > 0 && (
              <p style={{ fontSize: '0.78rem', color: 'var(--stone-muted)', margin: 0 }}>
                Allergens (sample note): {item.allergens.join(', ')}
              </p>
            )}

            <div style={{ display: 'flex', gap: '0.85rem', marginTop: 'auto', paddingTop: '1rem', flexWrap: 'wrap' }}>
              <div className="qty-control">
                <button type="button" className="qty-btn" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  <Minus size={14} />
                </button>
                <span className="qty-value">{qty}</span>
                <button type="button" className="qty-btn" onClick={() => setQty((q) => Math.min(30, q + 1))} aria-label="Increase quantity">
                  <Plus size={14} />
                </button>
              </div>
              <button type="button" className="btn btn-primary" disabled={!item.isAvailable} onClick={handleAdd} style={{ flex: 1 }}>
                <ShoppingBag size={15} /> {item.isAvailable ? `Add · ${formatInr(item.priceInr * qty)}` : 'Currently Unavailable'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
