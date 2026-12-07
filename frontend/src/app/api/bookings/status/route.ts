import { NextResponse } from "next/server";
import { BOOKING_STATUS_INFO } from "@/lib/booking/constants";
import { nightsBetween } from "@/lib/booking/dates";
import { normalizeReference } from "@/lib/booking/reference";
import { fieldErrorsFrom, normalizeIndianPhone, statusLookupSchema } from "@/lib/booking/schema";
import { getBookingRepository } from "@/lib/server/booking-repository";
import { checkRateLimit, clientIp, recordHit } from "@/lib/server/rate-limit";

// References are sequential, so the phone number is the secret. Limit guesses per IP.
const LOOKUPS_PER_HOUR = 20;
const HOUR_MS = 60 * 60 * 1000;

const NOT_FOUND = "We couldn’t find a request with that reference and phone number. Check both and try again.";

// POST (not GET) keeps the phone number out of URLs, browser history and server logs.
export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = checkRateLimit(`status:${ip}`, LOOKUPS_PER_HOUR, HOUR_MS);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many lookups. Please try again later or call us." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } });
  }
  recordHit(`status:${ip}`);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const result = statusLookupSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fieldErrors: fieldErrorsFrom(result.error) }, { status: 400 });
  }

  try {
    const booking = await getBookingRepository().findByReferenceAndPhone(
      normalizeReference(result.data.reference),
      normalizeIndianPhone(result.data.phone),
    );
    // Same answer whether the reference doesn't exist or the phone doesn't match.
    if (!booking) return NextResponse.json({ error: NOT_FOUND }, { status: 404 });

    const info = BOOKING_STATUS_INFO[booking.status];
    // Only the stay itself and the status: no name, email or notes.
    return NextResponse.json({
      reference: booking.reference,
      status: booking.status,
      label: info.label,
      description: info.description,
      tone: info.tone,
      roomSlug: booking.roomSlug,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      nights: nightsBetween(booking.checkIn, booking.checkOut),
      roomsCount: booking.roomsCount,
      adults: booking.adults,
      children: booking.children,
    });
  } catch (error) {
    console.error("[POST /api/bookings/status]", error);
    return NextResponse.json({ error: "We couldn’t look that up right now. Please try again, or call us." }, { status: 500 });
  }
}
