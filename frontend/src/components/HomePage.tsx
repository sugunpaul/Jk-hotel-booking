"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BedDouble, CalendarDays, Check, Clock3, MapPin, Menu, Phone, Sparkles, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroRoomImage from "@/assets/jk-residency-hero.webp";
import deluxeRoomImage from "@/assets/jk-room-deluxe.webp";
import executiveRoomImage from "@/assets/jk-room-executive.webp";
import premiumRoomImage from "@/assets/jk-room-premium.webp";
import exterior from "@/assets/jk-residency-exterior.jpg";
import entrance from "@/assets/jk-residency-entry.jpg";

// Static imports resolve to image metadata in Next.js; the page keeps its plain <img> markup.
const heroRoom = heroRoomImage.src;
const deluxeRoom = deluxeRoomImage.src;
const executiveRoom = executiveRoomImage.src;
const premiumRoom = premiumRoomImage.src;

// The page is prerendered, so "today" must come from the visitor's clock, not the build
// machine's. The server snapshot is empty and hydration then fills in the real date.
const noopSubscribe = () => () => {};
function useToday() {
  return useSyncExternalStore(noopSubscribe, () => new Date().toISOString().slice(0, 10), () => "");
}

const roomCategories = [
  {
    title: "Deluxe Room",
    image: deluxeRoom,
    description: "A confirmed room category at JK Residency. Ask the hotel team to confirm its current bed setup, facilities, and nightly rate.",
  },
  {
    title: "Executive Room",
    image: executiveRoom,
    description: "One of JK Residency’s confirmed categories. Enquire for the current layout, included facilities, and rate for your dates.",
  },
  {
    title: "Premium Room",
    image: premiumRoom,
    description: "A confirmed room category. Contact the property for verified room details, amenities, and current pricing.",
  },
  {
    title: "Family Suite",
    image: heroRoom,
    description: "A confirmed JK Residency category. Please enquire for its current layout, guest capacity, included facilities, and rate.",
  },
] as const;

const listedHotelServices = ["Language assistance", "Wake-up calls", "24-hour concierge"];

export function HomePage() {
  const today = useToday();
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [rooms, setRooms] = useState("1");
  const [roomCategory, setRoomCategory] = useState("Any room category");
  const [availabilityMessage, setAvailabilityMessage] = useState("");

  function searchAvailability() {
    if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
      setAvailabilityMessage("Choose a valid check-in and check-out date.");
      return;
    }
    setAvailabilityMessage("Online room inventory is not yet published. Call the listed number to confirm availability.");
  }

  function chooseRoomCategory(category: string) {
    setRoomCategory(category);
    setAvailabilityMessage("");
  }

  const links = [
    ["About", "#about"], ["Rooms", "#rooms"], ["Amenities", "#amenities"], ["Gallery", "#gallery"], ["Contact", "#contact"],
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="site-header">
        <a className="brand-lockup" href="#home" aria-label="JK Residency home">
          <span className="brand-mark">JK</span>
          <span><strong>JK RESIDENCY</strong><small>Your Comfort, Our Priority</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <Button asChild className="header-book"><a href="#booking">Enquire now <ArrowUpRight /></a></Button>
        <Button variant="ghost" size="icon" className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </Button>
      </header>
      {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{links.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}<a className="mobile-book" href="#booking" onClick={() => setMenuOpen(false)}>Enquire now <ArrowRight /></a></nav>}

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
              <div className="room-image-wrap">
                <img src={room.image} alt={`Illustrative AI-generated room image for ${room.title}; not actual JK Residency photography`} loading="lazy" />
                <span className="image-disclaimer">Illustrative image</span>
                <span className="room-index">0{index + 1}</span>
              </div>
              <div className="room-card-body">
                <div className="room-title-row">
                  <div><p className="room-kicker">CONFIRMED CATEGORY</p><h3>{room.title}</h3></div>
                  <div className="room-rate"><span>NIGHTLY RATE</span><strong>On enquiry</strong></div>
                </div>
                <p className="room-description">{room.description}</p>
                <div className="room-specs">
                  <span><BedDouble aria-hidden="true" /><span>Bed setup<strong>Confirm details</strong></span></span>
                  <span><Users aria-hidden="true" /><span>Guest capacity<strong>Confirm details</strong></span></span>
                  <span><Sparkles aria-hidden="true" /><span>Room amenities<strong>Ask the hotel</strong></span></span>
                </div>
                <div className="room-services">
                  <span className="service-label">PROPERTY SERVICES LISTED</span>
                  <div className="service-tags">{listedHotelServices.map((service) => <span key={service}>{service}</span>)}</div>
                </div>
                <Button asChild className="gold-button room-book"><a href="#booking" onClick={() => chooseRoomCategory(room.title)}>Check dates <ArrowRight /></a></Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="amenities" className="amenities-band">
        <div className="section amenities-inner"><div className="section-heading amenity-heading"><div><p className="eyebrow">THOUGHTFUL SERVICE</p><h2>Here to help.</h2></div><p>Services listed for JK Residency in Chirala.</p></div><div className="amenity-list"><div><span><Sparkles /></span><p>Language assistance</p></div><div><span><Clock3 /></span><p>Wake-up calls</p></div><div><span><Users /></span><p>24-hour concierge / help desk</p></div></div></div>
      </section>

      <section id="gallery" className="section gallery-section">
        <div className="section-heading"><div><p className="eyebrow dark-eyebrow">A GLIMPSE OF THE PROPERTY</p><h2>JK Residency, Chirala</h2></div><p>Photographs from the local business listing.</p></div>
        <div className="gallery-grid"><figure className="gallery-large"><img src={exterior.src} alt="Exterior of JK Residency" loading="lazy" /><figcaption>JK Residency · Hyerpet</figcaption></figure><figure><img src={entrance.src} alt="Property entrance shown in the listing" loading="lazy" /><figcaption>Property entrance · Chirala</figcaption></figure></div>
      </section>

      <section className="rating-strip"><div className="rating-number">4.4<span>/5</span></div><div><strong>Rated by guests on Justdial</strong><p>7 ratings · See the <a href="https://www.justdial.com/Chirala/JK-Residency-Opp-Street-To-Hdfc-Bank-Hyerpet/99" target="_blank" rel="noreferrer">original listing <ArrowUpRight size={14} /></a></p></div><span className="rating-label">LISTING RATING</span></section>

      <section id="contact" className="contact-section">
        <div className="section contact-inner"><div><p className="eyebrow">PLAN A VISIT</p><h2>We’ll help you<br /><em>find your way.</em></h2><p>Contact details shown on the local business listing. Please confirm availability and policies directly with the property.</p></div><div className="contact-details"><div className="contact-row"><MapPin /><div><span>ADDRESS</span><strong>Paparajuthota, Vidya College Road,<br />Hyerpet, Chirala – 523155</strong><small>Opposite street to HDFC Bank</small></div></div><div className="contact-row"><Phone /><div><span>LISTING CONTACT</span><a href="tel:08050848510">08050848510</a></div></div><Button asChild variant="outline" className="directions-button"><a href="https://www.google.com/maps/search/?api=1&query=JK+Residency+Vidya+College+Road+Hyerpet+Chirala" target="_blank" rel="noreferrer">Get directions <ArrowUpRight /></a></Button></div></div>
      </section>

      <footer className="site-footer"><div className="footer-top"><a className="brand-lockup footer-brand" href="#home"><span className="brand-mark">JK</span><span><strong>JK RESIDENCY</strong><small>Your Comfort, Our Priority</small></span></a><p>Comfortable accommodation in Hyerpet, Chirala.</p><a className="footer-phone" href="tel:08050848510"><Phone size={15} /> 08050848510</a></div><div className="footer-bottom"><span>© 2026 JK Residency. All Rights Reserved.</span><span>Room details and hotel policies should be confirmed directly with the property.</span><a href="https://www.justdial.com/Chirala/JK-Residency-Opp-Street-To-Hdfc-Bank-Hyerpet/99" target="_blank" rel="noreferrer">Local listing <ArrowUpRight size={13} /></a></div></footer>
    </main>
  );
}