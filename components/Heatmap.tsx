"use client";

import { useEffect, useRef } from "react";
import { format, startOfWeek, addDays, subWeeks, isSameDay } from "date-fns";
import type { Entry, HabitPolarity } from "@/types";

interface HeatmapProps {
  entries: Entry[];
  polarity: HabitPolarity;
  weeks?: number;
  scaleMax?: number;
  onCellClick?: (date: string, existingEntry?: Entry) => void;
  highlightDate?: string;
}

const POSITIVE_RAMP = ["#3d2d6b", "#6d4fc7", "#8b5cf6", "#a78bfa"];
const NEGATIVE_RAMP = ["#4a1a2e", "#9f1239", "#e11d48", "#fb7185"];

// GitHub uses Mon/Wed/Fri labels (indices 1, 3, 5 in Mon-first grid)
// We use Sun-first so: Mon=1, Wed=3, Fri=5
const DAY_LABEL_INDICES = new Map([
  [1, "Mon"],
  [3, "Wed"],
  [5, "Fri"],
]);

const CELL = 12;   // px — cell size
const GAP  = 3;    // px — gap between cells

function getCellColor(value: number | undefined, polarity: HabitPolarity, scaleMax: number): string {
  if (value === undefined || value === 0) return "";
  const ramp = polarity === "positive" ? POSITIVE_RAMP : NEGATIVE_RAMP;
  const normalized = Math.min(value / scaleMax, 1);
  const idx = Math.min(Math.floor(normalized * ramp.length), ramp.length - 1);
  return ramp[idx];
}

export default function Heatmap({
  entries,
  polarity,
  weeks = 52,
  scaleMax = 1,
  onCellClick,
  highlightDate,
}: HeatmapProps) {
  const today = new Date();
  const gridStart = startOfWeek(subWeeks(today, weeks - 1), { weekStartsOn: 0 });

  const entryMap = new Map<string, Entry>();
  entries.forEach((e) => entryMap.set(e.date, e));

  // Build week columns
  const columns: Date[][] = Array.from({ length: weeks }, (_, w) => {
    const weekStart = addDays(gridStart, w * 7);
    return Array.from({ length: 7 }, (_, d) => addDays(weekStart, d));
  });

  // Month label positions — place label at the first column where month begins
  const monthLabels: { col: number; label: string }[] = [];
  columns.forEach((week, colIdx) => {
    const first = week[0];
    const prev = columns[colIdx - 1]?.[0];
    if (!prev || prev.getMonth() !== first.getMonth()) {
      // Don't render if too close to previous label (< 2 cols gap)
      const last = monthLabels[monthLabels.length - 1];
      if (!last || colIdx - last.col >= 2) {
        monthLabels.push({ col: colIdx, label: format(first, "MMM") });
      }
    }
  });

  const dayLabelWidth = 28; // px
  const totalWidth = dayLabelWidth + GAP + columns.length * (CELL + GAP) - GAP;

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Scroll to the right edge so today's column (and the current month) are visible
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, []);

  return (
    <div ref={scrollRef} className="overflow-x-auto pb-1">
      <div style={{ width: totalWidth, minWidth: totalWidth }}>

        {/* Month labels row */}
        <div
          className="flex text-[10px] font-medium mb-1"
          style={{ paddingLeft: dayLabelWidth + GAP }}
        >
          {columns.map((_, colIdx) => {
            const ml = monthLabels.find((m) => m.col === colIdx);
            return (
              <div
                key={colIdx}
                style={{ width: CELL + GAP, flexShrink: 0 }}
                className="text-text-dim"
              >
                {ml ? ml.label : ""}
              </div>
            );
          })}
        </div>

        {/* Grid */}
        <div className="flex" style={{ gap: GAP }}>
          {/* Day-of-week labels */}
          <div
            className="flex flex-col shrink-0"
            style={{ gap: GAP, width: dayLabelWidth }}
          >
            {Array.from({ length: 7 }, (_, i) => (
              <div
                key={i}
                className="text-[10px] text-text-dim flex items-center justify-end pr-1"
                style={{ height: CELL }}
              >
                {DAY_LABEL_INDICES.get(i) ?? ""}
              </div>
            ))}
          </div>

          {/* Week columns */}
          {columns.map((week, colIdx) => (
            <div
              key={colIdx}
              className="flex flex-col shrink-0"
              style={{ gap: GAP }}
            >
              {week.map((day) => {
                const dateStr = format(day, "yyyy-MM-dd");
                const entry = entryMap.get(dateStr);
                const isToday = isSameDay(day, today);
                const isFuture = day > today;
                const isSelected = highlightDate === dateStr;
                const fill = isFuture ? "" : getCellColor(entry?.value, polarity, scaleMax);

                return (
                  <button
                    key={dateStr}
                    onClick={() => !isFuture && onCellClick?.(dateStr, entry)}
                    disabled={isFuture || !onCellClick}
                    title={
                      isFuture
                        ? format(day, "MMM d, yyyy")
                        : `${format(day, "MMM d, yyyy")}${entry?.value ? ` — ${entry.value}` : " — no entry"}`
                    }
                    style={{
                      width: CELL,
                      height: CELL,
                      borderRadius: 2,
                      flexShrink: 0,
                      backgroundColor: fill || "var(--bg-card-hover)",
                      outline: isSelected
                        ? "2px solid var(--violet-300)"
                        : isToday
                        ? "1.5px solid var(--violet-400)"
                        : "1px solid rgba(255,255,255,0.06)",
                      outlineOffset: isSelected || isToday ? "1px" : "0px",
                      boxShadow:
                        isSelected
                          ? "0 0 10px rgb(196 181 253 / 0.7)"
                          : isToday
                          ? "0 0 6px rgb(167 139 250 / 0.45)"
                          : undefined,
                      cursor: isFuture || !onCellClick ? "default" : "pointer",
                      transition: "opacity 0.1s",
                    }}
                    onMouseEnter={e => { if (!isFuture) (e.currentTarget as HTMLButtonElement).style.opacity = "0.8"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 mt-3" style={{ paddingLeft: dayLabelWidth + GAP }}>
          <span className="text-[10px] text-text-dim mr-0.5">Less</span>
          <div
            className="rounded-sm"
            style={{ width: CELL, height: CELL, backgroundColor: "var(--bg-card-hover)", outline: "1px solid rgba(255,255,255,0.06)" }}
          />
          {(polarity === "positive" ? POSITIVE_RAMP : NEGATIVE_RAMP).map((color, i) => (
            <div
              key={i}
              className="rounded-sm"
              style={{ width: CELL, height: CELL, backgroundColor: color }}
            />
          ))}
          <span className="text-[10px] text-text-dim ml-0.5">More</span>
        </div>

      </div>
    </div>
  );
}
