import { Router } from 'express';
import crypto from 'node:crypto';
import { Reservation } from '../models/Reservation.js';
import { RestaurantInfo } from '../models/RestaurantInfo.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { writeLimiter } from '../middleware/rateLimit.js';
import { createReservationSchema } from '../validators/schemas.js';
import { AppError, isObjectId, paramStr } from '../utils/errors.js';
import { recordAuditLog } from '../utils/audit.js';

export const reservationRouter = Router();

const ACTIVE_STATUSES = ['pending', 'confirmed', 'seated'];
const DEFAULT_SLOTS = ['12:30', '13:30', '14:30', '18:30', '19:30', '20:30', '21:30', '22:15'];

function generateReservationCode(): string {
  return `RES-${crypto.randomInt(1000, 9999)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;
}

function isPastDate(dateStr: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return dateStr < today;
}

reservationRouter.get(
  '/availability',
  asyncHandler(async (req, res) => {
    const date = typeof req.query.date === 'string' ? req.query.date : new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new AppError(400, 'Use YYYY-MM-DD date format.', 'INVALID_DATE');
    }

    const info = await RestaurantInfo.findOne({ slug: 'arabeiq-tirupati' });
    const maxSeatsPerSlot = info?.reservationSettings?.maxSeatsPerSlot ?? 36;
    const maxPartySize = info?.reservationSettings?.maxPartySize ?? 12;
    const timeSlots = info?.reservationSettings?.timeSlots?.length
      ? info.reservationSettings.timeSlots
      : DEFAULT_SLOTS;

    const activeBookings = await Reservation.find({
      date,
      status: { $in: ACTIVE_STATUSES },
    }).select('timeSlot partySize');

    const seatsUsedBySlot = new Map<string, number>();
    for (const booking of activeBookings) {
      seatsUsedBySlot.set(booking.timeSlot, (seatsUsedBySlot.get(booking.timeSlot) || 0) + booking.partySize);
    }

    const slots = timeSlots.map((slot) => {
      const reservedSeats = seatsUsedBySlot.get(slot) || 0;
      const availableSeats = Math.max(0, maxSeatsPerSlot - reservedSeats);
      return {
        timeSlot: slot,
        reservedSeats,
        availableSeats,
        maxSeatsPerSlot,
        isAvailable: availableSeats > 0 && !isPastDate(date),
      };
    });

    res.json({
      success: true,
      data: {
        date,
        maxPartySize,
        maxSeatsPerSlot,
        slots,
      },
    });
  }),
);

reservationRouter.post(
  '/',
  writeLimiter,
  optionalAuth,
  validate(createReservationSchema),
  asyncHandler(async (req, res) => {
    const {
      guestName,
      guestEmail,
      guestPhone,
      date,
      timeSlot,
      partySize,
      seatingPreference,
      specialRequests,
    } = req.body;

    if (isPastDate(date)) {
      throw new AppError(400, 'Please choose today or a future date.', 'PAST_DATE');
    }

    const info = await RestaurantInfo.findOne({ slug: 'arabeiq-tirupati' });
    const maxSeatsPerSlot = info?.reservationSettings?.maxSeatsPerSlot ?? 36;
    const maxPartySize = info?.reservationSettings?.maxPartySize ?? 12;
    const validSlots = info?.reservationSettings?.timeSlots?.length
      ? info.reservationSettings.timeSlots
      : DEFAULT_SLOTS;

    if (!validSlots.includes(timeSlot)) {
      throw new AppError(400, 'Selected time slot is not available for reservation.', 'INVALID_SLOT');
    }

    if (partySize > maxPartySize) {
      throw new AppError(
        400,
        `Online reservations support up to ${maxPartySize} guests. Please contact us for larger gatherings.`,
        'PARTY_SIZE_LIMIT',
      );
    }

    // Prevent duplicate active reservation by email or phone for same date & slot
    const duplicate = await Reservation.findOne({
      date,
      timeSlot,
      status: { $in: ACTIVE_STATUSES },
      $or: [{ guestEmail }, { guestPhone }],
    });

    if (duplicate) {
      throw new AppError(
        409,
        `You already have an active reservation (${duplicate.reservationCode}) for ${date} at ${timeSlot}.`,
        'DUPLICATE_RESERVATION',
      );
    }

    // Validate live seating capacity
    const existingForSlot = await Reservation.aggregate([
      {
        $match: {
          date,
          timeSlot,
          status: { $in: ACTIVE_STATUSES },
        },
      },
      {
        $group: {
          _id: null,
          totalSeats: { $sum: '$partySize' },
        },
      },
    ]);

    const currentlyReserved = existingForSlot[0]?.totalSeats || 0;
    if (currentlyReserved + partySize > maxSeatsPerSlot) {
      const remaining = Math.max(0, maxSeatsPerSlot - currentlyReserved);
      throw new AppError(
        409,
        remaining === 0
          ? `The ${timeSlot} seating on ${date} is fully booked. Please select another slot.`
          : `Only ${remaining} seat(s) remain for ${timeSlot} on ${date}.`,
        'SLOT_CAPACITY_EXCEEDED',
      );
    }

    const reservation = await Reservation.create({
      reservationCode: generateReservationCode(),
      user: req.user?.id,
      guestName,
      guestEmail,
      guestPhone,
      date,
      timeSlot,
      partySize,
      seatingPreference,
      specialRequests,
      status: 'confirmed',
    });

    await recordAuditLog({
      req,
      action: 'RESERVATION_CREATED',
      entityType: 'Reservation',
      entityId: reservation._id.toString(),
      summary: `Reservation ${reservation.reservationCode} booked for ${partySize} guests on ${date} at ${timeSlot}`,
    });

    res.status(201).json({ success: true, data: { reservation } });
  }),
);

reservationRouter.get(
  '/my',
  requireAuth,
  asyncHandler(async (req, res) => {
    const reservations = await Reservation.find({
      $or: [{ user: req.user!.id }, { guestEmail: req.user!.email }],
    })
      .sort({ date: -1, timeSlot: -1 })
      .limit(50);

    res.json({ success: true, data: { reservations } });
  }),
);

reservationRouter.post(
  '/:id/cancel',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = paramStr(req.params.id);
    if (!isObjectId(id)) {
      throw new AppError(400, 'Invalid reservation ID.', 'INVALID_ID');
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      throw new AppError(404, 'Reservation not found.', 'RESERVATION_NOT_FOUND');
    }

    const isOwner =
      reservation.user?.toString() === req.user!.id || reservation.guestEmail === req.user!.email;
    if (!isOwner && req.user!.role !== 'admin') {
      throw new AppError(403, 'You do not have access to this reservation.', 'FORBIDDEN');
    }

    if (['completed', 'cancelled', 'no_show'].includes(reservation.status)) {
      throw new AppError(409, 'This reservation can no longer be cancelled.', 'CANNOT_CANCEL');
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.json({ success: true, data: { reservation } });
  }),
);
