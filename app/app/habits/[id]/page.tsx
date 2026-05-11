import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { format, subDays } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { ascendDate } from "@/lib/day";
import { computeHabitStats } from "@/lib/habit-stats";
import Heatmap from "./_components/Heatmap";

export default async function HabitDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: habit } = await supabase
    .from("habits")
    .select("id, name, emoji, color, recurrence, user_id, created_at")
    .eq("id", params.id)
    .single();

  if (!habit) notFound();

  // Last 365 days of logs
  const since = format(subDays(new Date(), 365), "yyyy-MM-dd");
  const { data: logs } = await supabase
    .from("habit_logs")
    .select("date, completed, backfilled")
    .eq("habit_id", habit.id)
    .gte("date", since);

  const completedDates = new Set(
    (logs ?? []).filter((l) => l.completed).map((l) => l.date as string)
  );

  const today = ascendDate();
  const stats = computeHabitStats(completedDates, habit.recurrence, today);
  const accent = `var(--c-${habit.color ?? "sky"})`;
  const isOwner = habit.user_id === user.id;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <Link href="/app" className="btn">← Today</Link>
        {isOwner && (
          <Link href="/app/manage?focus=habits" className="btn" style={{ padding: "8px 14px", fontSize: "0.85rem" }}>
            Edit habit
          </Link>
        )}
      </div>

      {/* Header card */}
      <div className="card card--lg mb-6" style={{ background: accent }}>
        <div className="habit-detail-head">
          <div className="flex items-center gap-4">
            <div
              style={{
                width: 72,
                height: 72,
                background: accent,
                border: "4px solid var(--ink)",
                fontSize: "2.4rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {habit.emoji ?? "•"}
            </div>
            <div>
              <h2 style={{ fontSize: "2rem" }}>{habit.name}</h2>
              <div className="font-mono text-sm mt-2 uppercase font-bold">
                {habit.recurrence} habit
              </div>
            </div>
          </div>

          <div className="habit-stats">
            <div className="card card--yellow text-center" style={{ padding: 14 }}>
              <div className="font-mono text-xs uppercase opacity-60">Current</div>
              <div className="font-extrabold mt-1" style={{ fontSize: "1.6rem" }}>
                🔥 {stats.current}
              </div>
            </div>
            <div className="card card--lime text-center" style={{ padding: 14 }}>
              <div className="font-mono text-xs uppercase opacity-60">Longest</div>
              <div className="font-extrabold mt-1" style={{ fontSize: "1.6rem" }}>
                🏆 {stats.longest}
              </div>
            </div>
            <div className="card card--pink text-center" style={{ padding: 14 }}>
              <div className="font-mono text-xs uppercase opacity-60">365-day</div>
              <div className="font-extrabold mt-1" style={{ fontSize: "1.6rem" }}>
                {stats.rate}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card card--lg">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <div className="font-mono text-xs uppercase font-bold">Last 365 days</div>
          <div className="text-xs opacity-60">
            {format(subDays(new Date(), 365), "MMM yyyy")} → {format(new Date(), "MMM yyyy")}
          </div>
        </div>

        {completedDates.size === 0 ? (
          <p className="opacity-60 text-sm py-8 text-center">
            No logs yet. Tick this habit on the Today screen and watch the grid fill in.
          </p>
        ) : (
          <Heatmap completedDates={completedDates} todayStr={today} />
        )}
      </div>
    </div>
  );
}
