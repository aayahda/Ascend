"use server";

import { createClient } from "@/lib/supabase/server";
import { DEV_USER } from "@/lib/dev-user";
import { revalidatePath } from "next/cache";

export async function logEntry(habitId: string, date: string, value: number, note?: string) {
  const supabase = createClient();
  const user = DEV_USER;

  await supabase.from("entries").upsert(
    { habit_id: habitId, user_id: user.id, date, value, note: note ?? null },
    { onConflict: "habit_id,date" }
  );

  revalidatePath("/");
  revalidatePath(`/habits/${habitId}`);
}

export async function deleteEntry(entryId: string, habitId: string) {
  const supabase = createClient();
  const user = DEV_USER;

  await supabase.from("entries").delete().eq("id", entryId).eq("user_id", user.id);

  revalidatePath(`/habits/${habitId}`);
  revalidatePath("/");
}
