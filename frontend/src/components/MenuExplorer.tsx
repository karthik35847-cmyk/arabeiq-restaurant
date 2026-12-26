import React, { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBag, Eye, Leaf } from 'lucide-react';
import { api, formatInr } from '../services/api';
import type { Category, MenuItem } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { DishModal } from './DishModal';

interface MenuExplorerProps {
  initialCategory?: string;
  compactLimit?: number;
  onCategoryChange?: (slug: string) => void;
}

export const MenuExplorer: React.FC<MenuExplorerProps> = ({
  initialCategory = 'all',
  compactLimit,
  onCategoryChange,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [activeDish, setActiveDish] = useState<MenuItem | null>(null);

  const { addItem, openCart } = useCart();
  const { notify } = useToast();

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  useEffect(() => {
    let active = true;
    api
      .getCategories()
      .then((res) => {
        if (active) setCategories(res.categories);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const timer = window.setTimeout(() => {
      api
        .getMenu({
          category: selectedCategory,
          search: search.trim() || undefined,
          veg: vegOnly ? 'true' : undefined,
          available: availableOnly ? 'true' : undefined,
        })
        .then((res) => {
          if (active) setItems(res.items);
        })
        .catch((err) => {
          if (active) {
            setItems([]);
            setError(err instanceof Error ? err.message : 'Unable to load menu.');
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [selectedCategory, search, vegOnly, availableOnly]);

  const visibleItems = useMemo(
    () => (compactLimit ? items.slice(0, compactLimit) : items),
    [items, compactLimit],
  );

  const handleCatSelect = (slug: string) => {
    setSelectedCategory(slug);
    onCategoryChange?.(slug);
  };

  return (
    <div>
      <div className="menu-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            type="search"
            id="menu-search-input"
            className="input"
            placeholder="Search Mandi, Al Faham, Kunafa, starters…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search menu dishes"
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`pill-btn ${vegOnly ? 'active' : ''}`}
            onClick={() => setVegOnly((v) => !v)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Leaf size={13} /> Vegetarian Only
          </button>
          <button
            type="button"
            className={`pill-btn ${availableOnly ? 'active' : ''}`}
            onClick={() => setAvailableOnly((a) => !a)}
          >
            Available Now
          </button>
        </div>
      </div>

      <div className="filter-pills" role="tablist" aria-label="Menu categories">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          className={`pill-btn ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => handleCatSelect('all')}
        >
          All Dishes
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.slug}
            className={`pill-btn ${selectedCategory === cat.slug ? 'active' : ''}`}
            onClick={() => handleCatSelect(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {error && <div className="form-error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Curating menu selections…</p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <p style={{ color: 'var(--stone)', margin: '0 0 1rem' }}>
            No dishes matched your current filters.
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSearch('');
              setVegOnly(false);
              setAvailableOnly(false);
              handleCatSelect('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="menu-grid">
          {visibleItems.map((item) => (
            <article key={item._id} className={`dish-card ${!item.isAvailable ? 'unavailable' : ''}`}>
              <div className="dish-media" onClick={() => setActiveDish(item)}>
                <img src={item.image} alt={item.name} loading="lazy" />
                <div className="dish-media-badges">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {item.isSignature && <span className="badge badge-gold">Signature</span>}
                    {!item.isAvailable && <span className="badge badge-danger">Unavailable</span>}
                  </div>
                  <span
                    className={`diet-dot ${item.isVegetarian ? 'veg' : ''}`}
                    style={{ background: 'rgba(8,7,6,0.75)' }}
                    title={item.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
                  />
                </div>
              </div>

              <div className="dish-body">
                <div className="dish-head">
                  <h3 className="dish-title" onClick={() => setActiveDish(item)}>
                    {item.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveDish(item)}
                    aria-label={`View details for ${item.name}`}
                    style={{ background: 'none', border: 0, color: 'var(--stone)', padding: 2 }}
                  >
                    <Eye size={16} />
                  </button>
                </div>

                <p className="dish-desc">{item.shortDescription || item.description}</p>

                <div className="dish-footer">
                  <div className="price-block">
                    <span className="dish-price">{formatInr(item.priceInr)}</span>
                    <span className="dish-price-note">
                      {item.isPriceVerified ? item.servingSize : 'Sample · Unverified'}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={!item.isAvailable}
                    onClick={() => {
                      addItem(item, 1);
                      notify(`Added ${item.name} to your platter`, 'success');
                      openCart();
                    }}
                  >
                    <ShoppingBag size={13} /> {item.isAvailable ? 'Add' : 'Sold Out'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <DishModal item={activeDish} onClose={() => setActiveDish(null)} />
    </div>
  );
};
