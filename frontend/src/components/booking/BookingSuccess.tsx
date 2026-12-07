"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Copy, MessageCircle, Phone, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { formatStayDate, guestSummary, plural } from "@/lib/booking/dates";
import { parseStoredRequest, readLastRequestRaw } from "@/lib/booking/last-request";
import { bookingWhatsAppMessage, whatsappHref } from "@/lib/booking/links";
import { REFERENCE_PATTERN } from "@/lib/booking/reference";
import { HOTEL_PHONE, roomTitle } from "@/lib/room-catalog";

const noopSubscribe = () => () => {};

export function BookingSuccess() {
  const search = useSearchParams();
  const rawRef = (search.get("ref") ?? "").trim().toUpperCase();
  const reference = REFERENCE_PATTERN.test(rawRef) ? rawRef : "";
  const [copied, setCopied] = useState(false);

  // sessionStorage only exists in the browser: null on the server, the stored JSON after hydration.
  const raw = useSyncExternalStore(noopSubscribe, () => (reference ? readLastRequestRaw(reference) : null), () => null);
  const summary = useMemo(() => parseStoredRequest(raw), [raw]);

  if (!reference) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <SiteHeader ctaHref="/booking" ctaLabel="Request a booking" />
        <section className="section result-page">
          <div className="empty-state">
            <span className="empty-state-icon" aria-hidden="true"><Search /></span>
            <h1>No booking reference here</h1>
            <p>This page shows a request just after it’s sent. To look up an earlier request, use your reference and mobile number.</p>
            <div className="result-actions">
              <Button asChild className="gold-button"><Link href="/booking/status">Check a request</Link></Button>
              <Link className="text-link" href="/booking">Make a new request</Link>
            </div>
          </div>
        </section>
        <SiteFooter />
      </main>
    );
  }

  const message = summary
    ? bookingWhatsAppMessage(summary)
    : `Hello JK Residency, I sent a booking request. Reference: ${reference}. Please confirm availability and the rate.`;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the reference is still on screen to copy by hand.
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader ctaHref="/booking/status" ctaLabel="Check status" />

      <section className="section result-page">
        <div className="success-card">
          <span className="success-badge" aria-hidden="true"><Check /></span>
          <p className="eyebrow dark-eyebrow success-eyebrow"><span /> BOOKING REQUEST SENT <span /></p>
          <h1>Request received</h1>
          <p className="success-lede">
            {summary?.guestName ? `Thank you, ${summary.guestName.split(" ")[0]}. ` : "Thank you. "}
            Our team will call you shortly to confirm availability and rate.
          </p>

          <div className="reference-box">
            <span>YOUR REFERENCE</span>
            <strong>{reference}</strong>
            <button type="button" onClick={copyReference} className="copy-button" aria-live="polite">
              {copied ? <><Check aria-hidden="true" /> Copied</> : <><Copy aria-hidden="true" /> Copy</>}
            </button>
          </div>
          <p className="reference-note">Keep this reference. With your mobile number, it lets you check your request’s status.</p>

          {summary ? (
            <dl className="booking-summary success-summary">
              <div><dt>Room</dt><dd>{roomTitle(summary.roomSlug)}</dd></div>
              <div><dt>Check-in</dt><dd>{formatStayDate(summary.checkIn)}</dd></div>
              <div><dt>Check-out</dt><dd>{formatStayDate(summary.checkOut)}</dd></div>
              <div><dt>Nights</dt><dd>{plural(summary.nights, "night")}</dd></div>
              <div><dt>Rooms</dt><dd>{plural(summary.roomsCount, "room")}</dd></div>
              <div><dt>Guests</dt><dd>{guestSummary(summary.adults, summary.children)}</dd></div>
              <div><dt>Rate</dt><dd>On enquiry — confirmed by the hotel</dd></div>
            </dl>
          ) : (
            <p className="summary-missing">The stay summary is only shown in the browser that sent the request. <Link href={`/booking/status?ref=${encodeURIComponent(reference)}`}>Check its status</Link> with your mobile number.</p>
          )}

          <div className="success-actions">
            <Button asChild className="gold-button"><a href={`tel:${HOTEL_PHONE}`}><Phone aria-hidden="true" /> Call us {HOTEL_PHONE}</a></Button>
            <Button asChild variant="outline" className="whatsapp-button"><a href={whatsappHref(message)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" /> Chat on WhatsApp</a></Button>
          </div>
          <div className="success-links">
            <Link className="text-link" href="/"><ArrowLeft aria-hidden="true" /> Back to home</Link>
            <Link className="text-link" href={`/booking/status?ref=${encodeURIComponent(reference)}`}>Check status <Search aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
