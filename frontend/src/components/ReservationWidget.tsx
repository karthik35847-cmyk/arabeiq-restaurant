import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Users } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { AvailabilitySlot, Reservation } from '../types';

export const ReservationWidget: React.FC<{ onSuccess?: (reservation: Reservation) => void }> = ({
  onSuccess,
}) => {
  const { user } = useAuth();
  const { notify } = useToast();

  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeSlot, setTimeSlot] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [seatingPreference, setSeatingPreference] = useState<'main_hall' | 'majlis_booth' | 'quiet_corner' | 'any'>('any');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  useEffect(() => {
    if (user) {
      setGuestName((prev) => prev || user.name);
      setGuestEmail((prev) => prev || user.email);
      setGuestPhone((prev) => prev || user.phone);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    setError('');
    api
      .getAvailability(date)
      .then((res) => {
        if (!active) return;
        setSlots(res.slots);
        if (!res.slots.some((s) => s.timeSlot === timeSlot && s.availableSeats >= partySize)) {
          const first = res.slots.find((s) => s.availableSeats >= partySize && s.isAvailable);
          setTimeSlot(first?.timeSlot || '');
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to fetch seating availability.');
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, partySize]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!timeSlot) {
      setError('Please select an available seating time slot.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.createReservation({
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        date,
        timeSlot,
        partySize,
        seatingPreference,
        specialRequests: specialRequests.trim(),
      });
      setConfirmed(res.reservation);
      notify(`Table reserved! Code: ${res.reservation.reservationCode}`, 'success');
      onSuccess?.(res.reservation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="surface-card" style={{ textAlign: 'center', padding: '2.4rem 1.8rem' }}>
        <CheckCircle2 size={44} color="#5ea873" style={{ margin: '0 auto 1rem' }} />
        <span className="eyebrow" style={{ justifyContent: 'center' }}>Reservation Confirmed</span>
        <h3 className="display-title" style={{ fontSize: '1.8rem', marginBottom: '0.6rem' }}>
          {confirmed.reservationCode}
        </h3>
        <p style={{ color: 'var(--ivory-soft)', margin: '0 0 1.4rem' }}>
          We have reserved a table for <strong>{confirmed.partySize} guest(s)</strong> on{' '}
          <strong>{confirmed.date}</strong> at <strong>{confirmed.timeSlot}</strong> under{' '}
          <strong>{confirmed.guestName}</strong>.
        </p>
        <p style={{ fontSize: '0.8rem', color: 'var(--stone)', margin: '0 0 1.6rem' }}>
          Demo booking saved to database. Hours and seating capacity remain editable until verified by restaurant management.
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmed(null)}>
          Book Another Table
        </button>
      </div>
    );
  }

  return (
    <form className="surface-card" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="res-date">
            <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Date
          </label>
          <input
            id="res-date"
            type="date"
            className="input"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="res-party">
            <Users size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Party Size
          </label>
          <select
            id="res-party"
            className="select"
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>

        <div className="field full">
          <label>Select Time Slot (Live Seat Availability)</label>
          {loadingSlots ? (
            <div style={{ color: 'var(--stone)', fontSize: '0.86rem', padding: '0.7rem 0' }}>
              Checking live seating capacity…
            </div>
          ) : (
            <div className="slot-grid">
              {slots.map((slot) => {
                const disabled = !slot.isAvailable || slot.availableSeats < partySize;
                return (
                  <button
                    key={slot.timeSlot}
                    type="button"
                    disabled={disabled}
                    className={`slot-btn ${timeSlot === slot.timeSlot ? 'selected' : ''}`}
                    onClick={() => setTimeSlot(slot.timeSlot)}
                  >
                    <strong style={{ fontSize: '0.9rem' }}>{slot.timeSlot}</strong>
                    <span style={{ fontSize: '0.68rem', color: 'var(--stone)' }}>
                      {disabled ? 'Full' : `${slot.availableSeats} left`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="field">
          <label htmlFor="res-name">Guest Name</label>
          <input
            id="res-name"
            type="text"
            className="input"
            placeholder="Full name"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="res-phone">Phone Number</label>
          <input
            id="res-phone"
            type="tel"
            className="input"
            placeholder="+91 98765 43210"
            value={guestPhone}
            onChange={(e) => setGuestPhone(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="res-email">Email Address</label>
          <input
            id="res-email"
            type="email"
            className="input"
            placeholder="guest@example.com"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="res-seating">Seating Preference</label>
          <select
            id="res-seating"
            className="select"
            value={seatingPreference}
            onChange={(e) => setSeatingPreference(e.target.value as typeof seatingPreference)}
          >
            <option value="any">No Preference</option>
            <option value="main_hall">Main Dining Hall</option>
            <option value="majlis_booth">Majlis Style Booth</option>
            <option value="quiet_corner">Quiet Corner</option>
          </select>
        </div>

        <div className="field full">
          <label htmlFor="res-notes">Special Requests (Optional)</label>
          <textarea
            id="res-notes"
            className="textarea"
            placeholder="High chair, celebration note, dietary requirements…"
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="form-error" style={{ marginTop: '1rem' }}>{error}</div>}

      <button
        type="submit"
        id="res-submit-btn"
        className="btn btn-primary"
        style={{ width: '100%', marginTop: '1.25rem' }}
        disabled={submitting || !timeSlot}
      >
        {submitting ? 'Confirming Reservation…' : 'Confirm Table Reservation'}
      </button>
    </form>
  );
};
