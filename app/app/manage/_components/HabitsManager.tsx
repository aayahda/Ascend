"use client";

import { useState, useTransition } from "react";
import { createHabit, updateHabit, deleteHabit } from "../../_actions/habits";

export interface ManagedHabit {
  id: string;
  name: string;
  emoji: string | null;
  color: string | null;
  recurrence: string;
}

const COLORS = ["yellow", "pink", "coral", "mint", "sky", "lavender", "lime"] as const;
const RECURRENCES = ["daily", "weekly", "monthly"] as const;

export default function HabitsManager({ habits }: { habits: ManagedHabit[] }) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div>
      <div className="section-head">
        <span className="section-head__icon">🌱</span>
        <span className="section-head__title">Your Habits</span>
      </div>

      {/* Primary add action — at the top */}
      {!adding && (
        <button
          onClick={() => setAdding(true)}
          className="btn w-full mb-4"
        >
          + Add Habit
        </button>
      )}

      {/* Inline add form */}
      {adding && (
        <div className="mb-4">
          <HabitForm onClose={() => setAdding(false)} />
        </div>
      )}

      {/* Existing habits */}
      {habits.length === 0 && !adding ? (
        <p className="text-sm opacity-60 text-center py-6">
          No habits yet. Click <strong>+ Add Habit</strong> above to start.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {habits.map((h) =>
            editingId === h.id ? (
              <HabitForm
                key={h.id}
                habit={h}
                onClose={() => setEditingId(null)}
              />
            ) : (
              <HabitItem
                key={h.id}
                habit={h}
                onEdit={() => setEditingId(h.id)}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}

function HabitItem({ habit, onEdit }: { habit: ManagedHabit; onEdit: () => void }) {
  const colorVar = `var(--c-${habit.color ?? "yellow"})`;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        background: "var(--paper)",
        border: "3px solid var(--ink)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <span
        style={{
          width: 36,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colorVar,
          border: "2px solid var(--ink)",
          fontSize: "1.2rem",
        }}
      >
        {habit.emoji ?? "•"}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="font-bold truncate">{habit.name}</div>
        <div className="font-mono text-xs uppercase opacity-60 mt-0.5">{habit.recurrence}</div>
      </div>
      <button
        onClick={onEdit}
        className="btn"
        style={{ padding: "6px 12px", fontSize: "0.8rem" }}
      >
        Edit
      </button>
    </div>
  );
}

function HabitForm({ habit, onClose }: { habit?: ManagedHabit; onClose: () => void }) {
  const isEdit = !!habit;
  const [name, setName] = useState(habit?.name ?? "");
  const [emoji, setEmoji] = useState(habit?.emoji ?? "");
  const [color, setColor] = useState((habit?.color as (typeof COLORS)[number]) ?? "yellow");
  const [recurrence, setRecurrence] = useState(
    (habit?.recurrence as (typeof RECURRENCES)[number]) ?? "daily"
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fd = new FormData();
    fd.set("name", name);
    fd.set("emoji", emoji);
    fd.set("color", color);
    fd.set("recurrence", recurrence);

    startTransition(async () => {
      try {
        if (isEdit) await updateHabit(habit!.id, fd);
        else await createHabit(fd);
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Save failed.");
      }
    });
  }

  function handleDelete() {
    if (!isEdit) return;
    if (!confirm(`Delete habit "${habit!.name}" and all its logs? This cannot be undone.`)) return;
    startTransition(async () => {
      await deleteHabit(habit!.id);
      onClose();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: "var(--paper)",
        border: "3px solid var(--ink)",
        boxShadow: "var(--shadow-md)",
        padding: 20,
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex gap-3">
        <div className="field" style={{ width: 80 }}>
          <label className="field__label">Emoji</label>
          <input
            className="input text-center"
            placeholder="💧"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            maxLength={4}
          />
        </div>
        <div className="field flex-1">
          <label className="field__label">Name</label>
          <input
            className="input"
            placeholder="e.g. Water (8 cups)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
            autoFocus
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label">Color</label>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{
                width: 36,
                height: 36,
                background: `var(--c-${c})`,
                border: "3px solid var(--ink)",
                cursor: "pointer",
                boxShadow: color === c ? "3px 3px 0 0 var(--ink)" : "none",
                transform: color === c ? "translate(-1px, -1px)" : "none",
              }}
              aria-label={c}
            />
          ))}
        </div>
      </div>

      <div className="field">
        <label className="field__label">Recurrence</label>
        <div className="flex gap-2">
          {RECURRENCES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRecurrence(r)}
              className={`btn flex-1${recurrence === r ? " btn--yellow" : ""}`}
              style={{ padding: "10px 12px", fontSize: "0.85rem" }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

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
          {isPending ? "Saving…" : isEdit ? "Save" : "Add habit"}
        </button>
        <button type="button" onClick={onClose} className="btn">
          Cancel
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={handleDelete}
            className="btn btn--coral"
            disabled={isPending}
            title="Delete this habit and all its logs"
          >
            🗑
          </button>
        )}
      </div>
    </form>
  );
}
