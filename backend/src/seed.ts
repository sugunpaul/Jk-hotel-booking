import mongoose from 'mongoose';
import { connectDB } from './config/db';
import { Booking } from './models/Booking';
import { Room, type IRoom } from './models/Room';
import { User } from './models/User';

const rooms: IRoom[] = [
  {
    name: 'Classic Single',
    type: 'single',
    description: 'A cosy room for solo travellers with a plush single bed, work desk and garden view.',
    pricePerNight: 2500,
    capacity: 1,
    amenities: ['Free Wi-Fi', 'Air conditioning', 'Work desk', 'Tea & coffee'],
    images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80'],
    isAvailable: true,
  },
  {
    name: 'Handloom Double',
    type: 'double',
    description: 'Spacious double room dressed in hand-woven textiles, with a queen bed and balcony.',
    pricePerNight: 4200,
    capacity: 2,
    amenities: ['Free Wi-Fi', 'Air conditioning', 'Balcony', 'Smart TV', 'Mini fridge'],
    images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=80'],
    isAvailable: true,
  },
  {
    name: 'Deluxe King',
    type: 'deluxe',
    description: 'Elegant deluxe room with a king bed, rain shower, lounge chair and city skyline view.',
    pricePerNight: 6800,
    capacity: 3,
    amenities: ['Free Wi-Fi', 'Rain shower', 'Smart TV', 'Mini bar', 'Room service'],
    images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80'],
    isAvailable: true,
  },
  {
    name: 'Heritage Suite',
    type: 'suite',
    description: 'Our signature suite with a separate living area, dining nook, bathtub and private terrace.',
    pricePerNight: 12500,
    capacity: 4,
    amenities: ['Free Wi-Fi', 'Private terrace', 'Bathtub', 'Living room', 'Butler service', 'Mini bar'],
    images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80'],
    isAvailable: true,
  },
];

async function seed() {
  await connectDB();

  await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({})]);

  await User.create([
    { name: 'Admin', email: 'admin@jkhotel.com', password: 'admin123', role: 'admin' },
    { name: 'Demo Guest', email: 'guest@jkhotel.com', password: 'guest123', role: 'user' },
  ]);
  await Room.insertMany(rooms);

  console.log('Seed complete:');
  console.log('  admin  -> admin@jkhotel.com / admin123');
  console.log('  guest  -> guest@jkhotel.com / guest123');
  console.log(`  rooms  -> ${rooms.length}`);
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
