import { after, NextResponse } from "next/server";
import { hotelTodayIso } from "@/lib/booking/dates";
import { createBookingRequestSchema, fieldErrorsFrom, normalizeIndianPhone } from "@/lib/booking/schema";
import { getBookingRepository } from "@/lib/server/booking-repository";
import { notifyHotelOfBooking } from "@/lib/server/notify";
import { checkRateLimit, clientIp, recordHit } from "@/lib/server/rate-limit";

const ACCEPTED_PER_HOUR = 5;
const ATTEMPTS_PER_HOUR = 30;
const HOUR_MS = 60 * 60 * 1000;

function json(body: unknown, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers });
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  // A loose cap on all attempts, and a tight one on accepted requests (checked below).
  const attempts = checkRateLimit(`booking-attempt:${ip}`, ATTEMPTS_PER_HOUR, HOUR_MS);
  if (!attempts.allowed) {
    return json({ error: "Too many attempts. Please try again later or call us." }, 429, { "Retry-After": String(attempts.retryAfterSeconds) });
  }
  recordHit(`booking-attempt:${ip}`);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  // Honeypot: a hidden field real guests never see. Bots that fill it get a generic refusal.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return json({ error: "Invalid request." }, 400);
  }

  const result = createBookingRequestSchema(hotelTodayIso()).safeParse({
    ...body,
    email: body.email ?? "",
    notes: body.notes ?? "",
  });
  if (!result.success) {
    return json({ error: "Please check the highlighted fields.", fieldErrors: fieldErrorsFrom(result.error) }, 400);
  }

  const accepted = checkRateLimit(`booking-accepted:${ip}`, ACCEPTED_PER_HOUR, HOUR_MS);
  if (!accepted.allowed) {
    return json(
      { error: `We’ve received several requests from your connection. Please call us, or try again in ${Math.ceil(accepted.retryAfterSeconds / 60)} minutes.` },
      429,
      { "Retry-After": String(accepted.retryAfterSeconds) },
    );
  }

  const data = result.data;
  const repository = getBookingRepository();

  try {
    if (!(await repository.roomExists(data.roomSlug))) {
      return json({ error: "That room category isn’t available.", fieldErrors: { roomSlug: "Choose a room category." } }, 400);
    }

    const booking = await repository.createPending({
      roomSlug: data.roomSlug,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      roomsCount: data.roomsCount,
      adults: data.adults,
      children: data.children,
      guestName: data.guestName.trim().replace(/\s+/g, " "),
      phone: normalizeIndianPhone(data.phone),
      email: data.email.trim() || null,
      notes: data.notes.trim() || null,
    });
    recordHit(`booking-accepted:${ip}`);

    // Alerts go out after the response, so a slow channel never delays the guest.
    after(() => notifyHotelOfBooking(booking));

    return json({ reference: booking.reference }, 201);
  } catch (error) {
    console.error("[POST /api/bookings]", error);
    return json({ error: "We couldn’t save your request. Please try again, or call us to book." }, 500);
  }
}
