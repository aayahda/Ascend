import type { Entry, Habit } from "@/types";
import {
  format,
  subDays,
  parseISO,
  addDays,
  differenceInCalendarDays,
} from "date-fns";

export interface Summary {
  todayEntries: number;
  uniqueDays: number;
  bestStreak: {
    trackerName: string;
    count: number;
    label: string; // ready-to-render phrase, e.g. "12-day streak on pushups"
  } | null;
}

export function computeSummary(entries: Entry[], trackers: Habit[]): Summary {
  const today = format(new Date(), "yyyy-MM-dd");
  const positive = entries.filter((e) => e.value > 0);

  const todayEntries = positive.filter((e) => e.date === today).length;
  const uniqueDays = new Set(positive.map((e) => e.date)).size;

  let best: Summary["bestStreak"] = null;
  for (const tracker of trackers) {
    const own = entries.filter((e) => e.habit_id === tracker.id);

    let count: number;
    let label: string;

    if (tracker.polarity === "positive") {
      count = currentPositiveStreak(own);
      label = `${count}-day streak on ${tracker.name}`;
    } else {
      count = currentCleanStreak(own, tracker.created_at);
      label = `${count}-day streak without ${tracker.name}`;
    }

    if (count > 0 && (!best || count > best.count)) {
      best = { trackerName: tracker.name, count, label };
    }
  }

  return { todayEntries, uniqueDays, bestStreak: best };
}

/** Consecutive days ending today (or yesterday if today isn't logged yet) with value > 0. */
function currentPositiveStreak(trackerEntries: Entry[]): number {
  const dates = new Set(trackerEntries.filter((e) => e.value > 0).map((e) => e.date));
  const today = format(new Date(), "yyyy-MM-dd");

  let cursor = new Date();
  if (!dates.has(today)) cursor = subDays(cursor, 1);

  let streak = 0;
  while (dates.has(format(cursor, "yyyy-MM-dd"))) {
    streak++;
    cursor = subDays(cursor, 1);
  }
  return streak;
}

/** Days since the most recent "bad" entry (value > 0), capped at days since the tracker was created. */
function currentCleanStreak(trackerEntries: Entry[], createdAtIso: string): number {
  const today = new Date();
  const createdDate = parseISO(createdAtIso);

  const lastBad = [...trackerEntries.filter((e) => e.value > 0)].sort((a, b) =>
    b.date.localeCompare(a.date)
  )[0];

  const streakStart = lastBad ? addDays(parseISO(lastBad.date), 1) : createdDate;
  return Math.max(0, differenceInCalendarDays(today, streakStart));
}
