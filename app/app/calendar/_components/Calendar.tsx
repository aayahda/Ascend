"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
  isSameDay,
} from "date-fns";
import {
  dayState,
  computeSharedStreak,
  monthSummary,
  type PriorityRow,
  type HabitLogRow,
  type DayState,
} from "@/lib/calendar-stats";

interface PartnerInfo {
  id: string;
  display_name: string | null;
}

interface CalendarProps {
  currentUserId: string;
  partner: PartnerInfo | null;
  priorities: PriorityRow[];
  habitLogs: HabitLogRow[];
  todayStr: string;
}

const DOW = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function Calendar({
  currentUserId,
  partner,
  priorities,
  habitLogs,
  todayStr,
}: CalendarProps) {
  const today = parseISO(todayStr);
  const [month, setMonth] = useState<Date>(startOfMonth(today));
  const [view, setView] = useState<"mine" | "partner">("mine");

  const targetUserId = view === "mine" ? currentUserId : partner?.id ?? currentUserId;

  // Visible-month grid: includes leading/trailing days from adjacent months
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const myPriorities = useMemo(
    () => priorities.filter((p) => p.user_id === targetUserId),
    [priorities, targetUserId]
  );
  const myHabitLogs = useMemo(
    () => habitLogs.filter((l) => l.user_id === targetUserId),
    [habitLogs, targetUserId]
  );

  const summary = useMemo(
    () => monthSummary(daysInMonth, myPriorities, myHabitLogs, todayStr),
    [daysInMonth, myPriorities, myHabitLogs, todayStr]
  );

  const sharedStreak = useMemo(
    () =>
      partner
        ? computeSharedStreak(currentUserId, partner.id, priorities, todayStr)
        : 0,
    [partner, currentUserId, priorities, todayStr]
  );

  return (
    <div className="calendar-layout">
      {/* Main grid */}
      <div className="calendar-main">
        {/* Mine / Partner toggle (only when paired) */}
        {partner && (
          <div className="flex gap-3 mb-6">
            <button
              type="button"
              onClick={() => setView("mine")}
              className={`btn flex-1 ${view === "mine" ? "btn--yellow" : ""}`}
            >
              My calendar
            </button>
            <button
              type="button"
              onClick={() => setView("partner")}
              className={`btn flex-1 ${view === "partner" ? "btn--yellow" : ""}`}
            >
              {partner.display_name ?? "Partner"}&apos;s
            </button>
          </div>
        )}

        {/* Month nav */}
        <div className="flex justify-between items-center mb-4">
          <button
            type="button"
            onClick={() => setMonth(subMonths(month, 1))}
            className="btn"
            style={{ padding: "8px 16px" }}
            aria-label="Previous month"
          >
            ←
          </button>
          <h3 style={{ fontSize: "1.75rem" }}>{format(month, "MMMM yyyy")}</h3>
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, 1))}
            className="btn"
            style={{ padding: "8px 16px" }}
            aria-label="Next month"
          >
            →
          </button>
        </div>

        {/* Day-of-week headers */}
        <div className="cal-grid mb-2" style={{ gap: 6 }}>
          {DOW.map((d) => (
            <div key={d} className="text-center text-xs font-bold opacity-60">
              {d}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="cal-grid">
          {days.map((day) => {
            const dStr = format(day, "yyyy-MM-dd");
            const inMonth = day.getMonth() === month.getMonth();
            if (!inMonth) {
              return <div key={dStr} className="cal-day is-empty" />;
            }

            const state: DayState = dayState(dStr, myPriorities, myHabitLogs);
            const isToday = isSameDay(day, today);
            const isFuture = day > today;

            // Per-day breakdown: Top 3 slots + habit count
            const dayP = myPriorities.filter((p) => p.date === dStr);
            const top3Slots = [1, 2, 3].map((slot) => {
              const p = dayP.find((pp) => pp.slot === slot);
              return p?.completed === true; // boolean: filled if exists AND completed
            });
            const habitsDone = myHabitLogs.filter(
              (l) => l.date === dStr && l.completed
            ).length;

            const cellInner = (
              <>
                <span className="cal-day__num">{day.getDate()}</span>

                {/* Top 3 dots — only when there's at least one priority for that day */}
                {dayP.length > 0 && (
                  <div className="cal-day__top3" aria-hidden>
                    {top3Slots.map((done, i) => (
                      <span
                        key={i}
                        className={`cal-day__top3-dot${done ? " is-done" : ""}`}
                      />
                    ))}
                  </div>
                )}

                {/* Habit count badge */}
                {habitsDone > 0 && (
                  <div className="cal-day__habits">🌱 {habitsDone}</div>
                )}
              </>
            );

            const stateClass =
              state === "full"
                ? "is-full"
                : state === "partial"
                ? "is-partial"
                : state === "miss"
                ? "is-miss"
                : "";

            const tooltipParts: string[] = [];
            if (dayP.length > 0) {
              const done = dayP.filter((p) => p.completed).length;
              tooltipParts.push(`Top 3: ${done}/${dayP.length}`);
            }
            if (habitsDone > 0) tooltipParts.push(`${habitsDone} habit${habitsDone === 1 ? "" : "s"} done`);
            const tooltip = tooltipParts.length ? tooltipParts.join(" · ") : undefined;

            // Future days aren't clickable
            if (isFuture) {
              return (
                <div
                  key={dStr}
                  className={`cal-day ${isToday ? "is-today" : ""}`}
                  style={{ opacity: 0.45, cursor: "default" }}
                >
                  <span className="cal-day__num">{day.getDate()}</span>
                </div>
              );
            }

            return (
              <Link
                key={dStr}
                href={`/app/report/${dStr}?view=${view}`}
                className={`cal-day ${stateClass} ${isToday ? "is-today" : ""}`}
                title={tooltip}
              >
                {cellInner}
              </Link>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex gap-4 mt-6 text-xs flex-wrap justify-between">
          <span className="flex items-center gap-2">
            <span style={{ display: "inline-block", width: 14, height: 14, background: "var(--c-lime)", border: "2px solid var(--ink)" }} />
            Full day
          </span>
          <span className="flex items-center gap-2">
            <span style={{ display: "inline-block", width: 14, height: 14, background: "var(--c-yellow)", border: "2px solid var(--ink)" }} />
            Partial
          </span>
          <span className="flex items-center gap-2">
            <span style={{ display: "inline-block", width: 14, height: 14, background: "var(--c-coral)", border: "2px solid var(--ink)" }} />
            Miss
          </span>
          <span className="flex items-center gap-2">
            <span style={{ display: "inline-block", width: 14, height: 14, background: "var(--paper)", border: "3px solid var(--ink)" }} />
            Today
          </span>
        </div>
      </div>

      {/* Side panel */}
      <div className="calendar-side">
        {partner ? (
          <div className="card card--pink text-center">
            <div className="font-mono text-xs uppercase opacity-60">Shared streak</div>
            <div className="font-extrabold mt-2" style={{ fontSize: "4rem", lineHeight: 1 }}>
              🔥 {sharedStreak}
            </div>
            <div className="text-sm font-bold mt-2">
              days you both finished your Top 3
            </div>
          </div>
        ) : (
          <div className="card card--pink text-center">
            <div className="font-mono text-xs uppercase opacity-60">Shared streak</div>
            <div className="text-sm mt-3 opacity-80">
              Pair with someone to start a shared streak.
            </div>
          </div>
        )}

        <div className="card card--mint mt-4">
          <div className="font-mono text-xs uppercase opacity-60 mb-3">
            {format(month, "MMMM")} so far
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span>Full days</span>
              <span className="font-black">{summary.full}</span>
            </div>
            <div className="flex justify-between">
              <span>Partial</span>
              <span className="font-black">{summary.partial}</span>
            </div>
            <div className="flex justify-between">
              <span>Misses</span>
              <span className="font-black">{summary.miss}</span>
            </div>
            <div
              className="flex justify-between pt-2 mt-1"
              style={{ borderTop: "2px solid var(--ink)" }}
            >
              <span>Completion</span>
              <span className="font-black">{summary.completion}%</span>
            </div>
          </div>
        </div>

        <div className="card card--sky mt-4 text-center">
          <div className="text-sm opacity-70">Tap any day to see the report card →</div>
        </div>
      </div>
    </div>
  );
}
