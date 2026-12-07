import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingForm, BookingFormSkeleton } from "@/components/booking/BookingForm";

export const metadata: Metadata = {
  title: "Request a booking | JK Residency, Chirala",
  description: "Send a booking request to JK Residency, Hyerpet, Chirala. Choose your room, dates and guests; the hotel calls to confirm.",
  robots: { index: false },
};

export default function Page() {
  // The form reads its starting values from the query string, which needs a Suspense boundary.
  return (
    <Suspense fallback={<BookingFormSkeleton />}>
      <BookingForm />
    </Suspense>
  );
}
