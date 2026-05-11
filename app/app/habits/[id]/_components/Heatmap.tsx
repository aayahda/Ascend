"use client";

import { useEffect, useRef } from "react";
import { format, parseISO, addDays, subDays, startOfWeek, isAfter } from "date-fns";

interface HeatmapProps {
  completedDates: Set<string>;
  todayStr: string;
}

const CELL = 12;
const GAP = 3;
const WEEKS = 53;

export default function Heatmap({ completedDates, todayStr }: HeatmapProps) {
  const today = parseISO(todayStr);
  // 53 weeks × 7 days, ending the week of today, weeks start Sunday
  const gridStart = startOfWeek(subDays(today, 7 * (WEEKS - 1)), { weekStartsOn: 0 });

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, []);

  const columns: { date: Date; dateStr: string; done: boolean; future: boolean; isToday: boolean }[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(gridStart, w * 7 + d);
      const dateStr = format(date, "yyyy-MM-dd");
      days.push({
        date,
        dateStr,
        done: completedDates.has(dateStr),
        future: isAfter(date, today),
        isToday: dateStr === todayStr,
      });
    }
    columns.push(days);
  }

  // Month labels: place at the first column where the month begins
  const monthLabels: { col: number; label: string }[] = [];
  columns.forEach((week, colIdx) => {
    const first = week[0];
    const prev = columns[colIdx - 1]?.[0]?.date;
    if (!prev || prev.getMonth() !== first.date.getMonth()) {
      const last = monthLabels[monthLabels.length - 1];
      if (!last || colIdx - last.col >= 2) {
        monthLabels.push({ col: colIdx, label: format(first.date, "MMM") });
      }
    }
  });

  const labelColWidth = 28;
  const totalWidth = labelColWidth + GAP + WEEKS * (CELL + GAP) - GAP;
  const dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""]; // GitHub-style sparse labels

  return (
    <div ref={scrollRef} className="overflow-x-auto pb-2">
      <div style={{ width: totalWidth, minWidth: totalWidth }}>
        {/* Month labels */}
        <div className="flex text-[10px] font-bold mb-1" style={{ paddingLeft: labelColWidth + GAP }}>
          {columns.map((_, colIdx) => {
            const ml = monthLabels.find((m) => m.col === colIdx);
            return (
              <div key={colIdx} style={{ width: CELL + GAP, flexShrink: 0 }} className="opacity-60">
                {ml?.label ?? ""}
              </div>
            );
          })}
        </div>

        {/* Grid */}
        <div className="flex" style={{ gap: GAP }}>
          {/* Day-of-week labels */}
          <div className="flex flex-col shrink-0" style={{ gap: GAP, width: labelColWidth }}>
            {dayLabels.map((label, i) => (
              <div
                key={i}
                className="text-[10px] flex items-center justify-end pr-1 opacity-55"
                style={{ height: CELL }}
              >
                {label}
              </div>
            ))}
          </div>

          {/* Week columns */}
          {columns.map((week, colIdx) => (
            <div key={colIdx} className="flex flex-col shrink-0" style={{ gap: GAP }}>
              {week.map((day) => (
                <div
                  key={day.dateStr}
                  title={`${format(day.date, "MMM d, yyyy")}${day.done ? " — done" : ""}`}
                  style={{
                    width: CELL,
                    height: CELL,
                    background: day.future
                      ? "transparent"
                      : day.done
                      ? "#2d7a18"
                      : "rgba(0,0,0,0.06)",
                    border: day.isToday
                      ? "2px solid var(--ink)"
                      : "1px solid rgba(0,0,0,0.18)",
                    boxSizing: "border-box",
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 mt-3 justify-end text-[10px] opacity-60">
          <span>less</span>
          <div style={{ width: CELL, height: CELL, background: "rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.18)" }} />
          <div style={{ width: CELL, height: CELL, background: "#d4f0a8", border: "1px solid rgba(0,0,0,0.18)" }} />
          <div style={{ width: CELL, height: CELL, background: "#a8d96b", border: "1px solid rgba(0,0,0,0.18)" }} />
          <div style={{ width: CELL, height: CELL, background: "#5fb333", border: "1px solid rgba(0,0,0,0.18)" }} />
          <div style={{ width: CELL, height: CELL, background: "#2d7a18", border: "1px solid rgba(0,0,0,0.18)" }} />
          <span>more</span>
        </div>
      </div>
    </div>
  );
}
