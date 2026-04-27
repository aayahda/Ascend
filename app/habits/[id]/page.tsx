import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { format, subDays } from "date-fns";
import Link from "next/link";
import LoggableHeatmap from "@/components/LoggableHeatmap";
import type { Entry, Habit } from "@/types";

export default async function HabitDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: habit, error } = await supabase
    .from("habits")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (error || !habit) notFound();

  const h = habit as Habit;

  const since = format(subDays(new Date(), 365), "yyyy-MM-dd");
  const { data: entries } = await supabase
    .from("entries")
    .select("*")
    .eq("habit_id", h.id)
    .eq("user_id", user.id)
    .gte("date", since)
    .order("date", { ascending: false });

  const allEntries = (entries ?? []) as Entry[];

  const accent = h.polarity === "positive" ? "var(--violet-400)" : "var(--rose-400)";
  const totalDone = allEntries.filter((e) => e.value > 0).length;
  const avgValue = allEntries.length > 0
    ? (allEntries.reduce((s, e) => s + e.value, 0) / allEntries.length).toFixed(1)
    : "—";

  return (
    <div className="min-h-screen px-4 py-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-8 flex-wrap">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-text-dim hover:text-text-muted transition-colors text-sm">
            ← Today
          </Link>
          <Link href="/habits" className="text-text-dim hover:text-text-muted transition-colors text-sm">
            All trackers
          </Link>
        </div>
        <Link
          href={`/habits/${h.id}/edit`}
          className="px-3 py-1.5 rounded-xl text-xs font-medium border border-[var(--border)] text-text-muted hover:border-violet-500 hover:text-violet-300 transition-colors"
        >
          Edit tracker
        </Link>
      </div>

      {/* Habit title */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accent }} />
          <h1 className="font-orbitron text-2xl font-bold text-text-primary tracking-wide">
            {h.name}
          </h1>
        </div>
        <p className="text-sm text-text-dim ml-5.5 capitalize">
          {h.type === "scale" ? `Scale 0–${h.scale_max}` : "Binary"} · {h.polarity} polarity
          {h.archived_at && " · Archived"}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Logged (year)", value: totalDone },
          { label: "Avg value", value: avgValue },
          { label: h.type === "binary" ? "Max streak" : "Scale max", value: h.type === "binary" ? maxStreak(allEntries) : (h.scale_max ?? "—") },
        ].map(({ label, value }) => (
          <div key={label} className="card-base p-4 text-center">
            <div className="font-orbitron text-xl font-bold" style={{ color: accent }}>
              {value}
            </div>
            <div className="text-xs text-text-dim mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* 52-week heatmap — click any cell to log */}
      <div className="card-base p-5 mb-8">
        <h2 className="font-orbitron text-xs font-semibold text-text-muted tracking-widest uppercase mb-5">
          52-Week Heatmap
        </h2>
        <LoggableHeatmap habit={h} entries={allEntries} weeks={52} />
        <p className="text-[10px] text-text-dim mt-3">
          Tip: click any day to log or edit it.
        </p>
      </div>

      {/* History table */}
      <div className="mt-8">
        <h2 className="font-orbitron text-xs font-semibold text-text-muted tracking-widest uppercase mb-4">
          History
        </h2>
        {allEntries.filter((e) => e.value > 0).length === 0 ? (
          <p className="text-text-dim text-sm card-base p-6 text-center">No entries yet.</p>
        ) : (
          <div className="card-base divide-y divide-[var(--border)]">
            {allEntries
              .filter((e) => e.value > 0)
              .slice(0, 60)
              .map((entry) => (
                <div key={entry.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <span className="text-sm text-text-primary font-medium">
                      {format(new Date(entry.date + "T00:00:00"), "MMM d, yyyy")}
                    </span>
                    {entry.note && (
                      <p className="text-xs text-text-dim mt-0.5">{entry.note}</p>
                    )}
                  </div>
                  <span
                    className="font-orbitron text-sm font-semibold"
                    style={{ color: accent }}
                  >
                    {h.type === "binary" ? (entry.value ? "✓" : "—") : entry.value}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

function maxStreak(entries: Entry[]): number {
  if (entries.length === 0) return 0;
  const sorted = [...entries].filter((e) => e.value > 0).sort((a, b) => a.date.localeCompare(b.date));
  let max = 0;
  let current = 0;
  let prevDate: string | null = null;

  for (const entry of sorted) {
    if (prevDate) {
      const prev = new Date(prevDate + "T00:00:00");
      const curr = new Date(entry.date + "T00:00:00");
      const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diff === 1) {
        current++;
      } else {
        current = 1;
      }
    } else {
      current = 1;
    }
    max = Math.max(max, current);
    prevDate = entry.date;
  }
  return max;
}
