"use client";

import { useState, useTransition } from "react";
import { createTracker, updateTracker, deleteTracker } from "../../_actions/trackers";

export interface ManagedTracker {
  id: string;
  name: string;
  emoji: string | null;
  direction: "positive" | "negative";
}

export default function TrackersManager({ trackers }: { trackers: ManagedTracker[] }) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div>
      <div className="section-head">
        <span className="section-head__icon">📊</span>
        <span className="section-head__title">Your Trackers</span>
      </div>

      {/* Primary add action — at the top */}
      {!adding && (
        <button
          onClick={() => setAdding(true)}
          className="btn w-full mb-4"
        >
          + Add Tracker
        </button>
      )}

      {/* Inline add form */}
      {adding && (
        <div className="mb-4">
          <TrackerForm onClose={() => setAdding(false)} />
        </div>
      )}

      {/* Existing trackers */}
      {trackers.length === 0 && !adding ? (
        <p className="text-sm opacity-60 text-center py-6">
          No trackers yet. Click <strong>+ Add Tracker</strong> above to start.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {trackers.map((t) =>
            editingId === t.id ? (
              <TrackerForm
                key={t.id}
                tracker={t}
                onClose={() => setEditingId(null)}
              />
            ) : (
              <TrackerItem
                key={t.id}
                tracker={t}
                onEdit={() => setEditingId(t.id)}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}

function TrackerItem({ tracker, onEdit }: { tracker: ManagedTracker; onEdit: () => void }) {
  const isPositive = tracker.direction === "positive";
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
      <span style={{ fontSize: "1.5rem" }}>{tracker.emoji ?? "•"}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="font-bold truncate">{tracker.name}</div>
        <div className="font-mono text-xs uppercase opacity-60 mt-0.5">0–5 scale</div>
      </div>
      <span
        className="pill"
        style={{ background: isPositive ? "var(--c-lime)" : "var(--c-coral)" }}
      >
        {isPositive ? "↑ positive" : "↓ negative"}
      </span>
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

function TrackerForm({ tracker, onClose }: { tracker?: ManagedTracker; onClose: () => void }) {
  const isEdit = !!tracker;
  const [name, setName] = useState(tracker?.name ?? "");
  const [emoji, setEmoji] = useState(tracker?.emoji ?? "");
  const [direction, setDirection] = useState<"positive" | "negative">(tracker?.direction ?? "positive");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fd = new FormData();
    fd.set("name", name);
    fd.set("emoji", emoji);
    fd.set("direction", direction);
    startTransition(async () => {
      try {
        if (isEdit) await updateTracker(tracker!.id, fd);
        else await createTracker(fd);
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Save failed.");
      }
    });
  }

  function handleDelete() {
    if (!isEdit) return;
    if (!confirm(`Delete tracker "${tracker!.name}" and all its values? This cannot be undone.`)) return;
    startTransition(async () => {
      await deleteTracker(tracker!.id);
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
            placeholder="😊"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            maxLength={4}
          />
        </div>
        <div className="field flex-1">
          <label className="field__label">Name</label>
          <input
            className="input"
            placeholder="e.g. Mood, Stress, Energy"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
            autoFocus
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label">Direction</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDirection("positive")}
            className={`btn flex-1${direction === "positive" ? " btn--lime" : ""}`}
            style={{ padding: "10px 12px", fontSize: "0.85rem" }}
          >
            ↑ Positive (high = good)
          </button>
          <button
            type="button"
            onClick={() => setDirection("negative")}
            className={`btn flex-1${direction === "negative" ? " btn--coral" : ""}`}
            style={{ padding: "10px 12px", fontSize: "0.85rem" }}
          >
            ↓ Negative (low = good)
          </button>
        </div>
        <p className="text-xs opacity-60 mt-1">
          Mood, energy → positive. Stress, headache → negative.
        </p>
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
          {isPending ? "Saving…" : isEdit ? "Save" : "Add tracker"}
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
            title="Delete this tracker and all its values"
          >
            🗑
          </button>
        )}
      </div>
    </form>
  );
}
