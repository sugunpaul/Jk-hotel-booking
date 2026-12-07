import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingSuccess } from "@/components/booking/BookingSuccess";
import { BookingFormSkeleton } from "@/components/booking/BookingForm";

export const metadata: Metadata = {
  title: "Request received | JK Residency",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense fallback={<BookingFormSkeleton />}>
      <BookingSuccess />
    </Suspense>
  );
}
