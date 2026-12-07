"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle, ArrowRight, Baby, BedDouble, CalendarCheck, CalendarX, Check, ChevronRight, DoorOpen, Loader2, Phone, Search, Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { BookingPolicies } from "@/components/booking/BookingPolicies";
import { Stepper } from "@/components/booking/Stepper";
import { useToday } from "@/hooks/use-today";
import { BOOKING_LIMITS, MAX_NIGHTS, NOTES_MAX_LENGTH } from "@/lib/booking/constants";
import { formatStayDate, guestSummary, isIsoDate, nightsBetween, plural } from "@/lib/booking/dates";
import { saveLastRequest } from "@/lib/booking/last-request";
import { createBookingRequestSchema, type BookingRequestInput } from "@/lib/booking/schema";
import { HOTEL_PHONE, isRoomSlug } from "@/lib/room-catalog";
import { getRoom, roomCategories } from "@/lib/rooms";

function intParam(value: string | null, { min, max }: { min: number; max: number }, fallback: number) {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
}

/** Reads ?room=&checkIn=&checkOut=&rooms=&adults=&children= (and the home page's ?guests=). */
function prefillFrom(search: URLSearchParams): BookingRequestInput {
  const room = search.get("room") ?? "";
  const roomSlug = isRoomSlug(room) ? room : roomCategories.find((r) => r.title === room)?.slug ?? "";
  const checkIn = search.get("checkIn");
  const checkOut = search.get("checkOut");
  return {
    roomSlug,
    checkIn: isIsoDate(checkIn) ? checkIn : "",
    checkOut: isIsoDate(checkOut) ? checkOut : "",
    roomsCount: intParam(search.get("rooms"), BOOKING_LIMITS.rooms, 1),
    adults: intParam(search.get("adults") ?? search.get("guests"), BOOKING_LIMITS.adults, 2),
    children: intParam(search.get("children"), BOOKING_LIMITS.children, 0),
    guestName: "",
    phone: "",
    email: "",
    notes: "",
    acknowledged: false,
    website: "",
  };
}

const FIELD_ORDER: FieldPath<BookingRequestInput>[] = [
  "roomSlug", "checkIn", "checkOut", "roomsCount", "adults", "children", "guestName", "phone", "email", "notes", "acknowledged",
];

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p className="field-error" id={id} role="alert"><AlertCircle aria-hidden="true" /> {message}</p>;
}

export function BookingForm() {
  const router = useRouter();
  const search = useSearchParams();
  const today = useToday();
  const [serverError, setServerError] = useState("");
  // Set once the request is saved, so the form stays locked while the router moves on.
  const [sent, setSent] = useState(false);

  const resolver = useMemo(() => zodResolver(createBookingRequestSchema(today)), [today]);
  const {
    control, register, handleSubmit, setError, setFocus, trigger,
    formState: { errors, isSubmitting },
  } = useForm<BookingRequestInput>({
    resolver,
    mode: "onTouched",
    defaultValues: prefillFrom(search),
  });

  const values = useWatch({ control });
  const room = values.roomSlug ? getRoom(values.roomSlug) : undefined;
  const nights = nightsBetween(values.checkIn ?? "", values.checkOut ?? "");
  const notesLength = values.notes?.length ?? 0;
  const busy = isSubmitting || sent;

  async function onSubmit(data: BookingRequestInput) {
    setServerError("");
    let response: Response;
    try {
      response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch {
      setServerError("We couldn’t reach the server. Check your connection and try again.");
      return;
    }

    const body = (await response.json().catch(() => ({}))) as { reference?: string; error?: string; fieldErrors?: Record<string, string> };
    if (!response.ok || !body.reference) {
      setServerError(body.error ?? "Something went wrong. Please try again, or call us to book.");
      const fieldErrors = body.fieldErrors ?? {};
      const first = FIELD_ORDER.find((field) => fieldErrors[field]);
      for (const field of FIELD_ORDER) {
        if (fieldErrors[field]) setError(field, { type: "server", message: fieldErrors[field] });
      }
      if (first) setFocus(first);
      return;
    }

    setSent(true);
    saveLastRequest({
      reference: body.reference,
      roomSlug: data.roomSlug,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      nights: nightsBetween(data.checkIn, data.checkOut),
      roomsCount: data.roomsCount,
      adults: data.adults,
      children: data.children,
      guestName: data.guestName.trim(),
    });
    router.push(`/booking/success?ref=${encodeURIComponent(body.reference)}`);
  }

  const submit = handleSubmit(
    onSubmit,
    (fieldErrors) => {
      const first = FIELD_ORDER.find((field) => fieldErrors[field]);
      if (first) setFocus(first);
    },
  );

  const describe = (field: string, extra?: string) => [extra, errors[field as keyof typeof errors] ? `${field}-error` : ""].filter(Boolean).join(" ") || undefined;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader ctaHref="/booking/status" ctaLabel="Check status" />

      <section className="booking-page-head">
        <div className="section">
          <nav className="room-breadcrumb booking-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><ChevronRight aria-hidden="true" />
            {room ? <><Link href={`/rooms/${room.slug}`}>{room.title}</Link><ChevronRight aria-hidden="true" /></> : null}
            <span aria-current="page">Booking request</span>
          </nav>
          <p className="eyebrow dark-eyebrow"><span /> BOOKING REQUEST</p>
          <h1>Request your stay</h1>
          <p className="booking-page-lede">Tell us your dates and who’s coming. There’s no payment online: our team will call you to confirm availability and the rate.</p>
          <ol className="booking-steps" aria-label="How it works">
            <li><span>1</span>Send your request</li>
            <li><span>2</span>We call to confirm</li>
            <li><span>3</span>Enjoy your stay</li>
          </ol>
        </div>
      </section>

      <form className="section booking-layout" onSubmit={submit} noValidate aria-describedby={serverError ? "form-error" : undefined}>
        <div className="booking-main">
          {/* Section 1 */}
          <fieldset className="form-card" disabled={busy}>
            <legend className="form-card-title"><span className="form-step">01</span><span><small>STAY DETAILS</small>Where and when</span></legend>

            <div className="form-field">
              <label htmlFor="roomSlug">Room category</label>
              <div className="select-wrap">
                <BedDouble aria-hidden="true" />
                <select id="roomSlug" {...register("roomSlug")} aria-invalid={!!errors.roomSlug} aria-describedby={describe("roomSlug")}>
                  <option value="">Choose a room category</option>
                  {roomCategories.map((r) => <option key={r.slug} value={r.slug}>{r.title}</option>)}
                </select>
              </div>
              <FieldError id="roomSlug-error" message={errors.roomSlug?.message} />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="checkIn"><CalendarCheck aria-hidden="true" /> Check-in</label>
                <input
                  id="checkIn" type="date" min={today || undefined}
                  {...register("checkIn", { onChange: () => { if (values.checkOut) void trigger("checkOut"); } })}
                  aria-invalid={!!errors.checkIn} aria-describedby={describe("checkIn")}
                />
                <FieldError id="checkIn-error" message={errors.checkIn?.message} />
              </div>
              <div className="form-field">
                <label htmlFor="checkOut"><CalendarX aria-hidden="true" /> Check-out</label>
                <input
                  id="checkOut" type="date" min={values.checkIn || today || undefined}
                  {...register("checkOut")}
                  aria-invalid={!!errors.checkOut} aria-describedby={describe("checkOut", "checkOut-hint")}
                />
                <small className="field-hint" id="checkOut-hint">Up to {MAX_NIGHTS} nights.</small>
                <FieldError id="checkOut-error" message={errors.checkOut?.message} />
              </div>
            </div>

            <div className="form-field">
              <span className="form-label">Rooms &amp; guests</span>
              <div className="stepper-list">
                <Controller control={control} name="roomsCount" render={({ field }) => (
                  <Stepper id="roomsCount" label="Rooms" hint="1 to 5 rooms" icon={<DoorOpen />} value={field.value} {...BOOKING_LIMITS.rooms}
                    onChange={(v) => { field.onChange(v); void trigger(["roomsCount", "adults"]); }} onBlur={field.onBlur}
                    invalid={!!errors.roomsCount} describedBy={describe("roomsCount")} />
                )} />
                <Controller control={control} name="adults" render={({ field }) => (
                  <Stepper id="adults" label="Adults" hint="Ages 18+" icon={<Users />} value={field.value} {...BOOKING_LIMITS.adults}
                    onChange={(v) => { field.onChange(v); void trigger("adults"); }} onBlur={field.onBlur}
                    invalid={!!errors.adults} describedBy={describe("adults")} />
                )} />
                <Controller control={control} name="children" render={({ field }) => (
                  <Stepper id="children" label="Children" hint="Ages 0–17" icon={<Baby />} value={field.value} {...BOOKING_LIMITS.children}
                    onChange={field.onChange} onBlur={field.onBlur}
                    invalid={!!errors.children} describedBy={describe("children")} />
                )} />
              </div>
              <FieldError id="roomsCount-error" message={errors.roomsCount?.message} />
              <FieldError id="adults-error" message={errors.adults?.message} />
              <FieldError id="children-error" message={errors.children?.message} />
            </div>
          </fieldset>

          {/* Section 2 */}
          <fieldset className="form-card" disabled={busy}>
            <legend className="form-card-title"><span className="form-step">02</span><span><small>GUEST DETAILS</small>Who should we call?</span></legend>

            <div className="form-field">
              <label htmlFor="guestName">Full name <em>Required</em></label>
              <input id="guestName" type="text" autoComplete="name" {...register("guestName")} aria-invalid={!!errors.guestName} aria-describedby={describe("guestName")} />
              <FieldError id="guestName-error" message={errors.guestName?.message} />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="phone">Mobile number <em>Required</em></label>
                <div className="phone-wrap">
                  <span aria-hidden="true">+91</span>
                  <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210" {...register("phone")}
                    aria-invalid={!!errors.phone} aria-describedby={describe("phone", "phone-hint")} />
                </div>
                <small className="field-hint" id="phone-hint">We’ll call this number to confirm.</small>
                <FieldError id="phone-error" message={errors.phone?.message} />
              </div>
              <div className="form-field">
                <label htmlFor="email">Email <em>Optional</em></label>
                <input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} aria-invalid={!!errors.email} aria-describedby={describe("email")} />
                <FieldError id="email-error" message={errors.email?.message} />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="notes">Special requests <em>Optional</em></label>
              <textarea id="notes" rows={4} maxLength={NOTES_MAX_LENGTH} placeholder="Arrival time, extra bed, ground floor…" {...register("notes")}
                aria-invalid={!!errors.notes} aria-describedby={describe("notes", "notes-count")} />
              <small className="field-hint field-count" id="notes-count" aria-live="polite">{notesLength}/{NOTES_MAX_LENGTH}</small>
              <FieldError id="notes-error" message={errors.notes?.message} />
            </div>

            {/* Honeypot: off-screen and skipped by keyboard and screen readers. */}
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
            </div>
          </fieldset>

          <BookingPolicies />

          <div className="submit-card">
            <label className={`ack-field${errors.acknowledged ? " is-invalid" : ""}`}>
              <input type="checkbox" {...register("acknowledged")} disabled={busy} aria-invalid={!!errors.acknowledged} aria-describedby={describe("acknowledged")} />
              <span className="ack-box" aria-hidden="true"><Check /></span>
              <span>I understand this is a request and not a confirmed booking.</span>
            </label>
            <FieldError id="acknowledged-error" message={errors.acknowledged?.message} />

            {serverError && <div className="form-alert" id="form-error" role="alert"><AlertCircle aria-hidden="true" /><p>{serverError}</p></div>}

            <Button type="submit" className="gold-button booking-submit" disabled={busy} aria-busy={busy}>
              {busy ? <><Loader2 className="animate-spin" aria-hidden="true" /> Sending request…</> : <>Request booking <ArrowRight aria-hidden="true" /></>}
            </Button>
            <p className="submit-note">Prefer to talk? <a href={`tel:${HOTEL_PHONE}`}><Phone aria-hidden="true" /> {HOTEL_PHONE}</a> · <Link href="/booking/status"><Search aria-hidden="true" /> Check a request</Link></p>
          </div>
        </div>

        <aside className="booking-side" aria-label="Your request summary">
          <div className="summary-card">
            <div className="summary-media">
              {room ? <img src={room.image} alt="" /> : <div className="summary-placeholder"><BedDouble aria-hidden="true" /></div>}
              {room && <span className="image-disclaimer">Illustrative image</span>}
            </div>
            <div className="summary-body">
              <span className="service-label">YOUR REQUEST</span>
              <h2>{room?.title ?? "No room chosen yet"}</h2>
              <dl className="booking-summary">
                <div><dt>Check-in</dt><dd>{formatStayDate(values.checkIn ?? "")}</dd></div>
                <div><dt>Check-out</dt><dd>{formatStayDate(values.checkOut ?? "")}</dd></div>
                <div><dt>Nights</dt><dd>{nights ? plural(nights, "night") : "—"}</dd></div>
                <div><dt>Rooms</dt><dd>{plural(values.roomsCount ?? 1, "room")}</dd></div>
                <div><dt>Guests</dt><dd>{guestSummary(values.adults ?? 1, values.children ?? 0)}</dd></div>
              </dl>
              <div className="summary-rate">
                <span>RATE</span>
                <p><strong>On enquiry</strong> — the hotel will confirm.</p>
              </div>
            </div>
          </div>
        </aside>
      </form>

      <SiteFooter />
    </main>
  );
}

export function BookingFormSkeleton() {
  return (
    <main className="min-h-screen bg-background" aria-busy="true">
      <div className="section booking-skeleton" role="status">
        <span className="sr-only">Loading the booking form…</span>
        <div className="sk sk-title" /><div className="sk sk-line" />
        <div className="booking-layout sk-layout"><div className="sk sk-card" /><div className="sk sk-side" /></div>
      </div>
    </main>
  );
}
