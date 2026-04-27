"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function createHabit(formData: FormData) {
  const { supabase, user } = await requireUser();

  const name = formData.get("name") as string;
  const type = formData.get("type") as "binary" | "scale";
  const polarity = formData.get("polarity") as "positive" | "negative";
  const scaleMax = type === "scale" ? Number(formData.get("scale_max") ?? 5) : null;
  const scaleMin = type === "scale" ? 0 : null;

  const { error } = await supabase.from("habits").insert({
    user_id: user.id,
    name: name.trim(),
    type,
    polarity,
    scale_min: scaleMin,
    scale_max: scaleMax,
  });

  if (error) redirect(`/habits/new?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/");
  revalidatePath("/habits");
  redirect("/");
}

export async function updateHabit(id: string, formData: FormData) {
  const { supabase, user } = await requireUser();

  const name = formData.get("name") as string;
  const polarity = formData.get("polarity") as "positive" | "negative";
  const scaleMaxRaw = formData.get("scale_max");
  const scaleMax = scaleMaxRaw ? Number(scaleMaxRaw) : null;

  const updates: Record<string, unknown> = {
    name: name.trim(),
    polarity,
  };
  if (scaleMax !== null) updates.scale_max = scaleMax;

  const { error } = await supabase
    .from("habits")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) redirect(`/habits/${id}/edit?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/");
  revalidatePath("/habits");
  revalidatePath(`/habits/${id}`);
  redirect(`/habits/${id}`);
}

export async function archiveHabit(id: string) {
  const { supabase, user } = await requireUser();

  await supabase
    .from("habits")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/habits");
  revalidatePath("/");
}

export async function restoreHabit(id: string) {
  const { supabase, user } = await requireUser();

  await supabase
    .from("habits")
    .update({ archived_at: null })
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/habits");
  revalidatePath("/");
}

export async function deleteHabit(id: string) {
  const { supabase, user } = await requireUser();

  await supabase.from("habits").delete().eq("id", id).eq("user_id", user.id);

  revalidatePath("/habits");
  revalidatePath("/");
}
