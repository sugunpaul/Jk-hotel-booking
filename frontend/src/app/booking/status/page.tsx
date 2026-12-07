import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingStatusLookup } from "@/components/booking/BookingStatusLookup";
import { BookingFormSkeleton } from "@/components/booking/BookingForm";

export const metadata: Metadata = {
  title: "Check your booking request | JK Residency",
  description: "Check the status of your JK Residency booking request with your reference and mobile number.",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense fallback={<BookingFormSkeleton />}>
      <BookingStatusLookup />
    </Suspense>
  );
}
