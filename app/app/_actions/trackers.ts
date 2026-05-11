"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

export async function createTracker(formData: FormData) {
  const { supabase, userId } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "").trim() || null;
  const directionIn = String(formData.get("direction") ?? "positive");
  if (!name) return;
  const direction = directionIn === "negative" ? "negative" : "positive";

  const { error } = await supabase.from("trackers").insert({
    user_id: userId,
    name,
    emoji,
    direction,
  });

  if (error) {
    console.error("[createTracker] insert error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/app");
  revalidatePath("/app/manage");
}

export async function updateTracker(id: string, formData: FormData) {
  const { supabase, userId } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "").trim() || null;
  const directionIn = String(formData.get("direction") ?? "positive");
  if (!name) return;
  const direction = directionIn === "negative" ? "negative" : "positive";

  await supabase
    .from("trackers")
    .update({ name, emoji, direction })
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/app");
  revalidatePath("/app/manage");
}

export async function archiveTracker(id: string) {
  const { supabase, userId } = await requireUser();
  await supabase
    .from("trackers")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/app");
  revalidatePath("/app/manage");
}

export async function deleteTracker(id: string) {
  const { supabase, userId } = await requireUser();
  await supabase.from("trackers").delete().eq("id", id).eq("user_id", userId);
  revalidatePath("/app");
  revalidatePath("/app/manage");
}
