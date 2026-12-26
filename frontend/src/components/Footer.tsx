import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, ExternalLink } from 'lucide-react';
import type { RestaurantInfo } from '../types';

export const Footer: React.FC<{ info?: RestaurantInfo | null }> = ({ info }) => {
  const mapsUrl = info?.location.mapsUrl || 'https://maps.app.goo.gl/fpxs7w3a9JyhtWWq5';
  const phone = info?.phone || '+91 97016 23377';

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <img src="/favicon.svg" alt="" width={34} height={34} />
              <div className="brand-wordmark">
                <span className="brand-name">ARABEiQ</span>
                <span className="brand-sub">Restaurant · Tirupati</span>
              </div>
            </div>
            <p style={{ color: 'var(--stone)', fontSize: '0.9rem', maxWidth: 320, margin: '0 0 1rem' }}>
              A Taste of Arabia. Arabian and Indo-Arabic dining crafted around Mandi platters, charcoal Al Faham, and warm hospitality in Mangalam, Tirupati.
            </p>
            <span className="badge badge-warn">Demo Preview · Verify Details Before Launch</span>
          </div>

          <div>
            <h3 className="footer-heading">Explore</h3>
            <ul className="footer-links">
              <li><Link to="/">Experience</Link></li>
              <li><Link to="/menu">Interactive Menu</Link></li>
              <li><Link to="/reservations">Table Reservations</Link></li>
              <li><Link to="/orders">Orders &amp; Tracking</Link></li>
              <li><Link to="/account">Customer Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Categories</h3>
            <ul className="footer-links">
              <li><Link to="/menu?category=chicken-mandi">Chicken Mandi</Link></li>
              <li><Link to="/menu?category=mutton-mandi">Mutton Mandi</Link></li>
              <li><Link to="/menu?category=al-faham">Al Faham</Link></li>
              <li><Link to="/menu?category=bbq-chicken">BBQ &amp; Grilled Chicken</Link></li>
              <li><Link to="/menu?category=starters">Starters &amp; Rice</Link></li>
              <li><Link to="/menu?category=desserts">Desserts</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Location &amp; Contact</h3>
            <ul className="footer-links">
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start' }}>
                <MapPin size={16} color="var(--gold)" style={{ marginTop: 3, flexShrink: 0 }} />
                <span>Mangalam, Tirupati, Andhra Pradesh, India</span>
              </li>
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                <Phone size={16} color="var(--gold)" style={{ flexShrink: 0 }} />
                <span>
                  {phone}{' '}
                  {!info?.phoneVerified && <em style={{ color: '#e6b868', fontSize: '0.78rem' }}>(unverified)</em>}
                </span>
              </li>
              <li style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                <Clock size={16} color="var(--gold)" style={{ flexShrink: 0 }} />
                <span>{info?.hoursVerified ? 'See live schedule' : 'Hours to be confirmed by owner'}</span>
              </li>
              <li style={{ marginTop: '0.5rem' }}>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Google Maps <ExternalLink size={13} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} ARABEiQ RESTAURANT, Mangalam, Tirupati.</span>
          <span>
            Currency: INR (₹) · Demo Checkout Active (No live payments collected)
          </span>
        </div>
      </div>
    </footer>
  );
};
