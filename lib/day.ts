import { format, subDays } from "date-fns";

/**
 * Ascend's "day" runs 6 AM → next 6 AM local time.
 * Anything logged before 6 AM rolls into the previous calendar day.
 */
export function ascendDate(now: Date = new Date()): string {
  const cutoff = new Date(now);
  cutoff.setHours(6, 0, 0, 0);
  const date = now < cutoff ? subDays(now, 1) : now;
  return format(date, "yyyy-MM-dd");
}

export function nextRolloverAt(now: Date = new Date()): Date {
  const next = new Date(now);
  next.setHours(6, 0, 0, 0);
  if (now >= next) next.setDate(next.getDate() + 1);
  return next;
}
