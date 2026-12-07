import { z } from "zod";
import { isRoomSlug } from "@/lib/room-catalog";
import { BOOKING_LIMITS, INDIAN_MOBILE_PATTERN, MAX_NIGHTS, NAME_MAX_LENGTH, NOTES_MAX_LENGTH } from "./constants";
import { isIsoDate, nightsBetween } from "./dates";
import { REFERENCE_PATTERN, normalizeReference } from "./reference";

/**
 * Strips spaces, dashes and brackets, plus a leading +91 / 91 / 0, so guests can type
 * "+91 98765 43210" or "098765-43210". The result must match INDIAN_MOBILE_PATTERN.
 */
export function normalizeIndianPhone(input: string) {
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

const count = (label: string, { min, max }: { min: number; max: number }) =>
  z
    .number({ error: `Choose the number of ${label}.` })
    .int()
    .min(min, `At least ${min} ${label}.`)
    .max(max, `At most ${max} ${label}.`);

const dateField = (label: string) =>
  z.string().refine((v) => v !== "", `Choose a ${label} date.`).refine((v) => v === "" || isIsoDate(v), `Enter a valid ${label} date.`);

const stayShape = {
  // A plain string (not z.enum) so the form can start with "" when no room was picked yet.
  roomSlug: z.string().refine(isRoomSlug, "Choose a room category."),
  checkIn: dateField("check-in"),
  checkOut: dateField("check-out"),
  roomsCount: count("rooms", BOOKING_LIMITS.rooms),
  adults: count("adults", BOOKING_LIMITS.adults),
  children: count("children", BOOKING_LIMITS.children),
};

const guestShape = {
  guestName: z
    .string()
    .refine((v) => v.trim().length >= 2, "Enter your full name.")
    .refine((v) => v.trim().length <= NAME_MAX_LENGTH, `Keep the name under ${NAME_MAX_LENGTH} characters.`),
  phone: z
    .string()
    .refine((v) => v.trim() !== "", "Enter your mobile number.")
    .refine((v) => v.trim() === "" || INDIAN_MOBILE_PATTERN.test(normalizeIndianPhone(v)), "Enter a 10-digit Indian mobile number, e.g. 98765 43210."),
  email: z.union([z.literal(""), z.email("Enter a valid email address, or leave it blank.")]),
  notes: z.string().max(NOTES_MAX_LENGTH, `Keep special requests under ${NOTES_MAX_LENGTH} characters.`),
  acknowledged: z.boolean().refine((v) => v, "Please confirm you understand this is a request."),
  /** Honeypot: hidden from people, so only bots fill it in. */
  website: z.string().optional(),
};

/**
 * Booking request schema. `today` (YYYY-MM-DD, hotel time) is passed in rather than read
 * here so the same rules run in the browser and on the server, and tests can pin the date.
 */
export function createBookingRequestSchema(today: string) {
  return z.object({ ...stayShape, ...guestShape }).superRefine((data, ctx) => {
    const { checkIn, checkOut, adults, roomsCount } = data;
    if (isIsoDate(checkIn) && today && checkIn < today) {
      ctx.addIssue({ code: "custom", path: ["checkIn"], message: "Check-in can’t be in the past." });
    }
    if (isIsoDate(checkIn) && isIsoDate(checkOut)) {
      const nights = nightsBetween(checkIn, checkOut);
      if (nights < 1) {
        ctx.addIssue({ code: "custom", path: ["checkOut"], message: "Check-out must be after check-in." });
      } else if (nights > MAX_NIGHTS) {
        ctx.addIssue({ code: "custom", path: ["checkOut"], message: `Stays can be at most ${MAX_NIGHTS} nights. Call us for longer stays.` });
      }
    }
    if (adults < roomsCount) {
      ctx.addIssue({ code: "custom", path: ["adults"], message: "Each room needs at least one adult." });
    }
  });
}

export type BookingRequestInput = z.input<ReturnType<typeof createBookingRequestSchema>>;
export type BookingFormField = keyof BookingRequestInput;

export const statusLookupSchema = z.object({
  reference: z
    .string()
    .refine((v) => v.trim() !== "", "Enter your booking reference.")
    .refine((v) => v.trim() === "" || REFERENCE_PATTERN.test(normalizeReference(v)), "References look like JK-2026-0001."),
  phone: guestShape.phone,
});

export type StatusLookupInput = z.input<typeof statusLookupSchema>;

/** Flattens Zod issues to { field: firstMessage } for inline form errors. */
export function fieldErrorsFrom(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
