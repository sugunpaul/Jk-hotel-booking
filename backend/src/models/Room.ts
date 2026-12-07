import { Schema, model } from 'mongoose';

export const ROOM_TYPES = ['single', 'double', 'suite', 'deluxe'] as const;
export type RoomType = (typeof ROOM_TYPES)[number];

export interface IRoom {
  name: string;
  type: RoomType;
  description: string;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  images: string[];
  isAvailable: boolean;
}

const roomSchema = new Schema<IRoom>(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ROOM_TYPES, required: true },
    description: { type: String, required: true },
    pricePerNight: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Room = model<IRoom>('Room', roomSchema);
