import heroRoomImage from "@/assets/jk-residency-hero.webp";
import deluxeRoomImage from "@/assets/jk-room-deluxe.webp";
import executiveRoomImage from "@/assets/jk-room-executive.webp";
import premiumRoomImage from "@/assets/jk-room-premium.webp";
import { HOTEL_PHONE, type RoomSlug } from "@/lib/room-catalog";

export { HOTEL_PHONE };

export type RoomCategory = {
  slug: RoomSlug;
  title: string;
  image: string;
  description: string;
};

// Only the category names are confirmed. Bed setup, capacity, amenities and rates are not
// published, so the pages ask guests to confirm them with the hotel instead of inventing them.
export const roomCategories: RoomCategory[] = [
  {
    slug: "deluxe-room",
    title: "Deluxe Room",
    image: deluxeRoomImage.src,
    description: "A confirmed room category at JK Residency. Ask the hotel team to confirm its current bed setup, facilities, and nightly rate.",
  },
  {
    slug: "executive-room",
    title: "Executive Room",
    image: executiveRoomImage.src,
    description: "One of JK Residency’s confirmed categories. Enquire for the current layout, included facilities, and rate for your dates.",
  },
  {
    slug: "premium-room",
    title: "Premium Room",
    image: premiumRoomImage.src,
    description: "A confirmed room category. Contact the property for verified room details, amenities, and current pricing.",
  },
  {
    slug: "family-suite",
    title: "Family Suite",
    image: heroRoomImage.src,
    description: "A confirmed JK Residency category. Please enquire for its current layout, guest capacity, included facilities, and rate.",
  },
];

export const heroRoom = heroRoomImage.src;

export const listedHotelServices = ["Free Wi-Fi", "Spacious parking", "Hot water 24/7", "24-hour concierge", "Wake-up calls", "Language assistance"];

export function getRoom(slug: string) {
  return roomCategories.find((room) => room.slug === slug);
}

export function roomHref(slug: string, query?: Record<string, string>) {
  const params = new URLSearchParams(Object.entries(query ?? {}).filter(([, value]) => value !== ""));
  const qs = params.toString();
  return `/rooms/${slug}${qs ? `?${qs}` : ""}`;
}
