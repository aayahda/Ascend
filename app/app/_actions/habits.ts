"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const COLORS = ["yellow", "pink", "coral", "mint", "sky", "lavender", "lime"] as const;
const RECURRENCES = ["daily", "weekly", "monthly"] as const;

async function requireUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

export async function createHabit(formData: FormData) {
  const { supabase, userId } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "").trim() || null;
  const colorIn = String(formData.get("color") ?? "yellow");
  const recurrenceIn = String(formData.get("recurrence") ?? "daily");

  if (!name) return;
  const color = (COLORS as readonly string[]).includes(colorIn) ? colorIn : "yellow";
  const recurrence = (RECURRENCES as readonly string[]).includes(recurrenceIn) ? recurrenceIn : "daily";

  const { error } = await supabase.from("habits").insert({
    user_id: userId,
    name,
    emoji,
    color,
    recurrence,
  });

  if (error) {
    console.error("[createHabit] insert error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/app");
  revalidatePath("/app/manage");
}

export async function updateHabit(id: string, formData: FormData) {
  const { supabase, userId } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "").trim() || null;
  const colorIn = String(formData.get("color") ?? "yellow");
  const recurrenceIn = String(formData.get("recurrence") ?? "daily");

  if (!name) return;
  const color = (COLORS as readonly string[]).includes(colorIn) ? colorIn : "yellow";
  const recurrence = (RECURRENCES as readonly string[]).includes(recurrenceIn) ? recurrenceIn : "daily";

  await supabase
    .from("habits")
    .update({ name, emoji, color, recurrence })
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/app");
  revalidatePath("/app/manage");
  revalidatePath(`/app/habits/${id}`);
}

export async function archiveHabit(id: string) {
  const { supabase, userId } = await requireUser();
  await supabase
    .from("habits")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/app");
  revalidatePath("/app/manage");
}

export async function deleteHabit(id: string) {
  const { supabase, userId } = await requireUser();
  await supabase.from("habits").delete().eq("id", id).eq("user_id", userId);
  revalidatePath("/app");
  revalidatePath("/app/manage");
}
