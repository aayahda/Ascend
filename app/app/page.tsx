import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { ascendDate } from "@/lib/day";
import HabitRow from "./_components/HabitRow";
import TrackerRow from "./_components/TrackerRow";
import Top3Editor from "./_components/Top3Editor";

export default async function TodayPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = ascendDate();

  // Fetch habits, today's logs, trackers, today's tracker values, today's priorities — in parallel
  const [{ data: habits }, { data: habitLogs }, { data: trackers }, { data: trackerLogs }, { data: priorities }] =
    await Promise.all([
      supabase
        .from("habits")
        .select("id, name, emoji, color, recurrence")
        .eq("user_id", user.id)
        .is("archived_at", null)
        .order("created_at", { ascending: true }),
      supabase
        .from("habit_logs")
        .select("habit_id, completed")
        .eq("user_id", user.id)
        .eq("date", today),
      supabase
        .from("trackers")
        .select("id, name, emoji, direction")
        .eq("user_id", user.id)
        .is("archived_at", null)
        .order("created_at", { ascending: true }),
      supabase
        .from("tracker_logs")
        .select("tracker_id, value")
        .eq("user_id", user.id)
        .eq("date", today),
      supabase
        .from("priorities")
        .select("id, slot, text, completed")
        .eq("user_id", user.id)
        .eq("date", today)
        .order("slot", { ascending: true }),
    ]);

  const habitDoneMap = new Map<string, boolean>(
    (habitLogs ?? []).map((l) => [l.habit_id, l.completed])
  );
  const trackerValueMap = new Map<string, number>(
    (trackerLogs ?? []).map((l) => [l.tracker_id, l.value])
  );

  const activeHabits = (habits ?? []) as {
    id: string;
    name: string;
    emoji: string | null;
    color: string | null;
    recurrence: string;
  }[];

  const activeTrackers = (trackers ?? []) as {
    id: string;
    name: string;
    emoji: string | null;
    direction: "positive" | "negative";
  }[];

  const todayPriorities = (priorities ?? []) as {
    id: string;
    slot: number;
    text: string;
    completed: boolean;
  }[];

  const habitsDone = (habitLogs ?? []).filter((l) => l.completed).length;
  const top3Done = todayPriorities.filter((p) => p.completed).length;
  const friendlyDate = format(new Date(), "EEEE, MMMM d");

  return (
    <div className="today-grid">
      {/* LEFT: Top 3 + Habits */}
      <div className="today-col-main">
        {/* Top 3 */}
        <section className="card-block">
          <div className="section-head">
            <span className="section-head__icon">⭐</span>
            <span className="section-head__title">Top 3 Today</span>
          </div>
          <Top3Editor date={today} priorities={todayPriorities} />
        </section>

        {/* Habits */}
        <section className="card-block">
          <div className="section-head">
            <span className="section-head__icon">🌱</span>
            <span className="section-head__title">Habits</span>
          </div>

          {activeHabits.length === 0 ? (
            <EmptyState
              tone="mint"
              title="No habits yet"
              body="Start with one — water, reading, a quick walk. You can add more later."
              cta={{ href: "/app/manage?focus=habits", label: "+ Add your first habit" }}
            />
          ) : (
            <>
              <div className="habit-list">
                {activeHabits.map((h) => (
                  <HabitRow
                    key={h.id}
                    habit={h}
                    done={habitDoneMap.get(h.id) ?? false}
                    streak={0 /* wired in Task 8 */}
                  />
                ))}
              </div>
              <Link href="/app/manage?focus=habits" className="btn w-full mt-4">
                + Add Habit
              </Link>
            </>
          )}
        </section>
      </div>

      {/* RIGHT: Trackers + quick stats + day rolls over */}
      <div className="today-col-side">
        {/* Trackers */}
        <section className="card-block">
          <div className="section-head">
            <span className="section-head__icon">📊</span>
            <span className="section-head__title">Trackers</span>
          </div>

          {activeTrackers.length === 0 ? (
            <EmptyState
              tone="lavender"
              title="No trackers yet"
              body="Mood, stress, energy — anything you want to log on a 0–5 scale."
              cta={{ href: "/app/manage?focus=trackers", label: "+ Add your first tracker" }}
            />
          ) : (
            <>
              <div className="flex flex-col gap-3">
                {activeTrackers.map((t) => (
                  <TrackerRow
                    key={t.id}
                    tracker={t}
                    value={trackerValueMap.get(t.id) ?? null}
                  />
                ))}
              </div>
              <Link href="/app/manage?focus=trackers" className="btn w-full mt-4">
                + Add Tracker
              </Link>
            </>
          )}
        </section>

        {/* Quick stats (desktop only) */}
        <div className="quick-stats">
          <div className="card card--lime">
            <div className="font-mono text-xs uppercase opacity-60">Today&apos;s Top 3</div>
            <div className="font-extrabold mt-2" style={{ fontSize: "1.8rem" }}>
              {top3Done}
              <span className="opacity-50">/{Math.min(3, todayPriorities.length || 3)}</span>
            </div>
            <div className="text-sm">
              {todayPriorities.length === 0
                ? "set them first"
                : `${todayPriorities.length - top3Done} still to do`}
            </div>
          </div>
          <div className="card card--yellow">
            <div className="font-mono text-xs uppercase opacity-60">Habits done</div>
            <div className="font-extrabold mt-2" style={{ fontSize: "1.8rem" }}>
              {habitsDone}
              <span className="opacity-50">/{activeHabits.length}</span>
            </div>
            <div className="text-sm">
              {activeHabits.length === 0
                ? "add some first"
                : `${activeHabits.length - habitsDone} still pending`}
            </div>
          </div>
        </div>

        {/* Friendly date */}
        <div className="card card--ink text-center" style={{ padding: 16 }}>
          <div className="font-mono text-xs uppercase opacity-70">It is</div>
          <div className="font-extrabold mt-2" style={{ fontSize: "1.2rem" }}>
            {friendlyDate}
          </div>
          <div className="font-mono text-xs uppercase opacity-70 mt-3">Day rolls over at</div>
          <div className="font-extrabold mt-1">6:00 AM tomorrow</div>
        </div>

        {/* Set tomorrow's Top 3 */}
        <Link href="/app/tomorrow" className="btn btn--lavender w-full">
          ✏️ Set Tomorrow&apos;s Top 3
        </Link>
      </div>
    </div>
  );
}

function EmptyState({
  tone,
  title,
  body,
  cta,
}: {
  tone: "mint" | "lavender" | "yellow";
  title: string;
  body: string;
  cta: { href: string; label: string };
}) {
  return (
    <div className={`card card--${tone}`} style={{ padding: 24, textAlign: "center" }}>
      <h4 className="mb-2" style={{ fontSize: "1.1rem" }}>
        {title}
      </h4>
      <p className="text-sm opacity-80 mb-4">{body}</p>
      <Link href={cta.href} className="btn">
        {cta.label}
      </Link>
    </div>
  );
}
