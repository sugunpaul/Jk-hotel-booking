"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlarmClock, ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, ConciergeBell, Languages, MapPin, Phone, ShowerHead, SquareParking, Wifi, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GuestReviews } from "@/components/GuestReviews";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { useToday } from "@/hooks/use-today";
import { bookingHref } from "@/lib/booking/links";
import { HOTEL_PHONE, heroRoom, roomCategories, roomHref } from "@/lib/rooms";
import exterior from "@/assets/jk-residency-exterior.jpg";
import entrance from "@/assets/jk-residency-entry.jpg";

// Google Maps embed (no API key needed), searched by the hotel's listed address.
const MAP_QUERY = "JK Residency, Vidya College Road, Hyerpet, Chirala 523155";
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&hl=en&z=17&output=embed`;
const MAP_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;

const AMENITIES: { icon: LucideIcon; title: string; text: string; tag?: string }[] = [
  { icon: Wifi, title: "Free Wi-Fi", text: "Stay connected during your stay at no extra charge.", tag: "Free" },
  { icon: SquareParking, title: "Spacious parking", text: "Plenty of room to park your vehicle while you stay." },
  { icon: ShowerHead, title: "Hot water 24/7", text: "Hot water available round the clock, whenever you need it.", tag: "24/7" },
  { icon: ConciergeBell, title: "24-hour help desk", text: "Our team is at the desk day and night to help you." },
  { icon: AlarmClock, title: "Wake-up calls", text: "Ask the front desk for a call at the time you need." },
  { icon: Languages, title: "Language assistance", text: "Help communicating comfortably during your visit." },
];

export function HomePage() {
  const router = useRouter();
  const today = useToday();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [rooms, setRooms] = useState("1");
  const [roomCategory, setRoomCategory] = useState("Any room category");
  const [availabilityMessage, setAvailabilityMessage] = useState("");

  // Carries whatever the guest already entered in "Find your dates" to the booking page.
  function bookingQuery() {
    return { checkIn, checkOut, adults: guests, rooms };
  }

  function searchAvailability() {
    if (checkIn && checkOut && checkOut <= checkIn) {
      setAvailabilityMessage("Check-out must be after check-in.");
      return;
    }
    const room = roomCategories.find((r) => r.title === roomCategory);
    router.push(bookingHref({ room: room?.slug, ...bookingQuery() }));
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader onHome />

      <section id="home" className="hero">
        <img className="hero-photo" src={heroRoom} alt="AI-generated illustrative guest-room image; not a photograph of JK Residency" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow"><span /> WELCOME TO JK RESIDENCY</p>
          <h1>Experience comfort.<br /><em>Stay in Chirala.</em></h1>
          <p className="hero-description">A welcoming place to stay in Hyerpet, with the essentials and attentive hospitality close at hand.</p>
          <div className="hero-actions"><Button asChild className="gold-button"><a href="#rooms">Explore rooms <ArrowRight /></a></Button><a className="text-link light-link" href="#about">Discover JK Residency <ArrowDown /></a></div>
        </div>
        <div className="hero-disclaimer">AI-GENERATED ROOM IMAGE <span>·</span> ARTIST’S IMPRESSION</div>
        <div className="hero-caption"><MapPin size={15} /> VIDYA COLLEGE ROAD · H Y E R P E T, C H I R A L A</div>
      </section>

      <section id="booking" className="booking-wrap" aria-label="Search room availability">
          <div className="booking-panel">
          <div className="booking-intro"><span className="booking-icon"><CalendarDays /></span><div><span className="eyebrow dark-eyebrow">PLAN YOUR VISIT</span><h2>Find your dates</h2></div></div>
          <label className="booking-field"><span>Check in</span><input aria-label="Check-in date" type="date" min={today || undefined} value={checkIn} onChange={(event) => setCheckIn(event.target.value)} /></label>
          <label className="booking-field"><span>Check out</span><input aria-label="Check-out date" type="date" min={checkIn || today || undefined} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} /></label>
          <label className="booking-field guests-field"><span>Guests</span><select aria-label="Number of guests" value={guests} onChange={(event) => setGuests(event.target.value)}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>)}</select></label>
          <label className="booking-field room-category-field"><span>Room category</span><select aria-label="Room category" value={roomCategory} onChange={(event) => setRoomCategory(event.target.value)}><option>Any room category</option>{roomCategories.map((room) => <option key={room.title}>{room.title}</option>)}</select></label>
          <label className="booking-field rooms-field"><span>Rooms</span><select aria-label="Number of rooms" value={rooms} onChange={(event) => setRooms(event.target.value)}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} {n === 1 ? "room" : "rooms"}</option>)}</select></label>
          <Button className="gold-button search-button" onClick={searchAvailability}>Check availability <ArrowRight /></Button>
          {availabilityMessage && <p className="availability-message" role="status">{availabilityMessage}</p>}
        </div>
      </section>

      <section id="about" className="section about-section">
        <div className="about-photo-wrap"><img src={entrance.src} alt="Entrance shown in JK Residency’s verified business listing" loading="lazy" /><span className="photo-note">FROM THE LOCAL BUSINESS LISTING</span></div>
        <div className="about-copy"><p className="eyebrow dark-eyebrow">A PLACE TO PAUSE</p><h2>A stay designed<br />around your comfort.</h2><p>Welcome to JK Residency, where comfort, convenience, and thoughtful hospitality come together to create a pleasant stay in Chirala.</p><p className="verified-note"><Check size={17} /> Located on Vidya College Road, Hyerpet</p><a className="text-link" href="#contact">Find us in Chirala <ArrowRight /></a></div>
      </section>

      <section id="rooms" className="section rooms-section">
        <div className="section-heading"><div><p className="eyebrow dark-eyebrow">REST EASY</p><h2>Rooms &amp; Suites</h2></div><p>Choose from four confirmed room categories. Illustrative images are shown; ask the hotel team to confirm room details, amenities, rates, and availability.</p></div>
        <div className="room-grid">
          {roomCategories.map((room, index) => (
            <article className="room-card" key={room.title}>
              <Link className="room-image-wrap" href={roomHref(room.slug)} aria-label={`View details for ${room.title}`}>
                <img src={room.image} alt={`Illustrative AI-generated room image for ${room.title}; not actual JK Residency photography`} loading="lazy" />
                <span className="image-disclaimer">Illustrative image</span>
                <span className="room-index">0{index + 1}</span>
                <span className="room-image-hint">View details <ArrowUpRight aria-hidden="true" /></span>
              </Link>
              <div className="room-card-body">
                <p className="room-kicker">CONFIRMED CATEGORY</p>
                <h3>{room.title}</h3>
                <p className="room-description">{room.description}</p>
                <div className="room-card-footer">
                  <div className="room-card-meta">
                    <div className="room-rate"><span>NIGHTLY RATE</span><strong>On enquiry</strong></div>
                    <Link className="text-link room-details-link" href={roomHref(room.slug)}>Details <ArrowRight aria-hidden="true" /></Link>
                  </div>
                  <Button asChild className="gold-button room-book"><Link href={bookingHref({ room: room.slug, ...bookingQuery() })}>Book now <ArrowRight aria-hidden="true" /></Link></Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="amenities" className="amenities-band">
        <div className="section amenities-inner">
          <div className="section-heading amenity-heading">
            <div><p className="eyebrow">AMENITIES &amp; SERVICES</p><h2>Here to help.</h2></div>
            <p>Everyday comforts and attentive service for a relaxed stay in Chirala.</p>
          </div>
          <ul className="amenity-grid">
            {AMENITIES.map(({ icon: Icon, title, text, tag }, index) => (
              <li className="amenity-card" key={title}>
                <div className="amenity-card-top">
                  <span className="amenity-icon"><Icon aria-hidden="true" /></span>
                  {tag ? <span className="amenity-tag">{tag}</span> : <span className="amenity-index">0{index + 1}</span>}
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="gallery" className="section gallery-section">
        <div className="section-heading"><div><p className="eyebrow dark-eyebrow">A GLIMPSE OF THE PROPERTY</p><h2>JK Residency, Chirala</h2></div><p>Photographs from the local business listing.</p></div>
        <div className="gallery-grid"><figure className="gallery-large"><img src={exterior.src} alt="Exterior of JK Residency" loading="lazy" /><figcaption>JK Residency · Hyerpet</figcaption></figure><figure><img src={entrance.src} alt="Property entrance shown in the listing" loading="lazy" /><figcaption>Property entrance · Chirala</figcaption></figure></div>
      </section>

      <section className="map-band" aria-label="JK Residency on the map">
        <iframe
          className="map-frame"
          title="Map showing JK Residency, Vidya College Road, Hyerpet, Chirala"
          src={MAP_EMBED_URL}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="map-card">
          <p className="eyebrow dark-eyebrow"><span /> FIND US</p>
          <h3>JK Residency</h3>
          <p>Paparajuthota, Vidya College Road,<br />Hyerpet, Chirala – 523155</p>
          <small>Opposite street to HDFC Bank</small>
          <a className="text-link" href={MAP_DIRECTIONS_URL} target="_blank" rel="noreferrer">Get directions <ArrowUpRight /></a>
        </div>
      </section>

      <GuestReviews />

      <section id="contact" className="contact-section">
        <div className="section contact-inner"><div><p className="eyebrow">PLAN A VISIT</p><h2>We’ll help you<br /><em>find your way.</em></h2><p>Contact details shown on the local business listing. Please confirm availability and policies directly with the property.</p></div><div className="contact-details"><div className="contact-row"><MapPin /><div><span>ADDRESS</span><strong>Paparajuthota, Vidya College Road,<br />Hyerpet, Chirala – 523155</strong><small>Opposite street to HDFC Bank</small></div></div><div className="contact-row"><Phone /><div><span>LISTING CONTACT</span><a href={`tel:${HOTEL_PHONE}`}>{HOTEL_PHONE}</a></div></div><Button asChild variant="outline" className="directions-button"><a href="https://www.google.com/maps/search/?api=1&query=JK+Residency+Vidya+College+Road+Hyerpet+Chirala" target="_blank" rel="noreferrer">Get directions <ArrowUpRight /></a></Button></div></div>
      </section>

      <SiteFooter />
    </main>
  );
}