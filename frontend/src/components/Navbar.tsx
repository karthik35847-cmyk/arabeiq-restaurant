import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/reservations', label: 'Reservations' },
  { to: '/orders', label: 'Orders' },
];

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const { itemCount, openCart } = useCart();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <div className="preview-ribbon">
        <strong>Preview Build:</strong> Menu prices, hours &amp; contact details are editable sample content awaiting owner verification before launch.
      </div>
      <header className={`site-header ${scrolled ? 'scrolled' : ''} ${!isHome ? 'solid' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" className="brand-mark" aria-label="ARABEiQ RESTAURANT Home">
            <img src="/favicon.svg" alt="" className="brand-logo-icon" width={34} height={34} />
            <div className="brand-wordmark">
              <span className="brand-name">ARABEiQ</span>
              <span className="brand-sub">Restaurant · Tirupati</span>
            </div>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ShieldCheck size={14} /> Admin
                </span>
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              id="nav-cart-btn"
              className="icon-btn"
              onClick={openCart}
              aria-label={`Open shopping cart with ${itemCount} items`}
            >
              <ShoppingBag size={18} />
              {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </button>

            <Link
              to={user ? '/account' : '/auth'}
              id="nav-account-btn"
              className="icon-btn"
              aria-label={user ? 'Customer account' : 'Sign in or register'}
              title={user ? user.name : 'Sign In'}
            >
              <User size={18} />
            </Link>

            <button
              type="button"
              className="icon-btn mobile-menu-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-nav-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div style={{ flex: 1 }} onClick={() => setMobileOpen(false)} />
          <div className="mobile-nav-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="brand-name" style={{ fontSize: '1rem' }}>
                ARABEiQ
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={18} />
              </button>
            </div>
            <div className="ornament-line" style={{ margin: '0.5rem 0' }} />
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} className="nav-link" style={{ fontSize: '0.9rem' }}>
                  {item.label}
                </NavLink>
              ))}
              <NavLink to={user ? '/account' : '/auth'} className="nav-link" style={{ fontSize: '0.9rem' }}>
                {user ? `Account (${user.name})` : 'Sign In / Register'}
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" className="nav-link" style={{ fontSize: '0.9rem', color: 'var(--gold-bright)' }}>
                  Admin Dashboard
                </NavLink>
              )}
            </nav>
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/reservations" className="btn btn-primary" style={{ width: '100%' }}>
                Reserve a Table
              </Link>
              <Link to="/menu" className="btn btn-outline" style={{ width: '100%' }}>
                Explore Menu
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
