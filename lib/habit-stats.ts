import { parseISO, format, subDays, startOfWeek, startOfMonth, isSameWeek, isSameMonth } from "date-fns";

export interface HabitStats {
  current: number;       // current streak count
  longest: number;       // longest streak ever (in last 365 days)
  rate: number;          // % completion over the last 365 days
}

/**
 * Compute strict streaks and 365-day completion rate for a habit.
 * Streak resets to 0 if a scheduled period is missed.
 */
export function computeHabitStats(
  completedDates: Set<string>,
  recurrence: string,
  todayStr: string
): HabitStats {
  const today = parseISO(todayStr);

  if (recurrence === "daily") {
    return dailyStats(completedDates, today);
  }
  if (recurrence === "weekly") {
    return weeklyStats(completedDates, today);
  }
  return monthlyStats(completedDates, today);
}

// --- Daily ---

function dailyStats(dates: Set<string>, today: Date): HabitStats {
  // Current streak: consecutive days ending today (or yesterday if today not done yet)
  let cursor = new Date(today);
  if (!dates.has(format(cursor, "yyyy-MM-dd"))) {
    cursor = subDays(cursor, 1);
  }
  let current = 0;
  while (dates.has(format(cursor, "yyyy-MM-dd"))) {
    current++;
    cursor = subDays(cursor, 1);
  }

  // Longest streak: scan all sorted dates, find the longest consecutive run
  const sorted = Array.from(dates).sort();
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const dStr of sorted) {
    const d = parseISO(dStr);
    if (prev && (d.getTime() - prev.getTime() === 86_400_000)) {
      run++;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    prev = d;
  }

  const rate = Math.min(100, Math.round((dates.size / 365) * 100));
  return { current, longest, rate };
}

// --- Weekly: at least one completed log per week ---

function weeklyStats(dates: Set<string>, today: Date): HabitStats {
  const weekKey = (d: Date) => format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
  const completedWeeks = new Set(Array.from(dates).map((s) => weekKey(parseISO(s))));

  // Current streak: consecutive weeks ending this week (or last week)
  let cursor = startOfWeek(today, { weekStartsOn: 1 });
  if (!completedWeeks.has(format(cursor, "yyyy-MM-dd"))) {
    cursor = subDays(cursor, 7);
  }
  let current = 0;
  while (completedWeeks.has(format(cursor, "yyyy-MM-dd"))) {
    current++;
    cursor = subDays(cursor, 7);
  }

  // Longest
  const sortedWeeks = Array.from(completedWeeks).sort();
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const wStr of sortedWeeks) {
    const w = parseISO(wStr);
    if (prev && isSameWeek(subDays(w, 7), prev, { weekStartsOn: 1 })) {
      run++;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    prev = w;
  }

  const rate = Math.min(100, Math.round((completedWeeks.size / 52) * 100));
  return { current, longest, rate };
}

// --- Monthly: at least one completed log per month ---

function monthlyStats(dates: Set<string>, today: Date): HabitStats {
  const monthKey = (d: Date) => format(startOfMonth(d), "yyyy-MM");
  const completedMonths = new Set(Array.from(dates).map((s) => monthKey(parseISO(s))));

  // Current streak
  const cursor = startOfMonth(today);
  let walk = new Date(cursor);
  if (!completedMonths.has(format(walk, "yyyy-MM"))) {
    walk = new Date(walk.getFullYear(), walk.getMonth() - 1, 1);
  }
  let current = 0;
  while (completedMonths.has(format(walk, "yyyy-MM"))) {
    current++;
    walk = new Date(walk.getFullYear(), walk.getMonth() - 1, 1);
  }

  // Longest
  const sortedMonths = Array.from(completedMonths).sort();
  let longest = 0;
  let run = 0;
  let prevDate: Date | null = null;
  for (const mStr of sortedMonths) {
    const d = parseISO(mStr + "-01");
    if (prevDate) {
      const expected = new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 1);
      if (isSameMonth(expected, d)) run++;
      else run = 1;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    prevDate = d;
  }

  const rate = Math.min(100, Math.round((completedMonths.size / 12) * 100));
  return { current, longest, rate };
}
