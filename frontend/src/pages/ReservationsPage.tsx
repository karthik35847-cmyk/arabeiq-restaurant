import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ReservationWidget } from '../components/ReservationWidget';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { Reservation } from '../types';

export const ReservationsPage: React.FC = () => {
  const { user } = useAuth();
  const { notify } = useToast();
  const [history, setHistory] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.getMyReservations();
      setHistory(res.reservations);
    } catch {
      // Quietly handle
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleCancel = async (id: string) => {
    try {
      await api.cancelReservation(id);
      notify('Reservation cancelled.', 'info');
      void loadHistory();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to cancel.', 'error');
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Dining Ledger</span>
          <h1 className="display-title">Table Reservations</h1>
          <p className="section-desc" style={{ maxWidth: 660 }}>
            Reserve seating for family platters, celebrations, or quiet dinners. Every booking validates real-time slot capacity and guards against duplicate active bookings on the backend.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <div className="split-grid" style={{ alignItems: 'start' }}>
            <ReservationWidget onSuccess={() => void loadHistory()} />

            <div className="surface-card">
              <span className="eyebrow">Your Bookings</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '0 0 1rem' }}>
                Reservation History
              </h2>

              {!user ? (
                <div style={{ color: 'var(--stone)', fontSize: '0.92rem' }}>
                  <p style={{ marginTop: 0 }}>
                    Sign in to view your upcoming and past reservations or cancel bookings online.
                  </p>
                  <Link to="/auth" className="btn btn-outline btn-sm">
                    Sign In to View History
                  </Link>
                </div>
              ) : loading ? (
                <div className="loading-state" style={{ padding: '1.5rem 0' }}>
                  <div className="spinner" />
                </div>
              ) : history.length === 0 ? (
                <p style={{ color: 'var(--stone)', fontSize: '0.9rem', margin: 0 }}>
                  You have no reservations yet. Submit the form to reserve your first table.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {history.map((r) => (
                    <div
                      key={r._id}
                      style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-obsidian)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <strong style={{ color: 'var(--gold-bright)', fontFamily: 'var(--font-display)' }}>
                          {r.reservationCode}
                        </strong>
                        <div style={{ fontSize: '0.86rem', color: 'var(--ivory-soft)', marginTop: 2 }}>
                          {r.date} · {r.timeSlot} · {r.partySize} guest(s)
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--stone)', marginTop: 2 }}>
                          Seating: {r.seatingPreference.replace('_', ' ')}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span
                          className={`badge ${
                            r.status === 'confirmed' || r.status === 'seated'
                              ? 'badge-ok'
                              : r.status === 'cancelled'
                                ? 'badge-danger'
                                : 'badge-gold'
                          }`}
                        >
                          {r.status}
                        </span>
                        {['pending', 'confirmed'].includes(r.status) && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleCancel(r._id)}>
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
