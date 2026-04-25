import type { Entry, Habit } from "@/types";
import { format, subDays } from "date-fns";

export interface Summary {
  todayEntries: number;
  uniqueDays: number;
  bestStreak: { habitName: string; count: number } | null;
}

export function computeSummary(entries: Entry[], habits: Habit[]): Summary {
  const today = format(new Date(), "yyyy-MM-dd");
  const positive = entries.filter((e) => e.value > 0);

  const todayEntries = positive.filter((e) => e.date === today).length;
  const uniqueDays = new Set(positive.map((e) => e.date)).size;

  let bestStreak: Summary["bestStreak"] = null;
  for (const habit of habits) {
    const count = currentStreak(positive.filter((e) => e.habit_id === habit.id));
    if (count > 0 && (!bestStreak || count > bestStreak.count)) {
      bestStreak = { habitName: habit.name, count };
    }
  }

  return { todayEntries, uniqueDays, bestStreak };
}

function currentStreak(habitEntries: Entry[]): number {
  const dates = new Set(habitEntries.map((e) => e.date));
  const today = format(new Date(), "yyyy-MM-dd");

  let cursor = new Date();
  // Allow the streak to continue if today hasn't been logged yet
  if (!dates.has(today)) cursor = subDays(cursor, 1);

  let streak = 0;
  while (dates.has(format(cursor, "yyyy-MM-dd"))) {
    streak++;
    cursor = subDays(cursor, 1);
  }
  return streak;
}
