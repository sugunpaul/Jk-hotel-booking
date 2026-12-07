import type { BookingStatus } from "@/lib/booking/constants";
import { hotelTodayIso, isoDateToUtc, utcToIsoDate } from "@/lib/booking/dates";
import { formatReference, referencePrefix, referenceSequence } from "@/lib/booking/reference";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "./db";

/**
 * Storage boundary for booking requests. API routes talk only to this interface, so moving
 * to another database (e.g. MongoDB via its own driver) means writing one new implementation.
 */
export type NewBookingRequest = {
  roomSlug: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  roomsCount: number;
  adults: number;
  children: number;
  guestName: string;
  phone: string; // normalised 10 digits
  email: string | null;
  notes: string | null;
};

export type BookingRecord = NewBookingRequest & {
  reference: string;
  status: BookingStatus;
  createdAt: Date;
};

export interface BookingRepository {
  roomExists(slug: string): Promise<boolean>;
  createPending(data: NewBookingRequest): Promise<BookingRecord>;
  /** Returns the booking only when both reference and phone match. */
  findByReferenceAndPhone(reference: string, phone: string): Promise<BookingRecord | null>;
}

const MAX_REFERENCE_ATTEMPTS = 5;

function toRecord(row: {
  reference: string; roomSlug: string; checkIn: Date; checkOut: Date; roomsCount: number; adults: number; children: number;
  guestName: string; phone: string; email: string | null; notes: string | null; status: BookingStatus; createdAt: Date;
}): BookingRecord {
  return { ...row, checkIn: utcToIsoDate(row.checkIn), checkOut: utcToIsoDate(row.checkOut) };
}

export const prismaBookingRepository: BookingRepository = {
  async roomExists(slug) {
    return (await getPrisma().room.count({ where: { slug } })) > 0;
  },

  async createPending(data) {
    const prisma = getPrisma();
    const year = Number(hotelTodayIso().slice(0, 4));

    // Sequential per-year reference. Two requests arriving together can pick the same next
    // number; the unique index rejects the second one, and it simply retries with the next.
    // The sequence follows the latest stored row, so cancel bookings (status) rather than
    // deleting them, or a deleted latest reference would be handed out again.
    for (let attempt = 0; attempt < MAX_REFERENCE_ATTEMPTS; attempt += 1) {
      const last = await prisma.booking.findFirst({
        where: { reference: { startsWith: referencePrefix(year) } },
        orderBy: { createdAt: "desc" },
        select: { reference: true },
      });
      const next = (last ? referenceSequence(last.reference, year) ?? 0 : 0) + 1 + attempt;
      try {
        const row = await prisma.booking.create({
          data: {
            reference: formatReference(year, next),
            roomSlug: data.roomSlug,
            checkIn: isoDateToUtc(data.checkIn),
            checkOut: isoDateToUtc(data.checkOut),
            roomsCount: data.roomsCount,
            adults: data.adults,
            children: data.children,
            guestName: data.guestName,
            phone: data.phone,
            email: data.email,
            notes: data.notes,
            status: "PENDING",
          },
        });
        return toRecord(row);
      } catch (error) {
        const isDuplicate = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
        if (!isDuplicate) throw error;
      }
    }
    throw new Error("Could not allocate a unique booking reference.");
  },

  async findByReferenceAndPhone(reference, phone) {
    const row = await getPrisma().booking.findFirst({ where: { reference, phone } });
    return row ? toRecord(row) : null;
  },
};

export function getBookingRepository(): BookingRepository {
  return prismaBookingRepository;
}
