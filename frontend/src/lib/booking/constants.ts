// Business rules for booking requests. Shared by the guest pages, the API and (later) the admin panel.

export const BOOKING_LIMITS = {
  rooms: { min: 1, max: 5 },
  adults: { min: 1, max: 10 },
  children: { min: 0, max: 6 },
} as const;

export const MAX_NIGHTS = 30;
export const NOTES_MAX_LENGTH = 500;
export const NAME_MAX_LENGTH = 80;

/** Indian 10-digit mobile number, after normalisation (see normalizeIndianPhone). */
export const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/;

/** The hotel is in Andhra Pradesh, so "today" for check-in rules is Indian Standard Time. */
export const HOTEL_TIME_ZONE = "Asia/Kolkata";

export const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "DECLINED",
  "CANCELLED",
  "CHECKED_IN",
  "COMPLETED",
  "NO_SHOW",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type StatusTone = "pending" | "positive" | "negative" | "neutral";

export const BOOKING_STATUS_INFO: Record<BookingStatus, { label: string; description: string; tone: StatusTone }> = {
  PENDING: {
    label: "Request received",
    description: "We have your request. Our team will call you shortly to confirm availability and the rate.",
    tone: "pending",
  },
  CONFIRMED: {
    label: "Confirmed",
    description: "Your stay is confirmed. Please carry a valid photo ID for every adult at check-in.",
    tone: "positive",
  },
  DECLINED: {
    label: "Not available",
    description: "Sorry, we couldn’t hold a room for these dates. Call us and we’ll help you find an alternative.",
    tone: "negative",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "This booking request has been cancelled. You’re welcome to send a new request any time.",
    tone: "neutral",
  },
  CHECKED_IN: {
    label: "Checked in",
    description: "Welcome to JK Residency. Our help desk is available around the clock if you need anything.",
    tone: "positive",
  },
  COMPLETED: {
    label: "Stay completed",
    description: "Thank you for staying with us. We hope to welcome you back soon.",
    tone: "neutral",
  },
  NO_SHOW: {
    label: "Marked as no-show",
    description: "We didn’t see you on your check-in date. Please call us if you think this is a mistake.",
    tone: "negative",
  },
};
