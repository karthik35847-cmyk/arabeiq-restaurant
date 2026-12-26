import mongoose, { Schema, Document, Types } from 'mongoose';

export type ReservationStatus = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';
export type SeatingPreference = 'main_hall' | 'majlis_booth' | 'quiet_corner' | 'any';

export interface IReservation extends Document {
  reservationCode: string;
  user?: Types.ObjectId;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  partySize: number;
  seatingPreference: SeatingPreference;
  specialRequests: string;
  status: ReservationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const reservationSchema = new Schema<IReservation>(
  {
    reservationCode: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    guestName: { type: String, required: true, trim: true, maxlength: 80 },
    guestEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    guestPhone: { type: String, required: true, trim: true, maxlength: 20 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
    timeSlot: { type: String, required: true, match: /^\d{2}:\d{2}$/, index: true },
    partySize: { type: Number, required: true, min: 1, max: 12 },
    seatingPreference: {
      type: String,
      enum: ['main_hall', 'majlis_booth', 'quiet_corner', 'any'],
      default: 'any',
    },
    specialRequests: { type: String, trim: true, maxlength: 500, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'],
      default: 'confirmed',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

// Prevent duplicate active bookings for the same email/date/timeSlot atomically
reservationSchema.index(
  { guestEmail: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending', 'confirmed', 'seated'] },
    },
  },
);

export const Reservation = mongoose.model<IReservation>('Reservation', reservationSchema);
