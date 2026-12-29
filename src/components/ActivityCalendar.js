"use client";

import { useMemo, useState } from "react";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function toISTDateStr(date) {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function formatReadableDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function ActivityCalendar({ heatmap = [] }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  const { weeks, monthMarkers, totalSolved, activeDays } = useMemo(() => {
    const countMap = new Map();
    for (const h of heatmap || []) {
      if (h?.date) countMap.set(h.date, Number(h.count) || 0);
    }

    // Anchor on today in IST so cell dates match the backend's IST date bucketing
    const todayStr = toISTDateStr(new Date());
    const [ty, tm, td] = todayStr.split("-").map(Number);
    const todayUTC = new Date(Date.UTC(ty, tm - 1, td, 12, 0, 0));
    const todayDow = todayUTC.getUTCDay(); // 0 = Sun .. 6 = Sat

    // Show 13 full weeks (current week + 12 previous weeks = 85..91 days aligned Sun..Sat)
    const numWeeks = 13;
    const startUTC = new Date(todayUTC);
    startUTC.setUTCDate(todayUTC.getUTCDate() - ((numWeeks - 1) * 7 + todayDow));

    const weekCols = [];
    const markers = [];
    let lastMonth = -1;
    let total = 0;
    let active = 0;

    for (let w = 0; w < numWeeks; w++) {
      const col = [];
      for (let dow = 0; dow < 7; dow++) {
        const cellDate = new Date(startUTC);
        cellDate.setUTCDate(startUTC.getUTCDate() + w * 7 + dow);
        const isFuture = cellDate > todayUTC;
        const y = cellDate.getUTCFullYear();
        const m = cellDate.getUTCMonth();
        const d = cellDate.getUTCDate();
        const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const count = isFuture ? 0 : countMap.get(dateStr) || 0;

        if (!isFuture) {
          total += count;
          if (count > 0) active += 1;
        }

        // Place month label above the first week containing the 1st of a month (or week 0)
        if ((w === 0 && dow === 0) || (d === 1 && m !== lastMonth)) {
          if (m !== lastMonth) {
            markers.push({ weekIndex: w, label: MONTH_NAMES[m] });
            lastMonth = m;
          }
        }

        col.push({ dateStr, count, isFuture, dow });
      }
      weekCols.push(col);
    }

    // Avoid overlapping labels if week 0 and week 1 both got a marker
    const cleanMarkers = markers.filter((mk, idx) => {
      if (idx === 0 && markers[1] && markers[1].weekIndex - mk.weekIndex <= 1) {
        return false;
      }
      return true;
    });

    return {
      weeks: weekCols,
      monthMarkers: cleanMarkers,
      totalSolved: total,
      activeDays: active,
    };
  }, [heatmap]);

  const getCellClass = (cell) => {
    if (cell.isFuture) return "bg-transparent border border-transparent";
    if (cell.count === 0) return "bg-white/[0.04] border border-white/[0.07] hover:border-white/30";
    if (cell.count <= 5) return "bg-white/25 border border-white/25 hover:border-white/60";
    if (cell.count <= 15) return "bg-white/55 border border-white/55 hover:border-white";
    return "bg-white border border-white shadow-[0_0_8px_rgba(255,255,255,0.3)]";
  };

  return (
    <div className="space-y-5">
      {/* Header + Live Hover Readout */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div>
          <h3 className="text-xl font-light tracking-wide text-white">Activity Calendar</h3>
          <p className="text-xs font-light text-zinc-500 mt-1 tabular-nums">
            Last 90 days · {totalSolved} {totalSolved === 1 ? "question" : "questions"} across{" "}
            {activeDays} active {activeDays === 1 ? "day" : "days"}
          </p>
        </div>
        <div className="text-xs font-light text-zinc-400 tabular-nums min-h-[18px]">
          {hoveredCell ? (
            <span>
              <span className="text-white">
                {hoveredCell.count} {hoveredCell.count === 1 ? "question" : "questions"}
              </span>{" "}
              on {formatReadableDate(hoveredCell.dateStr)}
            </span>
          ) : (
            <span className="text-zinc-600">Hover a day for details</span>
          )}
        </div>
      </div>

      {/* Calendar Grid with Month Headers & Weekday Axis */}
      <div className="overflow-x-auto max-w-full pb-2">
        <div className="inline-flex flex-col gap-2">
          {/* Month labels row */}
          <div className="flex items-center">
            <div className="w-8 shrink-0" />
            <div className="flex gap-1.5 relative h-4">
              {weeks.map((_, wIdx) => {
                const marker = monthMarkers.find((m) => m.weekIndex === wIdx);
                return (
                  <div key={wIdx} className="w-[14px] relative">
                    {marker && (
                      <span className="absolute left-0 top-0 text-[10px] font-light uppercase tracking-wider text-zinc-500 whitespace-nowrap">
                        {marker.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekday labels + Week columns */}
          <div className="flex items-start">
            {/* Weekday labels (Mon, Wed, Fri) */}
            <div className="w-8 shrink-0 flex flex-col gap-1.5 pr-2 text-right">
              {DAY_LABELS.map((day, idx) => (
                <div
                  key={day}
                  className="h-[14px] leading-[14px] text-[10px] font-light text-zinc-500"
                >
                  {idx === 1 || idx === 3 || idx === 5 ? day : ""}
                </div>
              ))}
            </div>

            {/* 13 Week columns (each column = 1 week, Sun -> Sat) */}
            <div className="flex gap-1.5">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1.5">
                  {week.map((cell) => (
                    <div
                      key={cell.dateStr}
                      onMouseEnter={() => !cell.isFuture && setHoveredCell(cell)}
                      onMouseLeave={() => setHoveredCell(null)}
                      title={
                        cell.isFuture
                          ? ""
                          : `${formatReadableDate(cell.dateStr)}: ${cell.count} ${
                              cell.count === 1 ? "question" : "questions"
                            }`
                      }
                      className={`w-[14px] h-[14px] rounded-[3px] transition-colors ${getCellClass(cell)}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-[11px] text-zinc-500 font-light">
        <span className="text-zinc-600">Each column = 1 week · Each square = 1 day</span>
        <div className="flex items-center gap-1.5 tracking-widest uppercase text-[10px]">
          <span>Less</span>
          <div className="w-[11px] h-[11px] rounded-[2px] bg-white/[0.04] border border-white/[0.07]" />
          <div className="w-[11px] h-[11px] rounded-[2px] bg-white/25 border border-white/25" />
          <div className="w-[11px] h-[11px] rounded-[2px] bg-white/55 border border-white/55" />
          <div className="w-[11px] h-[11px] rounded-[2px] bg-white border border-white" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
