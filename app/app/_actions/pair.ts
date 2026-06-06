"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

// 6 chars, no 0/O/1/I/L — easier to read aloud / type
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function generateCode(len = 6): string {
  const bytes = randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export async function createInvite(): Promise<{ code: string; expiresAt: string }> {
  const { supabase, userId } = await requireUser();

  // Reuse an existing live invite if there is one — keeps the UI single-code.
  const { data: existing } = await supabase
    .from("pair_invites")
    .select("code, expires_at, redeemed_at")
    .eq("created_by", userId)
    .is("redeemed_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    return { code: existing.code, expiresAt: existing.expires_at };
  }

  // Retry on the (astronomically unlikely) unique-code collision.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    const { data, error } = await supabase
      .from("pair_invites")
      .insert({ code, created_by: userId })
      .select("code, expires_at")
      .single();

    if (!error && data) {
      revalidatePath("/app/manage");
      return { code: data.code, expiresAt: data.expires_at };
    }
    if (error?.code !== "23505") {
      console.error("[createInvite] insert error:", error);
      throw new Error(error?.message ?? "Could not create invite");
    }
  }

  throw new Error("Could not create invite — try again");
}

export async function redeemInvite(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const raw = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!raw) throw new Error("Enter an invite code");

  const { error } = await supabase.rpc("redeem_pair_invite", { invite_code: raw });

  if (error) {
    // The Postgres function raises plain-English messages — surface them.
    throw new Error(error.message || "Could not redeem invite");
  }

  revalidatePath("/app");
  revalidatePath("/app/manage");
}

export async function unpair(): Promise<void> {
  const { supabase } = await requireUser();

  const { error } = await supabase.rpc("unpair");
  if (error) {
    console.error("[unpair] rpc error:", error);
    throw new Error(error.message || "Could not unpair");
  }

  revalidatePath("/app");
  revalidatePath("/app/manage");
}
