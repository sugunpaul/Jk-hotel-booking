import { HOTEL_WHATSAPP, roomTitle } from "@/lib/room-catalog";
import { formatStayDate, guestSummary, plural } from "./dates";

export type BookingPrefill = {
  room?: string;
  checkIn?: string;
  checkOut?: string;
  rooms?: number | string;
  adults?: number | string;
  children?: number | string;
};

/** /booking?room=…&checkIn=… — empty values are left out. */
export function bookingHref(prefill: BookingPrefill = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(prefill)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return `/booking${qs ? `?${qs}` : ""}`;
}

export function whatsappHref(message: string, number = HOTEL_WHATSAPP) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export type StaySummary = {
  reference: string;
  roomSlug: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  adults: number;
  children: number;
};

export function bookingWhatsAppMessage(s: StaySummary) {
  return [
    `Hello JK Residency, I sent a booking request.`,
    `Reference: ${s.reference}`,
    `Room: ${roomTitle(s.roomSlug)}`,
    `Check-in: ${formatStayDate(s.checkIn)}`,
    `Check-out: ${formatStayDate(s.checkOut)} (${plural(s.nights, "night")})`,
    `${plural(s.roomsCount, "room")}, ${guestSummary(s.adults, s.children)}`,
    `Please confirm availability and the rate.`,
  ].join("\n");
}
