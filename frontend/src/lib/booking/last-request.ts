import type { StaySummary } from "./links";

// The success page shows the stay summary from this browser's session only. Fetching it by
// reference from the server would let anyone who guesses a reference read someone else's stay.

export type StoredRequest = StaySummary & { guestName: string };

const key = (reference: string) => `jk-booking:${reference}`;

export function saveLastRequest(summary: StoredRequest) {
  try {
    sessionStorage.setItem(key(summary.reference), JSON.stringify(summary));
  } catch {
    // Private mode or storage full: the success page falls back to the reference alone.
  }
}

/** Raw JSON string (stable for useSyncExternalStore), or null. */
export function readLastRequestRaw(reference: string) {
  try {
    return sessionStorage.getItem(key(reference));
  } catch {
    return null;
  }
}

export function parseStoredRequest(raw: string | null): StoredRequest | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as StoredRequest;
    return typeof value?.reference === "string" ? value : null;
  } catch {
    return null;
  }
}
