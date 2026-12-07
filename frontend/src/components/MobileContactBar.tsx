import { MessageCircle, Phone } from "lucide-react";
import { whatsappHref } from "@/lib/booking/links";
import { HOTEL_PHONE } from "@/lib/room-catalog";

/** Call / WhatsApp buttons pinned to the bottom of the screen on phones (hidden from 681px up). */
export function MobileContactBar() {
  return (
    <nav className="mobile-contact-bar" aria-label="Contact the hotel">
      <a href={`tel:${HOTEL_PHONE}`}><Phone aria-hidden="true" /> Call</a>
      <a className="is-whatsapp" href={whatsappHref("Hello JK Residency, I’d like to ask about a stay.")} target="_blank" rel="noreferrer">
        <MessageCircle aria-hidden="true" /> WhatsApp
      </a>
    </nav>
  );
}
