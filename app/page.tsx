import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format, subDays } from "date-fns";
import Link from "next/link";
import QuickLogRow from "@/components/QuickLogRow";
import { computeSummary } from "@/lib/stats";
import type { Entry, Habit } from "@/types";
import LoggableHeatmap from "@/components/LoggableHeatmap";

export default async function TodayPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = format(new Date(), "yyyy-MM-dd");

  const { data: habits } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", user.id)
    .is("archived_at", null)
    .order("created_at", { ascending: true });

  const activeHabits = (habits ?? []) as Habit[];

  const { data: todayEntries } = await supabase
    .from("entries")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", today);

  const todayMap = new Map<string, Entry>(
    (todayEntries ?? []).map((e: Entry) => [e.habit_id, e])
  );

  const since = format(subDays(new Date(), 365), "yyyy-MM-dd");
  const { data: yearEntries } = await supabase
    .from("entries")
    .select("*")
    .eq("user_id", user.id)
    .gte("date", since);

  const allYearEntries = (yearEntries ?? []) as Entry[];

  const { data: lifetimeEntries } = await supabase
    .from("entries")
    .select("*")
    .eq("user_id", user.id)
    .gt("value", 0);

  const summary = computeSummary((lifetimeEntries ?? []) as Entry[], activeHabits);

  const summaryParts: string[] = [];
  summaryParts.push(
    summary.todayEntries === 0
      ? "Nothing logged yet today"
      : `${summary.todayEntries} ${summary.todayEntries === 1 ? "entry" : "entries"} today`
  );
  if (summary.bestStreak) {
    summaryParts.push(summary.bestStreak.label);
  }
  if (summary.uniqueDays > 0) {
    summaryParts.push(
      `${summary.uniqueDays} total ${summary.uniqueDays === 1 ? "day" : "days"} tracked`
    );
  }

  return (
    <div className="min-h-screen px-4 py-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-8 flex-wrap">
        <h1 className="font-orbitron text-xl font-bold text-violet-400 tracking-widest">
          ASCEND
        </h1>
        <div className="flex items-center gap-4 flex-wrap">
          <nav className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <Link
              href="/habits"
              className="text-sm text-text-dim hover:text-text-muted transition-colors"
            >
              All trackers
            </Link>
            <Link
              href="/habits/new"
              className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition-colors"
              style={{ boxShadow: "0 0 12px rgb(139 92 246 / 0.3)" }}
            >
              + New
            </Link>
          </nav>
          <span className="hidden sm:block h-4 w-px bg-[var(--border)]" aria-hidden />
          <form action="/auth/signout" method="POST">
            <button
              type="submit"
              className="text-xs text-text-dim hover:text-rose-400 transition-colors"
              title="Sign out"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      {/* Quiet summary */}
      <div className="mb-8">
        <p className="font-orbitron text-sm text-text-muted tracking-wide">
          {format(new Date(), "EEEE, MMMM d")}
        </p>
        <p className="text-sm text-text-dim mt-1.5">{summaryParts.join(" · ")}</p>
      </div>

      {/* Trackers */}
      {activeHabits.length === 0 ? (
        <div className="card-base p-12 text-center">
          <p className="text-text-dim text-sm mb-4">No active trackers yet.</p>
          <Link
            href="/habits/new"
            className="inline-block px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
            style={{ boxShadow: "0 0 20px rgb(139 92 246 / 0.35)" }}
          >
            Create your first tracker
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {activeHabits.map((habit) => {
            const habitYearEntries = allYearEntries.filter(
              (e) => e.habit_id === habit.id
            );
            return (
              <div
                key={habit.id}
                className="card-base p-5 flex flex-col lg:flex-row lg:items-start gap-5"
              >
                {/* Left: quick log */}
                <div className="lg:w-[340px] lg:shrink-0">
                  <QuickLogRow
                    habit={habit}
                    todayEntry={todayMap.get(habit.id) ?? null}
                    today={today}
                    variant="bare"
                  />
                </div>

                {/* Right: heatmap */}
                <div className="flex-1 min-w-0 lg:border-l lg:border-[var(--border)] lg:pl-5">
                  <LoggableHeatmap habit={habit} entries={habitYearEntries} weeks={52} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
