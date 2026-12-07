import { useSyncExternalStore } from "react";
import { hotelTodayIso } from "@/lib/booking/dates";

// Pages are prerendered, so "today" must come from the visitor's clock, not the build
// machine's. The server snapshot is empty and hydration then fills in the real date.
// It is the hotel's date (IST), so the browser and the booking API agree on what "past" means.
const noopSubscribe = () => () => {};
const serverSnapshot = () => "";

export function useToday() {
  return useSyncExternalStore(noopSubscribe, hotelTodayIso, serverSnapshot);
}
