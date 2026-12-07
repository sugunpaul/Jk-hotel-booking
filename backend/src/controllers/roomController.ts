import type { Request, Response } from 'express';
import type { QueryFilter } from 'mongoose';
import { z } from 'zod';
import { Booking } from '../models/Booking';
import { ROOM_TYPES, Room, type IRoom } from '../models/Room';
import { HttpError } from '../utils/HttpError';

const roomSchema = z.object({
  name: z.string().trim().min(2),
  type: z.enum(ROOM_TYPES),
  description: z.string().trim().min(10),
  pricePerNight: z.coerce.number().min(0),
  capacity: z.coerce.number().int().min(1),
  amenities: z.array(z.string().trim()).default([]),
  images: z.array(z.url()).default([]),
  isAvailable: z.boolean().default(true),
});

const listQuerySchema = z.object({
  type: z.enum(ROOM_TYPES).optional(),
  guests: z.coerce.number().int().min(1).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  all: z.enum(['true', 'false']).optional(),
});

const availabilitySchema = z.object({
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
});

export async function listRooms(req: Request, res: Response) {
  const q = listQuerySchema.parse(req.query);
  const filter: QueryFilter<IRoom> = {};
  // Admins can pass ?all=true to also see rooms that are switched off
  if (!(q.all === 'true' && req.user?.role === 'admin')) filter.isAvailable = true;
  if (q.type) filter.type = q.type;
  if (q.guests) filter.capacity = { $gte: q.guests };
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.pricePerNight = {
      ...(q.minPrice !== undefined ? { $gte: q.minPrice } : {}),
      ...(q.maxPrice !== undefined ? { $lte: q.maxPrice } : {}),
    };
  }

  let query = Room.find(filter).sort({ pricePerNight: 1 });
  if (q.limit) query = query.limit(q.limit);
  res.json({ rooms: await query });
}

export async function getRoom(req: Request, res: Response) {
  const room = await Room.findById(req.params.id);
  if (!room) throw new HttpError(404, 'Room not found');
  res.json({ room });
}

export async function checkAvailability(req: Request, res: Response) {
  const { checkIn, checkOut } = availabilitySchema.parse(req.query);
  if (checkOut <= checkIn) throw new HttpError(400, 'checkOut must be after checkIn');
  const clash = await Booking.exists({
    room: req.params.id,
    status: { $ne: 'cancelled' },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });
  res.json({ available: !clash });
}

export async function createRoom(req: Request, res: Response) {
  const room = await Room.create(roomSchema.parse(req.body));
  res.status(201).json({ room });
}

export async function updateRoom(req: Request, res: Response) {
  const room = await Room.findByIdAndUpdate(req.params.id, roomSchema.partial().parse(req.body), {
    new: true,
    runValidators: true,
  });
  if (!room) throw new HttpError(404, 'Room not found');
  res.json({ room });
}

export async function deleteRoom(req: Request, res: Response) {
  const hasActive = await Booking.exists({
    room: req.params.id,
    status: { $ne: 'cancelled' },
    checkOut: { $gt: new Date() },
  });
  if (hasActive) {
    throw new HttpError(409, 'Room has upcoming bookings. Cancel them or mark the room unavailable.');
  }
  const room = await Room.findByIdAndDelete(req.params.id);
  if (!room) throw new HttpError(404, 'Room not found');
  res.status(204).end();
}
