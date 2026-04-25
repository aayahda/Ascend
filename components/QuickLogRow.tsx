"use client";

import { useState, useTransition } from "react";
import { logEntry } from "@/app/entries/actions";
import type { Habit, Entry } from "@/types";
import Link from "next/link";

interface QuickLogRowProps {
  habit: Habit;
  todayEntry: Entry | null;
  today: string;
  /** "card" (default): self-contained card. "bare": no outer card, used when a parent already wraps it. */
  variant?: "card" | "bare";
}

export default function QuickLogRow({
  habit,
  todayEntry,
  today,
  variant = "card",
}: QuickLogRowProps) {
  const [isPending, startTransition] = useTransition();
  const [value, setValue] = useState<number>(todayEntry?.value ?? 0);

  const accent = habit.polarity === "positive" ? "var(--violet-400)" : "var(--rose-400)";
  const accentBg =
    habit.polarity === "positive" ? "rgba(139,92,246,0.15)" : "rgba(225,29,72,0.15)";

  const isDone = value > 0;

  function handleBinaryToggle() {
    const next = isDone ? 0 : 1;
    setValue(next);
    startTransition(() => logEntry(habit.id, today, next));
  }

  function handleScaleChange(v: number) {
    setValue(v);
    startTransition(() => logEntry(habit.id, today, v));
  }

  const inner = (
    <>
      {/* Done indicator / polarity dot */}
      <div
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: isDone ? accent : "var(--border)" }}
      />

      {/* Name + link to detail */}
      <Link href={`/habits/${habit.id}`} className="flex-1 min-w-0 group">
        <p className="text-sm font-medium text-text-primary group-hover:text-violet-300 transition-colors truncate">
          {habit.name}
        </p>
        <p className="text-xs text-text-dim mt-0.5 capitalize">
          {habit.type === "scale" ? `Scale 0–${habit.scale_max}` : "Binary"} · {habit.polarity}
        </p>
      </Link>

      {/* Log control */}
      <div className="shrink-0">
        {habit.type === "binary" ? (
          <button
            onClick={handleBinaryToggle}
            disabled={isPending}
            className="w-9 h-9 rounded-xl border flex items-center justify-center text-sm transition-all duration-150 disabled:opacity-50"
            style={
              isDone
                ? { borderColor: accent, backgroundColor: accentBg, color: accent }
                : { borderColor: "var(--border)", color: "var(--text-dim)" }
            }
          >
            {isDone ? "✓" : "○"}
          </button>
        ) : (
          <div className="flex items-center gap-1 flex-wrap">
            {Array.from({ length: (habit.scale_max ?? 5) + 1 }, (_, i) => i).map((v) => (
              <button
                key={v}
                onClick={() => handleScaleChange(v)}
                disabled={isPending}
                className="w-7 h-7 rounded-lg text-xs font-orbitron font-medium transition-all duration-150 disabled:opacity-50"
                style={
                  value === v
                    ? {
                        backgroundColor: accentBg,
                        borderColor: accent,
                        border: "1px solid",
                        color: accent,
                      }
                    : {
                        backgroundColor: "var(--bg-card-hover)",
                        border: "1px solid var(--border)",
                        color: "var(--text-dim)",
                      }
                }
              >
                {v}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );

  if (variant === "bare") {
    return <div className="flex items-center gap-4 w-full">{inner}</div>;
  }

  return (
    <div
      className="card-base card-hover p-4 flex items-center gap-4"
      style={isDone ? { borderColor: accent, backgroundColor: accentBg } : {}}
    >
      {inner}
    </div>
  );
}
