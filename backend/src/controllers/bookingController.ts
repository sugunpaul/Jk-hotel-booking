import type { Request, Response } from 'express';
import { z } from 'zod';
import { BOOKING_STATUSES, Booking } from '../models/Booking';
import { Room } from '../models/Room';
import { HttpError } from '../utils/HttpError';

const DAY_MS = 24 * 60 * 60 * 1000;

const createSchema = z.object({
  roomId: z.string().min(1),
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
  guests: z.coerce.number().int().min(1),
});

const statusSchema = z.object({ status: z.enum(BOOKING_STATUSES) });

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function createBooking(req: Request, res: Response) {
  const { roomId, checkIn, checkOut, guests } = createSchema.parse(req.body);

  if (checkIn < startOfToday()) throw new HttpError(400, 'Check-in date cannot be in the past');
  if (checkOut <= checkIn) throw new HttpError(400, 'Check-out must be after check-in');

  const room = await Room.findById(roomId);
  if (!room || !room.isAvailable) throw new HttpError(404, 'Room not found or unavailable');
  if (guests > room.capacity) {
    throw new HttpError(400, `This room fits at most ${room.capacity} guest(s)`);
  }

  const clash = await Booking.exists({
    room: room._id,
    status: { $ne: 'cancelled' },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });
  if (clash) throw new HttpError(409, 'Room is already booked for those dates');

  const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / DAY_MS);
  const booking = await Booking.create({
    user: req.user!._id,
    room: room._id,
    checkIn,
    checkOut,
    guests,
    totalPrice: nights * room.pricePerNight,
  });

  res.status(201).json({ booking: await booking.populate('room') });
}

export async function myBookings(req: Request, res: Response) {
  const bookings = await Booking.find({ user: req.user!._id })
    .populate('room')
    .sort({ checkIn: -1 });
  res.json({ bookings });
}

export async function allBookings(_req: Request, res: Response) {
  const bookings = await Booking.find()
    .populate('room')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json({ bookings });
}

export async function cancelBooking(req: Request, res: Response) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new HttpError(404, 'Booking not found');

  const isOwner = booking.user.equals(req.user!._id);
  if (!isOwner && req.user!.role !== 'admin') throw new HttpError(403, 'Not your booking');
  if (booking.status === 'cancelled') throw new HttpError(400, 'Booking is already cancelled');

  booking.status = 'cancelled';
  await booking.save();
  res.json({ booking: await booking.populate('room') });
}

export async function updateBookingStatus(req: Request, res: Response) {
  const { status } = statusSchema.parse(req.body);
  const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true })
    .populate('room')
    .populate('user', 'name email');
  if (!booking) throw new HttpError(404, 'Booking not found');
  res.json({ booking });
}
