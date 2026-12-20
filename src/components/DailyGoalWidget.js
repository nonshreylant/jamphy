"use client";

export default function DailyGoalWidget({ goalData, onEditGoal }) {
  const target = goalData?.target ?? 10;
  const completed = goalData?.completed ?? 0;
  const percentage = Math.min(Math.max(goalData?.percentage ?? 0, 0), 100);
  const streak = goalData?.streak ?? 0;
  const bestStreak = goalData?.bestStreak ?? 0;
  const isComplete = Boolean(goalData?.goalCompletedToday) || (target > 0 && completed >= target);
  const remaining = Math.max(0, target - completed);

  const ringRadius = 10;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - percentage / 100);

  return (
    <div className="relative group flex items-center shrink-0">
      {/* Desktop Unified Pill: Streak + Daily Goal */}
      <button
        type="button"
        onClick={onEditGoal}
        aria-label="Daily goal and streak"
        className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer"
      >
        {/* Streak Counter */}
        <span
          className={`flex items-center gap-1 text-[11px] font-semibold tabular-nums tracking-tight ${
            streak > 0 ? "text-amber-300" : "text-zinc-400"
          }`}
          title={`Daily goal streak: ${streak} ${streak === 1 ? "day" : "days"}`}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill={streak > 0 ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={streak > 0 ? "text-amber-400" : "text-zinc-500"}
          >
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
          </svg>
          <span>{streak}d</span>
        </span>

        <span className="w-px h-3.5 bg-white/10" />

        {/* Goal Progress */}
        <span className="text-[11px] text-zinc-400 font-medium tracking-wide hidden md:inline">
          Goal
        </span>

        <div className="w-20 lg:w-28 h-1.5 rounded-full bg-white/10 overflow-hidden relative">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isComplete ? "bg-emerald-400" : "bg-white"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <span
          className={`text-[11px] font-medium tabular-nums ${
            isComplete ? "text-emerald-400" : "text-zinc-200"
          }`}
        >
          {completed}/{target}
        </span>
      </button>

      {/* Mobile Compact Pill: Ring + Streak */}
      <button
        type="button"
        onClick={onEditGoal}
        aria-label="Daily goal progress and streak"
        className="flex sm:hidden items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 shrink-0 active:scale-95 transition"
      >
        <div className="relative w-6 h-6 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 24 24">
            <circle
              cx="12"
              cy="12"
              r={ringRadius}
              className="stroke-white/15"
              strokeWidth="2.2"
              fill="transparent"
            />
            <circle
              cx="12"
              cy="12"
              r={ringRadius}
              className={isComplete ? "stroke-emerald-400" : "stroke-white"}
              strokeWidth="2.2"
              fill="transparent"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
          {isComplete && (
            <svg
              width="9"
              height="9"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute text-emerald-400"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
        <span
          className={`flex items-center gap-0.5 text-[11px] font-semibold tabular-nums ${
            streak > 0 ? "text-amber-300" : "text-zinc-300"
          }`}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill={streak > 0 ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={streak > 0 ? "text-amber-400" : "text-zinc-500"}
          >
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
          </svg>
          {streak}
        </span>
      </button>

      {/* Desktop Hover Popover — aligned with Jamphy monochrome glass theme */}
      <div className="hidden sm:block absolute top-full left-1/2 -translate-x-1/2 pt-2.5 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-200 z-50 origin-top">
        <div className="w-64 bg-zinc-950/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-[0_16px_40px_rgba(0,0,0,0.65)] text-left">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
              Daily Goal
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                isComplete
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                  : "bg-white/[0.05] border-white/10 text-zinc-300"
              }`}
            >
              {isComplete ? "Completed" : `${remaining} left`}
            </span>
          </div>

          <div className="flex items-baseline justify-between mb-2">
            <div className="text-sm font-medium text-white tabular-nums">
              {completed} <span className="text-zinc-500 font-normal">/ {target} questions</span>
            </div>
            <span className="text-xs text-zinc-400 tabular-nums">
              {Math.round(percentage)}%
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-3.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isComplete ? "bg-emerald-400" : "bg-white"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-white/[0.04] border border-white/[0.07] mb-3">
            <div className="flex items-center gap-2">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill={streak > 0 ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={streak > 0 ? "text-amber-400" : "text-zinc-500"}
              >
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
              </svg>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-white tabular-nums">
                  {streak} {streak === 1 ? "day" : "days"} streak
                </div>
                <div className="text-[10px] text-zinc-500">
                  {bestStreak > 0 ? `Best: ${bestStreak}d` : "Hit today's goal to start"}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onEditGoal}
            className="w-full py-2 px-3 rounded-xl bg-white/[0.07] hover:bg-white hover:text-black border border-white/10 text-zinc-200 text-xs font-medium tracking-wide transition-all cursor-pointer"
          >
            Edit Daily Goal
          </button>
        </div>
      </div>
    </div>
  );
}
