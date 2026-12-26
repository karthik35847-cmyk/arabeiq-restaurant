import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export const AccountPage: React.FC = () => {
  const { user, setUser, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrPin, setAddrPin] = useState('517507');
  const [savingAddr, setSavingAddr] = useState(false);

  if (!user) return null;

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({ name: name.trim(), phone: phone.trim() });
      setUser(res.user);
      notify('Profile updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await api.addAddress({
        label: addrLabel.trim(),
        line1: addrLine1.trim(),
        line2: '',
        landmark: addrLandmark.trim(),
        city: 'Tirupati',
        state: 'Andhra Pradesh',
        pincode: addrPin.trim(),
        isDefault: user.addresses.length === 0,
      });
      setUser({ ...user, addresses: res.addresses });
      setAddrLine1('');
      setAddrLandmark('');
      notify('Address saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save address.', 'error');
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddr = async (id: string) => {
    try {
      const res = await api.deleteAddress(id);
      setUser({ ...user, addresses: res.addresses });
      notify('Address removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete address.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    notify('Signed out.', 'info');
    navigate('/');
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="eyebrow">Customer Account</span>
            <h1 className="display-title">Welcome, {user.name}</h1>
            <p className="section-desc">
              {user.email} · Role: <span className="badge badge-gold">{user.role}</span>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            {user.role === 'admin' && (
              <Link to="/admin" className="btn btn-primary btn-sm">
                <ShieldCheck size={14} /> Open Admin Dashboard
              </Link>
            )}
            <Link to="/orders" className="btn btn-outline btn-sm">Order History</Link>
            <Link to="/reservations" className="btn btn-outline btn-sm">Reservations</Link>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container split-grid" style={{ alignItems: 'start' }}>
          <form className="surface-card" onSubmit={handleProfileSave}>
            <span className="eyebrow">Profile</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '0 0 1.25rem' }}>
              Personal Details
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="field">
                <label htmlFor="acc-name">Full Name</label>
                <input id="acc-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="acc-phone">Phone Number</label>
                <input id="acc-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>

          <div className="surface-card">
            <span className="eyebrow">Address Book</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '0 0 1.15rem' }}>
              Saved Delivery Addresses
            </h2>

            {user.addresses.length === 0 ? (
              <p style={{ color: 'var(--stone)', fontSize: '0.88rem' }}>No saved addresses yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', marginBottom: '1.4rem' }}>
                {user.addresses.map((a) => (
                  <div
                    key={a._id}
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-obsidian)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ fontSize: '0.86rem' }}>
                      <strong style={{ color: 'var(--gold-bright)' }}>
                        <MapPin size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {a.label}
                      </strong>
                      <div style={{ color: 'var(--ivory-soft)', marginTop: 2 }}>
                        {a.line1}
                        {a.landmark ? `, ${a.landmark}` : ''}
                      </div>
                      <div style={{ color: 'var(--stone)', fontSize: '0.8rem' }}>
                        {a.city}, {a.state} — {a.pincode}
                      </div>
                    </div>
                    {a._id && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Delete ${a.label}`}
                        onClick={() => void handleDeleteAddr(a._id!)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
              <strong style={{ fontSize: '0.78rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold)', display: 'block', marginBottom: '0.85rem' }}>
                <Plus size={13} style={{ verticalAlign: 'middle' }} /> Add New Address
              </strong>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="addr-label">Label</label>
                  <input id="addr-label" className="input" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="addr-pin">Pincode</label>
                  <input id="addr-pin" className="input" value={addrPin} onChange={(e) => setAddrPin(e.target.value)} required />
                </div>
                <div className="field full">
                  <label htmlFor="addr-line1">Street Address</label>
                  <input id="addr-line1" className="input" value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} required />
                </div>
                <div className="field full">
                  <label htmlFor="addr-landmark">Landmark</label>
                  <input id="addr-landmark" className="input" value={addrLandmark} onChange={(e) => setAddrLandmark(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn btn-outline btn-sm" style={{ marginTop: '0.9rem' }} disabled={savingAddr}>
                {savingAddr ? 'Saving…' : 'Add Address'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
