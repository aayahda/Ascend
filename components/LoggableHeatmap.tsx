"use client";

import { useState, useTransition } from "react";
import { format } from "date-fns";
import Heatmap from "./Heatmap";
import { logEntry, deleteEntry } from "@/app/entries/actions";
import type { Entry, Habit } from "@/types";

interface LoggableHeatmapProps {
  habit: Habit;
  entries: Entry[];
  weeks?: number;
}

export default function LoggableHeatmap({ habit, entries, weeks = 52 }: LoggableHeatmapProps) {
  const [openDate, setOpenDate] = useState<string | null>(null);
  const [value, setValue] = useState<number>(0);
  const [note, setNote] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const scaleMax = habit.type === "scale" ? habit.scale_max ?? 5 : 1;
  const accent = habit.polarity === "positive" ? "var(--violet-400)" : "var(--rose-400)";
  const existing = openDate ? entries.find((e) => e.date === openDate) : null;

  function handleCellClick(date: string) {
    const e = entries.find((en) => en.date === date);
    setValue(e?.value ?? 0);
    setNote(e?.note ?? "");
    setOpenDate(date);
  }

  function close() {
    setOpenDate(null);
  }

  function handleSave() {
    if (!openDate) return;
    startTransition(async () => {
      await logEntry(habit.id, openDate, value, note || undefined);
      close();
    });
  }

  function handleDelete() {
    if (!existing) return;
    startTransition(async () => {
      await deleteEntry(existing.id, habit.id);
      close();
    });
  }

  return (
    <>
      <Heatmap
        entries={entries}
        polarity={habit.polarity}
        weeks={weeks}
        scaleMax={scaleMax}
        onCellClick={handleCellClick}
        highlightDate={openDate ?? undefined}
      />

      {openDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: "rgba(10, 6, 24, 0.75)", backdropFilter: "blur(4px)" }}
          onClick={close}
        >
          <div
            className="card-base w-full max-w-sm p-6 space-y-4"
            style={{ boxShadow: "0 0 60px rgb(139 92 246 / 0.25)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs text-text-dim uppercase tracking-wider font-orbitron">
                {habit.name}
              </p>
              <p className="text-sm font-medium text-text-primary mt-1">
                {format(new Date(openDate + "T00:00:00"), "EEEE, MMMM d yyyy")}
              </p>
            </div>

            {habit.type === "binary" ? (
              <div>
                <p className="text-xs text-text-muted mb-2">Did you complete this?</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setValue(0)}
                    className="flex-1 py-3 rounded-xl text-sm font-medium border transition-all"
                    style={
                      value === 0
                        ? { borderColor: "var(--border-glow)", color: "var(--text-muted)", backgroundColor: "var(--bg-card-hover)" }
                        : { borderColor: "var(--border)", color: "var(--text-dim)", backgroundColor: "var(--bg-card-hover)" }
                    }
                  >
                    Not done
                  </button>
                  <button
                    onClick={() => setValue(1)}
                    className="flex-1 py-3 rounded-xl text-sm font-medium border transition-all"
                    style={
                      value === 1
                        ? { borderColor: accent, color: accent, backgroundColor: "rgba(139,92,246,0.12)" }
                        : { borderColor: "var(--border)", color: "var(--text-dim)", backgroundColor: "var(--bg-card-hover)" }
                    }
                  >
                    Done ✓
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xs text-text-muted mb-2">
                  Value (0–{scaleMax})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: scaleMax + 1 }, (_, i) => i).map((v) => (
                    <button
                      key={v}
                      onClick={() => setValue(v)}
                      className="w-10 h-10 rounded-lg text-sm font-orbitron font-medium border transition-all"
                      style={
                        value === v
                          ? { borderColor: accent, color: accent, backgroundColor: "rgba(139,92,246,0.12)" }
                          : { borderColor: "var(--border)", color: "var(--text-dim)", backgroundColor: "var(--bg-card-hover)" }
                      }
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-text-muted mb-1">Note (optional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any context..."
                className="w-full rounded-xl px-3 py-2 text-sm bg-bg-card-hover border border-[var(--border)] text-text-primary placeholder:text-text-dim focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSave}
                disabled={isPending}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition-colors disabled:opacity-50"
                style={{ boxShadow: "0 0 16px rgb(139 92 246 / 0.3)" }}
              >
                {existing ? "Update" : "Save"}
              </button>
              {existing && (
                <button
                  onClick={handleDelete}
                  disabled={isPending}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium border border-rose-600/60 text-rose-400 hover:bg-rose-600/10 transition-colors disabled:opacity-50"
                >
                  Delete
                </button>
              )}
              <button
                onClick={close}
                disabled={isPending}
                className="px-4 py-2.5 rounded-xl text-sm font-medium border border-[var(--border)] text-text-muted hover:border-[var(--border-glow)] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
