import { differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import { HOTEL_TIME_ZONE } from "./constants";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date written as YYYY-MM-DD (rejects 2026-02-31). */
export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return false;
  const parsed = parseISO(value);
  return isValid(parsed) && format(parsed, "yyyy-MM-dd") === value;
}

/** Today's date at the hotel (IST), as YYYY-MM-DD. Same answer on the server and in the browser. */
export function hotelTodayIso(now: Date = new Date()) {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: HOTEL_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Nights between two YYYY-MM-DD dates; 0 when either is missing or the order is wrong. */
export function nightsBetween(checkIn: string, checkOut: string) {
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut)) return 0;
  const nights = differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn));
  return nights > 0 ? nights : 0;
}

/** "Sun, 20 Dec 2026". */
export function formatStayDate(iso: string) {
  return isIsoDate(iso) ? format(parseISO(iso), "EEE, d MMM yyyy") : "—";
}

/** Store dates as UTC midnight so the calendar day never shifts between time zones. */
export function isoDateToUtc(iso: string) {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function utcToIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function plural(n: number, word: string, many = `${word}s`) {
  return `${n} ${n === 1 ? word : many}`;
}

export function guestSummary(adults: number, children: number) {
  return [plural(adults, "adult"), children > 0 ? plural(children, "child", "children") : ""].filter(Boolean).join(", ");
}
