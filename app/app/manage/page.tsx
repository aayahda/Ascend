import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HabitsManager, { type ManagedHabit } from "./_components/HabitsManager";
import TrackersManager, { type ManagedTracker } from "./_components/TrackersManager";
import PairCard, { type PairPartner } from "./_components/PairCard";

interface SearchParams {
  focus?: "habits" | "trackers";
}

export default async function ManagePage({ searchParams }: { searchParams: SearchParams }) {
  const focus = searchParams.focus === "habits" || searchParams.focus === "trackers" ? searchParams.focus : null;
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: habits }, { data: trackers }, { data: profile }] = await Promise.all([
    supabase
      .from("habits")
      .select("id, name, emoji, color, recurrence")
      .eq("user_id", user.id)
      .is("archived_at", null)
      .order("created_at", { ascending: true }),
    supabase
      .from("trackers")
      .select("id, name, emoji, direction")
      .eq("user_id", user.id)
      .is("archived_at", null)
      .order("created_at", { ascending: true }),
    supabase
      .from("users")
      .select("email, display_name, partner_id")
      .eq("id", user.id)
      .single(),
  ]);

  // Pair state: partner profile (if paired) + the latest unredeemed invite (if any)
  let partner: PairPartner | null = null;
  let existingInvite: { code: string; expiresAt: string } | null = null;

  if (profile?.partner_id) {
    const { data: p } = await supabase
      .from("users")
      .select("id, email, display_name, avatar_url")
      .eq("id", profile.partner_id)
      .single();
    partner = p ?? null;
  } else {
    const { data: inv } = await supabase
      .from("pair_invites")
      .select("code, expires_at")
      .eq("created_by", user.id)
      .is("redeemed_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (inv) existingInvite = { code: inv.code, expiresAt: inv.expires_at };
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <h2>Manage</h2>
        {focus && (
          <Link href="/app/manage" className="btn" style={{ padding: "8px 14px", fontSize: "0.85rem" }}>
            ← Show all
          </Link>
        )}
      </div>

      {/* Partner card — only when not focused on a specific type */}
      {!focus && <PairCard partner={partner} existingInvite={existingInvite} />}

      <div className={focus ? "" : "manage-grid"}>
        {(focus === null || focus === "habits") && (
          <HabitsManager habits={(habits ?? []) as ManagedHabit[]} />
        )}
        {(focus === null || focus === "trackers") && (
          <TrackersManager trackers={(trackers ?? []) as ManagedTracker[]} />
        )}
      </div>
    </div>
  );
}
