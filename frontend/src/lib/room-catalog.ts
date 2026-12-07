// Plain room catalogue: no images, no React, so it can be imported from the Prisma seed
// script, API routes and client components alike. `rooms.ts` adds the images on top.

export const ROOM_CATALOG = [
  { slug: "deluxe-room", title: "Deluxe Room" },
  { slug: "executive-room", title: "Executive Room" },
  { slug: "premium-room", title: "Premium Room" },
  { slug: "family-suite", title: "Family Suite" },
] as const;

export type RoomSlug = (typeof ROOM_CATALOG)[number]["slug"];

export const ROOM_SLUGS = ROOM_CATALOG.map((room) => room.slug) as [RoomSlug, ...RoomSlug[]];

export function isRoomSlug(value: unknown): value is RoomSlug {
  return typeof value === "string" && (ROOM_SLUGS as readonly string[]).includes(value);
}

export function roomTitle(slug: string) {
  return ROOM_CATALOG.find((room) => room.slug === slug)?.title ?? slug;
}

export const HOTEL_PHONE = "08050848510";

// wa.me needs the number in international format without "+" or leading zeros.
// Override with NEXT_PUBLIC_HOTEL_WHATSAPP once the hotel confirms its WhatsApp number.
export const HOTEL_WHATSAPP = process.env.NEXT_PUBLIC_HOTEL_WHATSAPP || "918050848510";
