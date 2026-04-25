export type HabitType = "binary" | "scale";
export type HabitPolarity = "positive" | "negative";

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  type: HabitType;
  scale_min: number | null;
  scale_max: number | null;
  scale_labels: Record<string, string> | null;
  polarity: HabitPolarity;
  color: string | null;
  created_at: string;
  archived_at: string | null;
}

export interface Entry {
  id: string;
  habit_id: string;
  user_id: string;
  date: string; // ISO date string YYYY-MM-DD
  value: number;
  note: string | null;
  created_at: string;
}

export interface HabitWithLatestEntry extends Habit {
  latest_entry?: Entry | null;
}
