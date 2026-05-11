"use client";

import { useTransition, useState } from "react";
import Link from "next/link";
import { toggleHabit } from "../_actions/today";

interface HabitRowProps {
  habit: { id: string; name: string; emoji: string | null; color: string | null; recurrence: string };
  done: boolean;
  streak: number;
}

export default function HabitRow({ habit, done, streak }: HabitRowProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticDone, setOptimisticDone] = useState(done);
  const colorVar = `var(--c-${habit.color ?? "yellow"})`;

  function handleToggle() {
    setOptimisticDone((v) => !v);
    startTransition(() => toggleHabit(habit.id));
  }

  return (
    <div
      className="habit-row"
      data-done={optimisticDone}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: 14,
        background: "var(--paper)",
        border: "3px solid var(--ink)",
        boxShadow: "var(--shadow-sm)",
        cursor: "pointer",
        opacity: isPending ? 0.7 : 1,
      }}
      onClick={handleToggle}
    >
      <div
        style={{
          width: 40,
          height: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "2px solid var(--ink)",
          fontSize: "1.3rem",
          background: colorVar,
          flexShrink: 0,
        }}
      >
        {habit.emoji ?? "•"}
      </div>

      <Link
        href={`/app/habits/${habit.id}`}
        onClick={(e) => e.stopPropagation()}
        style={{
          flex: 1,
          minWidth: 0,
          textDecoration: "none",
          color: "var(--ink)",
        }}
      >
        <div
          style={{
            fontWeight: 700,
            textDecoration: optimisticDone ? "line-through" : "none",
            opacity: optimisticDone ? 0.6 : 1,
          }}
        >
          {habit.name}
        </div>
        <div className="font-mono text-xs uppercase opacity-55 mt-1">{habit.recurrence}</div>
      </Link>

      {streak > 0 && (
        <div
          className="font-mono text-sm font-bold"
          style={{ padding: "4px 8px", background: "var(--c-yellow)", border: "2px solid var(--ink)" }}
        >
          🔥 {streak}
        </div>
      )}

      <div
        style={{
          width: 32,
          height: 32,
          border: "3px solid var(--ink)",
          background: optimisticDone ? "var(--c-lime)" : "var(--paper)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 900,
          fontSize: "1.2rem",
          flexShrink: 0,
        }}
      >
        {optimisticDone ? "✓" : ""}
      </div>
    </div>
  );
}
