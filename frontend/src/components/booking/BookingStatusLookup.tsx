"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, ChevronRight, Loader2, Phone, SearchX, ShieldCheck, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import type { BookingStatus, StatusTone } from "@/lib/booking/constants";
import { formatStayDate, guestSummary, plural } from "@/lib/booking/dates";
import { statusLookupSchema, type StatusLookupInput } from "@/lib/booking/schema";
import { HOTEL_PHONE, roomTitle } from "@/lib/room-catalog";

type StatusResult = {
  reference: string;
  status: BookingStatus;
  label: string;
  description: string;
  tone: StatusTone;
  roomSlug: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  adults: number;
  children: number;
};

type LookupState =
  | { kind: "idle" }
  | { kind: "found"; result: StatusResult }
  | { kind: "not-found"; message: string }
  | { kind: "error"; message: string };

export function BookingStatusLookup() {
  const search = useSearchParams();
  const [state, setState] = useState<LookupState>({ kind: "idle" });

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<StatusLookupInput>({
    resolver: zodResolver(statusLookupSchema),
    mode: "onTouched",
    defaultValues: { reference: search.get("ref") ?? "", phone: "" },
  });

  async function onSubmit(data: StatusLookupInput) {
    setState({ kind: "idle" });
    try {
      const response = await fetch("/api/bookings/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await response.json().catch(() => ({}))) as Partial<StatusResult> & { error?: string; fieldErrors?: Record<string, string> };
      if (response.ok) {
        setState({ kind: "found", result: body as StatusResult });
      } else if (response.status === 404) {
        setState({ kind: "not-found", message: body.error ?? "No matching request found." });
      } else {
        if (body.fieldErrors?.reference) setError("reference", { type: "server", message: body.fieldErrors.reference });
        if (body.fieldErrors?.phone) setError("phone", { type: "server", message: body.fieldErrors.phone });
        setState({ kind: "error", message: body.error ?? "Something went wrong. Please try again." });
      }
    } catch {
      setState({ kind: "error", message: "We couldn’t reach the server. Check your connection and try again." });
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader ctaHref="/booking" ctaLabel="Request a booking" />

      <section className="booking-page-head">
        <div className="section">
          <nav className="room-breadcrumb booking-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><ChevronRight aria-hidden="true" /><span aria-current="page">Check a request</span>
          </nav>
          <p className="eyebrow dark-eyebrow"><span /> BOOKING STATUS</p>
          <h1>Check your request</h1>
          <p className="booking-page-lede">Enter the reference from your confirmation screen and the mobile number you booked with.</p>
        </div>
      </section>

      <div className="section status-layout">
        <form className="form-card status-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-field">
            <label htmlFor="reference">Booking reference</label>
            <div className="phone-wrap">
              <span aria-hidden="true"><Ticket /></span>
              <input id="reference" type="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="JK-2026-0001"
                {...register("reference")} aria-invalid={!!errors.reference} aria-describedby={errors.reference ? "reference-error" : undefined} />
            </div>
            {errors.reference && <p className="field-error" id="reference-error" role="alert"><AlertCircle aria-hidden="true" /> {errors.reference.message}</p>}
          </div>
          <div className="form-field">
            <label htmlFor="phone">Mobile number</label>
            <div className="phone-wrap">
              <span aria-hidden="true">+91</span>
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210"
                {...register("phone")} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />
            </div>
            {errors.phone && <p className="field-error" id="phone-error" role="alert"><AlertCircle aria-hidden="true" /> {errors.phone.message}</p>}
          </div>
          <Button type="submit" className="gold-button booking-submit" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? <><Loader2 className="animate-spin" aria-hidden="true" /> Checking…</> : <>Check status <ArrowRight aria-hidden="true" /></>}
          </Button>
          <p className="privacy-note"><ShieldCheck aria-hidden="true" /> We only show a request when both details match.</p>
        </form>

        <div className="status-result" aria-live="polite">
          {isSubmitting && (
            <div className="status-card status-loading" role="status"><Loader2 className="animate-spin" aria-hidden="true" /> Looking up your request…</div>
          )}

          {!isSubmitting && state.kind === "idle" && (
            <div className="empty-state compact">
              <span className="empty-state-icon" aria-hidden="true"><Ticket /></span>
              <h2>Your status will appear here</h2>
              <p>No reference? <Link href="/booking">Send a booking request</Link> or call <a href={`tel:${HOTEL_PHONE}`}>{HOTEL_PHONE}</a>.</p>
            </div>
          )}

          {!isSubmitting && state.kind === "not-found" && (
            <div className="empty-state compact" role="alert">
              <span className="empty-state-icon" aria-hidden="true"><SearchX /></span>
              <h2>Request not found</h2>
              <p>{state.message}</p>
              <p>Still stuck? Call <a href={`tel:${HOTEL_PHONE}`}>{HOTEL_PHONE}</a>.</p>
            </div>
          )}

          {!isSubmitting && state.kind === "error" && (
            <div className="form-alert" role="alert"><AlertCircle aria-hidden="true" /><p>{state.message}</p></div>
          )}

          {!isSubmitting && state.kind === "found" && (
            <div className="status-card">
              <div className="status-card-head">
                <div><span className="service-label">REFERENCE</span><strong>{state.result.reference}</strong></div>
                <span className={`status-pill tone-${state.result.tone}`}>{state.result.label}</span>
              </div>
              <p className="status-description">{state.result.description}</p>
              <dl className="booking-summary">
                <div><dt>Room</dt><dd>{roomTitle(state.result.roomSlug)}</dd></div>
                <div><dt>Check-in</dt><dd>{formatStayDate(state.result.checkIn)}</dd></div>
                <div><dt>Check-out</dt><dd>{formatStayDate(state.result.checkOut)}</dd></div>
                <div><dt>Nights</dt><dd>{plural(state.result.nights, "night")}</dd></div>
                <div><dt>Rooms &amp; guests</dt><dd>{plural(state.result.roomsCount, "room")} · {guestSummary(state.result.adults, state.result.children)}</dd></div>
              </dl>
              <a className="text-link" href={`tel:${HOTEL_PHONE}`}><Phone aria-hidden="true" /> Questions? Call {HOTEL_PHONE}</a>
            </div>
          )}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
