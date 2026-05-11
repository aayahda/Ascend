"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ascendDate } from "@/lib/day";

async function requireUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

/**
 * Toggle a habit's completion for a given date.
 * Defaults to today's Ascend date.
 */
export async function toggleHabit(habitId: string, date?: string) {
  const { supabase, userId } = await requireUser();
  const day = date ?? ascendDate();
  const today = ascendDate();
  const isBackfill = day !== today;

  const { data: existing } = await supabase
    .from("habit_logs")
    .select("id, completed")
    .eq("habit_id", habitId)
    .eq("date", day)
    .maybeSingle();

  if (existing) {
    if (existing.completed) {
      // Untoggle = delete the log
      await supabase.from("habit_logs").delete().eq("id", existing.id);
    } else {
      await supabase
        .from("habit_logs")
        .update({ completed: true, backfilled: isBackfill })
        .eq("id", existing.id);
    }
  } else {
    await supabase.from("habit_logs").insert({
      habit_id: habitId,
      user_id: userId,
      date: day,
      completed: true,
      backfilled: isBackfill,
    });
  }

  revalidatePath("/app");
  revalidatePath(`/app/habits/${habitId}`);
}

/**
 * Set the value of a tracker for a given date.
 */
export async function setTrackerValue(trackerId: string, value: number, date?: string) {
  const { supabase, userId } = await requireUser();
  const day = date ?? ascendDate();
  const v = Math.max(0, Math.min(5, Math.round(value)));

  await supabase.from("tracker_logs").upsert(
    { tracker_id: trackerId, user_id: userId, date: day, value: v },
    { onConflict: "tracker_id,date" }
  );

  revalidatePath("/app");
}

/**
 * Toggle a priority's completion.
 */
export async function togglePriority(priorityId: string) {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("priorities")
    .select("id, completed")
    .eq("id", priorityId)
    .single();

  if (!data) return;
  await supabase
    .from("priorities")
    .update({ completed: !data.completed })
    .eq("id", priorityId);

  revalidatePath("/app");
}

/**
 * Save the Top 3 for a given date.
 * Accepts up to 3 text strings (empty strings are skipped/deleted).
 */
export async function saveTop3(date: string, texts: [string, string, string]) {
  const { supabase, userId } = await requireUser();

  // Delete the day's existing priorities, then re-insert the non-empty ones.
  const { error: delErr } = await supabase
    .from("priorities")
    .delete()
    .eq("user_id", userId)
    .eq("date", date);

  if (delErr) {
    console.error("[saveTop3] delete error:", delErr);
    throw new Error(`Could not clear existing priorities: ${delErr.message}`);
  }

  const rows = texts
    .map((text, idx) => ({ slot: idx + 1, text: text.trim() }))
    .filter((r) => r.text.length > 0)
    .map((r) => ({
      user_id: userId,
      date,
      slot: r.slot,
      text: r.text,
      completed: false,
    }));

  if (rows.length > 0) {
    const { error: insErr } = await supabase.from("priorities").insert(rows);
    if (insErr) {
      console.error("[saveTop3] insert error:", insErr);
      throw new Error(`Could not save priorities: ${insErr.message}`);
    }
  }

  revalidatePath("/app");
  revalidatePath("/app/tomorrow");
}
