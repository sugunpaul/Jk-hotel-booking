// Booking references look like JK-2026-0001: prefix, year of the request, then a
// per-year sequence. The sequence grows past 4 digits if a year ever needs it.

export const REFERENCE_PATTERN = /^JK-\d{4}-\d{4,}$/;

export function referencePrefix(year: number) {
  return `JK-${year}-`;
}

export function formatReference(year: number, sequence: number) {
  return `${referencePrefix(year)}${String(sequence).padStart(4, "0")}`;
}

/** Sequence number of a reference, or null if it doesn't belong to that year. */
export function referenceSequence(reference: string, year: number) {
  const prefix = referencePrefix(year);
  if (!reference.startsWith(prefix)) return null;
  const n = Number.parseInt(reference.slice(prefix.length), 10);
  return Number.isNaN(n) ? null : n;
}

/** Accepts what guests actually type: " jk 2026 0001", "jk-2026-1" → "JK-2026-0001". */
export function normalizeReference(input: string) {
  const match = input.trim().toUpperCase().match(/^JK[\s-]*(\d{4})[\s-]*(\d{1,})$/);
  if (!match) return input.trim().toUpperCase();
  return formatReference(Number(match[1]), Number(match[2]));
}
