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
      {/* Desktop Minimalist Inline Bar: Streak + Hairline Progress + Count */}
      <button
        type="button"
        onClick={onEditGoal}
        aria-label="Daily goal and streak"
        title={`Daily goal: ${completed}/${target} · Streak: ${streak}d (click to edit)`}
        className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-transparent hover:bg-white/[0.05] border border-white/[0.09] hover:border-white/20 transition-all duration-200 cursor-pointer"
      >
        {/* Quiet Streak Indicator */}
        <span
          className={`flex items-center gap-1 text-[11px] font-light tabular-nums tracking-wider ${
            streak > 0 ? "text-amber-300/90" : "text-zinc-500"
          }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill={streak > 0 ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={streak > 0 ? "text-amber-400/90" : "text-zinc-500"}
          >
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
          </svg>
          <span>{streak}d</span>
        </span>

        <span className="w-px h-3 bg-white/10" />

        {/* Hairline Progress Bar */}
        <div className="w-16 lg:w-24 h-[2px] rounded-full bg-white/15 overflow-hidden relative">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isComplete ? "bg-emerald-400" : "bg-white/90"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <span
          className={`text-[11px] font-light tabular-nums tracking-wider ${
            isComplete ? "text-emerald-400" : "text-zinc-300"
          }`}
        >
          {completed}
          <span className="text-zinc-500">/{target}</span>
        </span>
      </button>

      {/* Mobile Compact Pill: Ring + Streak */}
      <button
        type="button"
        onClick={onEditGoal}
        aria-label="Daily goal progress and streak"
        className="flex sm:hidden items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-transparent border border-white/[0.1] shrink-0 active:scale-95 transition"
      >
        <div className="relative w-5 h-5 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 24 24">
            <circle
              cx="12"
              cy="12"
              r={ringRadius}
              className="stroke-white/15"
              strokeWidth="2"
              fill="transparent"
            />
            <circle
              cx="12"
              cy="12"
              r={ringRadius}
              className={isComplete ? "stroke-emerald-400" : "stroke-white"}
              strokeWidth="2"
              fill="transparent"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
        </div>
        <span
          className={`text-[11px] font-light tabular-nums ${
            streak > 0 ? "text-amber-300/90" : "text-zinc-400"
          }`}
        >
          {streak}d
        </span>
      </button>

      {/* Slim Minimalist Hover Summary (no nested boxes, hairline dividers) */}
      <div className="hidden sm:block absolute top-full left-1/2 -translate-x-1/2 pt-2.5 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-150 z-50 origin-top">
        <div className="w-56 bg-zinc-950/95 backdrop-blur-2xl border border-white/10 rounded-2xl px-4 py-3.5 shadow-[0_16px_40px_rgba(0,0,0,0.7)] text-left space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
              Daily Goal
            </span>
            <span
              className={`text-[10px] font-light uppercase tracking-wider ${
                isComplete ? "text-emerald-400" : "text-zinc-400"
              }`}
            >
              {isComplete ? "Done" : `${remaining} left`}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between text-xs font-light tabular-nums">
              <span className="text-white">
                {completed} <span className="text-zinc-500">/ {target} Qs</span>
              </span>
              <span className="text-zinc-400">{Math.round(percentage)}%</span>
            </div>
            <div className="w-full h-[2px] rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  isComplete ? "bg-emerald-400" : "bg-white"
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.08] text-[11px] font-light tabular-nums">
            <span className="text-zinc-400">
              Streak{" "}
              <span className={streak > 0 ? "text-amber-300" : "text-zinc-300"}>
                {streak}d
              </span>
              {bestStreak > 0 && (
                <span className="text-zinc-600 ml-1.5">· Best {bestStreak}d</span>
              )}
            </span>
            <button
              type="button"
              onClick={onEditGoal}
              className="text-zinc-300 hover:text-white uppercase tracking-wider text-[10px] border-b border-white/30 hover:border-white transition cursor-pointer"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
