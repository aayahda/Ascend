"use client";

import { useState, useTransition } from "react";
import { saveTop3, togglePriority } from "../_actions/today";

interface Priority {
  id: string;
  slot: number;
  text: string;
  completed: boolean;
}

interface Top3EditorProps {
  date: string;
  priorities: Priority[];
  /** "today" or "tomorrow" — "tomorrow" hides the toggle (you can't tick what hasn't happened) */
  mode?: "today" | "tomorrow";
}

export default function Top3Editor({ date, priorities, mode = "today" }: Top3EditorProps) {
  const [editing, setEditing] = useState(priorities.length === 0);

  if (editing) {
    return <Top3Form date={date} priorities={priorities} onClose={() => setEditing(false)} />;
  }

  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3].map((slot) => {
        const p = priorities.find((pp) => pp.slot === slot);
        if (!p) {
          return (
            <button
              key={slot}
              onClick={() => setEditing(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: 16,
                background: "var(--paper)",
                border: "3px dashed var(--ink)",
                cursor: "pointer",
                opacity: 0.5,
                fontWeight: 600,
              }}
            >
              + add a {slot === 1 ? "first" : slot === 2 ? "second" : "third"} priority
            </button>
          );
        }
        return (
          <PriorityRow
            key={p.id}
            priority={p}
            interactive={mode === "today"}
          />
        );
      })}

      <button
        type="button"
        onClick={() => setEditing(true)}
        className="btn btn--lavender mt-2 w-full"
      >
        ✏️ Edit Top 3
      </button>
    </div>
  );
}

function PriorityRow({ priority, interactive }: { priority: Priority; interactive: boolean }) {
  const [optimisticDone, setDone] = useState(priority.completed);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    if (!interactive) return;
    setDone((v) => !v);
    startTransition(() => togglePriority(priority.id));
  }

  return (
    <div
      onClick={handleToggle}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: 16,
        background: "var(--paper)",
        border: "3px solid var(--ink)",
        boxShadow: "var(--shadow-sm)",
        cursor: interactive ? "pointer" : "default",
        opacity: isPending ? 0.7 : 1,
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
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
      <div
        style={{
          flex: 1,
          fontWeight: 600,
          textDecoration: optimisticDone ? "line-through" : "none",
          opacity: optimisticDone ? 0.55 : 1,
        }}
      >
        {priority.text}
      </div>
    </div>
  );
}

function Top3Form({
  date,
  priorities,
  onClose,
}: {
  date: string;
  priorities: Priority[];
  onClose: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [vals, setVals] = useState<[string, string, string]>([
    priorities.find((p) => p.slot === 1)?.text ?? "",
    priorities.find((p) => p.slot === 2)?.text ?? "",
    priorities.find((p) => p.slot === 3)?.text ?? "",
  ]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Require at least one non-empty priority
    const anyText = vals.some((v) => v.trim().length > 0);
    if (!anyText) {
      setError("Type at least one priority before saving.");
      return;
    }

    startTransition(async () => {
      try {
        await saveTop3(date, vals);
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Save failed.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <input
          key={i}
          className="input"
          placeholder={`Priority ${i + 1}`}
          value={vals[i]}
          onChange={(e) =>
            setVals((cur) => {
              const next = [...cur] as [string, string, string];
              next[i] = e.target.value;
              return next;
            })
          }
          maxLength={120}
        />
      ))}

      {error && (
        <p
          className="font-mono text-sm font-bold p-3"
          style={{ background: "var(--c-coral)", border: "2px solid var(--ink)" }}
        >
          {error}
        </p>
      )}

      <div className="flex gap-2 mt-2">
        <button type="submit" disabled={isPending} className="btn btn--ink flex-1">
          {isPending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onClose} className="btn">
          Cancel
        </button>
      </div>
    </form>
  );
}
