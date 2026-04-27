import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import HabitActions from "./HabitActions";
import type { Habit } from "@/types";

export default async function HabitsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: habits } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  const all = (habits ?? []) as Habit[];
  const active = all.filter((h) => !h.archived_at);
  const archived = all.filter((h) => h.archived_at);

  return (
    <div className="min-h-screen px-4 py-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-8 flex-wrap">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-text-dim hover:text-text-muted transition-colors text-sm">
            ← Today
          </Link>
          <h1 className="font-orbitron text-xl font-semibold text-violet-300 tracking-wide">
            Trackers
          </h1>
        </div>
        <Link
          href="/habits/new"
          className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
          style={{ boxShadow: "0 0 16px rgb(139 92 246 / 0.3)" }}
        >
          + New
        </Link>
      </div>

      {/* Active */}
      <section className="mb-10">
        <h2 className="font-orbitron text-xs font-semibold text-text-muted tracking-widest uppercase mb-4">
          Active ({active.length})
        </h2>
        {active.length === 0 ? (
          <div className="card-base p-8 text-center">
            <p className="text-text-dim text-sm">No active trackers.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {active.map((habit) => (
              <HabitRow key={habit.id} habit={habit} />
            ))}
          </div>
        )}
      </section>

      {/* Archived */}
      {archived.length > 0 && (
        <section>
          <h2 className="font-orbitron text-xs font-semibold text-text-dim tracking-widest uppercase mb-4">
            Archived ({archived.length})
          </h2>
          <div className="space-y-3 opacity-60">
            {archived.map((habit) => (
              <HabitRow key={habit.id} habit={habit} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function HabitRow({ habit }: { habit: Habit }) {
  const accent = habit.polarity === "positive" ? "var(--violet-400)" : "var(--rose-400)";

  return (
    <div className="card-base card-hover p-4 flex items-center gap-4">
      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: accent }} />
      <div className="flex-1 min-w-0">
        <Link href={`/habits/${habit.id}`} className="group">
          <p className="text-sm font-medium text-text-primary group-hover:text-violet-300 transition-colors truncate">
            {habit.name}
          </p>
          <p className="text-xs text-text-dim mt-0.5 capitalize">
            {habit.type === "scale" ? `Scale 0–${habit.scale_max}` : "Binary"} · {habit.polarity}
          </p>
        </Link>
      </div>
      <HabitActions id={habit.id} archived={!!habit.archived_at} />
    </div>
  );
}
