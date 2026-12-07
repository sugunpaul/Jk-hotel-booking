"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Baby, BedDouble, CalendarCheck, CalendarDays, CalendarX, Check, ChevronRight,
  Clock3, DoorOpen, Info, MapPin, Phone, Sparkles, Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Stepper } from "@/components/booking/Stepper";
import { useToday } from "@/hooks/use-today";
import { BOOKING_LIMITS as LIMITS, MAX_NIGHTS } from "@/lib/booking/constants";
import { formatStayDate as formatDate, guestSummary as describeGuests, isIsoDate, nightsBetween, plural } from "@/lib/booking/dates";
import { bookingHref } from "@/lib/booking/links";
import { HOTEL_PHONE, getRoom, listedHotelServices, roomCategories, roomHref } from "@/lib/rooms";

function clampInt(value: string | null, min: number, max: number, fallback: number) {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
}

export function RoomDetailsPage({ slug }: { slug: string }) {
  const room = getRoom(slug)!;
  const roomNumber = roomCategories.findIndex((r) => r.slug === slug) + 1;
  const otherRooms = roomCategories.filter((r) => r.slug !== slug);
  const router = useRouter();
  const search = useSearchParams();
  const today = useToday();

  // Starting values come from the home page's "Find your dates" form, when the guest used it.
  const [checkIn, setCheckIn] = useState(() => { const v = search.get("checkIn"); return isIsoDate(v) ? v : ""; });
  const [checkOut, setCheckOut] = useState(() => { const v = search.get("checkOut"); return isIsoDate(v) ? v : ""; });
  const [rooms, setRooms] = useState(() => clampInt(search.get("rooms"), LIMITS.rooms.min, LIMITS.rooms.max, 1));
  const [adults, setAdults] = useState(() => clampInt(search.get("adults"), LIMITS.adults.min, LIMITS.adults.max, 2));
  const [children, setChildren] = useState(() => clampInt(search.get("children"), LIMITS.children.min, LIMITS.children.max, 0));
  const [error, setError] = useState("");

  const nights = nightsBetween(checkIn, checkOut);

  function edit<T>(setter: (v: T) => void) {
    return (value: T) => {
      setter(value);
      setError("");
    };
  }

  function onCheckInChange(value: string) {
    edit(setCheckIn)(value);
    // Keep the stay valid: clear check-out if it no longer falls after check-in.
    if (checkOut && value && checkOut <= value) setCheckOut("");
  }

  // Quick checks here; the booking page and the API run the full rules again.
  function validate() {
    if (!checkIn) return "Choose a check-in date.";
    if (today && checkIn < today) return "Check-in can’t be in the past.";
    if (!checkOut) return "Choose a check-out date.";
    if (nights < 1) return "Check-out must be at least one night after check-in.";
    if (nights > MAX_NIGHTS) return `Stays can be at most ${MAX_NIGHTS} nights. Call us for longer stays.`;
    if (adults < rooms) return "Each room needs at least one adult. Add adults or choose fewer rooms.";
    return "";
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problem = validate();
    setError(problem);
    if (!problem) router.push(bookingHref({ room: room.slug, checkIn, checkOut, rooms, adults, children }));
  }

  const guestSummary = describeGuests(adults, children);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader ctaHref="#book" ctaLabel="Book this room" />

      <section className="room-hero">
        <img className="room-hero-photo" src={room.image} alt={`Illustrative AI-generated room image for ${room.title}; not actual JK Residency photography`} fetchPriority="high" />
        <div className="room-hero-shade" />
        <div className="room-hero-inner">
          <nav className="room-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><ChevronRight aria-hidden="true" />
            <Link href="/#rooms">Rooms &amp; Suites</Link><ChevronRight aria-hidden="true" />
            <span aria-current="page">{room.title}</span>
          </nav>
          <p className="eyebrow"><span /> CONFIRMED CATEGORY · 0{roomNumber}</p>
          <h1>{room.title}</h1>
          <div className="room-hero-facts">
            <span><MapPin aria-hidden="true" /> Hyerpet, Chirala</span>
            <span><Clock3 aria-hidden="true" /> 24-hour help desk</span>
            <span><Sparkles aria-hidden="true" /> Rate on enquiry</span>
          </div>
        </div>
        <span className="hero-disclaimer room-hero-disclaimer">AI-GENERATED ROOM IMAGE <span>·</span> ARTIST’S IMPRESSION</span>
      </section>

      <div className="section room-page">
        <div className="room-page-main">
          <Link className="text-link room-back" href="/#rooms"><ArrowLeft aria-hidden="true" /> All rooms &amp; suites</Link>

          <section className="room-block">
            <p className="eyebrow dark-eyebrow"><span /> OVERVIEW</p>
            <h2>About this room</h2>
            <p className="room-lead">{room.description}</p>
            <p className="room-body-copy">JK Residency is on Vidya College Road in Hyerpet, Chirala, opposite the street to HDFC Bank. Send a booking request with your dates and party size, and the hotel team will confirm the room layout, inclusions and the rate for your stay.</p>
          </section>

          <section className="room-block">
            <p className="eyebrow dark-eyebrow"><span /> ROOM DETAILS</p>
            <h2>What to confirm</h2>
            <div className="room-detail-tiles">
              <div><BedDouble aria-hidden="true" /><span>Bed setup</span><strong>Confirm with the hotel</strong></div>
              <div><Users aria-hidden="true" /><span>Guest capacity</span><strong>Confirm with the hotel</strong></div>
              <div><Sparkles aria-hidden="true" /><span>In-room amenities</span><strong>Ask the hotel</strong></div>
              <div><CalendarDays aria-hidden="true" /><span>Nightly rate</span><strong>On enquiry</strong></div>
            </div>
          </section>

          <section className="room-block">
            <p className="eyebrow dark-eyebrow"><span /> AT THE PROPERTY</p>
            <h2>Services listed</h2>
            <ul className="room-service-list">
              {listedHotelServices.map((service) => <li key={service}><span><Check aria-hidden="true" /></span>{service}</li>)}
            </ul>
          </section>

          <section className="room-block">
            <p className="eyebrow dark-eyebrow"><span /> GOOD TO KNOW</p>
            <h2>Before you book</h2>
            <ul className="room-notes">
              <li><Info aria-hidden="true" /><span>Online inventory isn’t published yet: a request is confirmed by the hotel team, not instantly.</span></li>
              <li><Clock3 aria-hidden="true" /><span>Check-in and check-out times, ID requirements and child policies should be confirmed with the property.</span></li>
              <li><Phone aria-hidden="true" /><span>For same-day stays, calling <a href={`tel:${HOTEL_PHONE}`}>{HOTEL_PHONE}</a> is the quickest way to confirm.</span></li>
            </ul>
          </section>
        </div>

        <aside className="room-page-aside">
          <form id="book" className="booking-card" onSubmit={onSubmit} noValidate>
            <div className="booking-card-head">
              <div>
                <span className="service-label">BOOK THIS ROOM</span>
                <h2>{room.title}</h2>
              </div>
              <div className="room-rate"><span>NIGHTLY RATE</span><strong>On enquiry</strong></div>
            </div>

            <div className="date-pair">
              <label className="date-field">
                <span><CalendarCheck aria-hidden="true" /> Check in</span>
                <input type="date" required min={today || undefined} value={checkIn} onChange={(e) => onCheckInChange(e.target.value)} />
                <small>{checkIn ? formatDate(checkIn) : "Add date"}</small>
              </label>
              <label className="date-field">
                <span><CalendarX aria-hidden="true" /> Check out</span>
                <input type="date" required min={checkIn || today || undefined} value={checkOut} onChange={(e) => edit(setCheckOut)(e.target.value)} />
                <small>{checkOut ? formatDate(checkOut) : "Add date"}</small>
              </label>
            </div>

            <div className="stepper-list">
              <Stepper id="rooms" label="Rooms" hint="1 to 5 rooms" icon={<DoorOpen />} value={rooms} {...LIMITS.rooms} onChange={edit(setRooms)} />
              <Stepper id="adults" label="Adults" hint="Ages 18+" icon={<Users />} value={adults} {...LIMITS.adults} onChange={edit(setAdults)} />
              <Stepper id="children" label="Children" hint="Ages 0–17" icon={<Baby />} value={children} {...LIMITS.children} onChange={edit(setChildren)} />
            </div>

            <dl className="booking-summary">
              <div><dt>Stay</dt><dd>{nights ? plural(nights, "night") : "—"}</dd></div>
              <div><dt>Rooms</dt><dd>{plural(rooms, "room")}</dd></div>
              <div><dt>Guests</dt><dd>{guestSummary}</dd></div>
            </dl>

            {error && <p className="booking-error" role="alert">{error}</p>}

            <Button type="submit" className="gold-button booking-submit">Request booking <ArrowRight /></Button>
            <p className="booking-card-note"><Check aria-hidden="true" /> No payment now. Add your contact details on the next step.</p>
            <a className="booking-call" href={`tel:${HOTEL_PHONE}`}><Phone aria-hidden="true" /> Or call {HOTEL_PHONE}</a>
          </form>
        </aside>
      </div>

      <section className="section other-rooms">
        <div className="section-heading"><div><p className="eyebrow dark-eyebrow">KEEP EXPLORING</p><h2>Other rooms</h2></div></div>
        <div className="other-room-grid">
          {otherRooms.map((other) => (
            <Link key={other.slug} className="other-room" href={roomHref(other.slug)}>
              <span className="other-room-image"><img src={other.image} alt="" loading="lazy" /></span>
              <span className="other-room-text"><strong>{other.title}</strong><span>View room <ArrowUpRight aria-hidden="true" /></span></span>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
