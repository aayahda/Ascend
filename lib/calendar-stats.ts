import { format, parseISO, subDays } from "date-fns";

export type DayState = "full" | "partial" | "miss" | "empty";

export interface PriorityRow {
  user_id: string;
  date: string;
  slot: number;
  completed: boolean;
}

export interface HabitLogRow {
  user_id: string;
  date: string;
  completed: boolean;
}

/**
 * Determine a day's state from priorities (Top 3) and habit logs for that day.
 * Currently uses Top 3 only — habit logs are looked at as a secondary signal.
 */
export function dayState(
  date: string,
  priorities: PriorityRow[],
  habitLogs: HabitLogRow[]
): DayState {
  const dayP = priorities.filter((p) => p.date === date);
  const dayH = habitLogs.filter((l) => l.date === date && l.completed);

  if (dayP.length === 0 && dayH.length === 0) return "empty";

  if (dayP.length === 0) {
    // No Top 3 set; use habits as a soft signal — at least one done = partial
    return dayH.length > 0 ? "partial" : "empty";
  }

  const done = dayP.filter((p) => p.completed).length;
  if (done === dayP.length) return "full";
  if (done === 0) return dayH.length > 0 ? "partial" : "miss";
  return "partial";
}

/**
 * Shared streak: count consecutive days ending today (or yesterday)
 * where BOTH partners had all their Top 3 priorities done.
 */
export function computeSharedStreak(
  myUserId: string,
  partnerUserId: string,
  priorities: PriorityRow[],
  todayStr: string
): number {
  const today = parseISO(todayStr);

  // Quick lookup: date → bool (all Top 3 done for that user that day)
  function allDone(userId: string, dStr: string): boolean {
    const dayP = priorities.filter((p) => p.user_id === userId && p.date === dStr);
    if (dayP.length === 0) return false;
    return dayP.every((p) => p.completed);
  }

  // If today not yet "all done" for either side, start counting from yesterday
  let cursor = today;
  if (!allDone(myUserId, todayStr) || !allDone(partnerUserId, todayStr)) {
    cursor = subDays(cursor, 1);
  }

  let streak = 0;
  while (true) {
    const dStr = format(cursor, "yyyy-MM-dd");
    if (allDone(myUserId, dStr) && allDone(partnerUserId, dStr)) {
      streak++;
      cursor = subDays(cursor, 1);
    } else {
      break;
    }
    // Safety cap
    if (streak > 730) break;
  }
  return streak;
}

/**
 * Roll-up of full / partial / miss days for a given month.
 */
export function monthSummary(
  daysInMonth: Date[],
  priorities: PriorityRow[],
  habitLogs: HabitLogRow[],
  todayStr: string
) {
  const today = parseISO(todayStr);
  let full = 0;
  let partial = 0;
  let miss = 0;

  for (const d of daysInMonth) {
    if (d > today) continue; // ignore future dates
    const state = dayState(format(d, "yyyy-MM-dd"), priorities, habitLogs);
    if (state === "full") full++;
    else if (state === "partial") partial++;
    else if (state === "miss") miss++;
  }

  const total = full + partial + miss;
  const completion =
    total > 0 ? Math.round(((full + partial * 0.5) / total) * 100) : 0;

  return { full, partial, miss, completion };
}
