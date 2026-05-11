"use client";

import { useState, useTransition } from "react";
import { setTrackerValue } from "../_actions/today";

interface TrackerRowProps {
  tracker: { id: string; name: string; emoji: string | null; direction: "positive" | "negative" };
  value: number | null;
}

export default function TrackerRow({ tracker, value }: TrackerRowProps) {
  const [optimisticValue, setOptimistic] = useState<number | null>(value);
  const [isPending, startTransition] = useTransition();

  function handlePick(v: number) {
    setOptimistic(v);
    startTransition(() => setTrackerValue(tracker.id, v));
  }

  return (
    <div
      style={{
        background: "var(--paper)",
        border: "3px solid var(--ink)",
        boxShadow: "var(--shadow-sm)",
        padding: 16,
        opacity: isPending ? 0.85 : 1,
      }}
    >
      <div className="flex justify-between items-center mb-3">
        <span className="font-bold">
          {tracker.emoji ? `${tracker.emoji} ` : ""}
          {tracker.name}
        </span>
        <span className="font-mono text-sm font-bold">
          {optimisticValue ?? "—"}/5
          {tracker.direction === "negative" ? " ↓" : ""}
        </span>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {[0, 1, 2, 3, 4, 5].map((v) => {
          const active = optimisticValue === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => handlePick(v)}
              style={{
                height: 32,
                border: "2px solid var(--ink)",
                background: dotColor(v, active, tracker.direction),
                cursor: "pointer",
                fontWeight: 700,
                fontSize: "0.85rem",
              }}
            >
              {v}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function dotColor(v: number, active: boolean, direction: "positive" | "negative"): string {
  if (!active) return "var(--paper)";
  if (direction === "positive") {
    if (v <= 1) return "var(--c-coral)";
    if (v === 2) return "var(--c-yellow)";
    return "var(--c-lime)"; // 3, 4, 5
  }
  // negative — high = bad, low = good
  if (v <= 1) return "var(--c-lime)";
  if (v === 2) return "var(--c-yellow)";
  return "var(--c-coral)";
}
