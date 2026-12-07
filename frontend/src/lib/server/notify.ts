import { formatStayDate, guestSummary, plural, nightsBetween } from "@/lib/booking/dates";
import { roomTitle } from "@/lib/room-catalog";
import type { BookingRecord } from "./booking-repository";

// Optional alerts to the hotel when a request arrives. Each channel switches on only when
// its env vars are set; failures are logged and never affect the guest's request.
//
//   Telegram: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
//   Email (Resend API): RESEND_API_KEY, NOTIFY_EMAIL_TO, NOTIFY_EMAIL_FROM

const TIMEOUT_MS = 8000;

function bookingText(b: BookingRecord) {
  const nights = nightsBetween(b.checkIn, b.checkOut);
  return [
    `New booking request ${b.reference}`,
    `Room: ${roomTitle(b.roomSlug)}`,
    `Stay: ${formatStayDate(b.checkIn)} → ${formatStayDate(b.checkOut)} (${plural(nights, "night")})`,
    `${plural(b.roomsCount, "room")}, ${guestSummary(b.adults, b.children)}`,
    `Guest: ${b.guestName}`,
    `Phone: ${b.phone}`,
    b.email ? `Email: ${b.email}` : "",
    b.notes ? `Requests: ${b.notes}` : "",
  ].filter(Boolean).join("\n");
}

async function sendTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Telegram responded ${res.status}`);
}

async function sendEmail(subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL_TO;
  const from = process.env.NOTIFY_EMAIL_FROM;
  if (!apiKey || !to || !from) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), subject, text }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

export async function notifyHotelOfBooking(booking: BookingRecord) {
  const text = bookingText(booking);
  const results = await Promise.allSettled([
    sendTelegram(text),
    sendEmail(`New booking request ${booking.reference}`, text),
  ]);
  for (const result of results) {
    if (result.status === "rejected") console.error("[booking notify]", result.reason);
  }
}
