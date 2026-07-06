/**
 * Small date helpers shared across stores and utils (ISO `YYYY-MM-DD` day strings).
 */

/** Returns today's date as an ISO `YYYY-MM-DD` string (local time zone). */
export function todayDate(): string {
  return new Date().toISOString().split('T')[0] ?? '';
}

/** Formats an ISO date string as a short display label, e.g. "Jan 5". */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Returns the whole number of calendar days between two ISO dates (dateB - dateA), ignoring time of day. */
export function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA);
  const b = new Date(dateB);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.floor((b.getTime() - a.getTime()) / 86400000);
}

/** Returns a new Date offset from `base` by `days` (negative to go backward). */
export function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}
