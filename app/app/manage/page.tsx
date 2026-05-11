import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HabitsManager, { type ManagedHabit } from "./_components/HabitsManager";
import TrackersManager, { type ManagedTracker } from "./_components/TrackersManager";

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
      {!focus && !profile?.partner_id && (
        <div className="card card--pink card--lg mb-6">
          <div className="font-mono text-xs uppercase font-bold opacity-70 mb-2">
            YOUR PARTNER
          </div>
          <div className="font-bold mb-3">No one paired yet.</div>
          <p className="text-sm opacity-80 mb-4">
            Ascend is a daily ritual for two. Pair with someone you trust to share your Top 3, habits, and trackers.
          </p>
          <button className="btn" disabled title="Coming soon">
            Pair with someone (coming soon)
          </button>
        </div>
      )}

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
