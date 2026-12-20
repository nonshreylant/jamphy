"use client";

import { useState } from "react";

const PRESETS = [5, 10, 15, 20, 30];

export default function GoalSettingsModal({
  currentTarget = 10,
  streak = 0,
  bestStreak = 0,
  completed = 0,
  onClose,
  onSave,
}) {
  const [targetInput, setTargetInput] = useState(String(currentTarget || 10));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const parsedTarget = Number.parseInt(targetInput, 10);
  const isValid = Number.isInteger(parsedTarget) && parsedTarget >= 1 && parsedTarget <= 200;

  const handleSave = async () => {
    if (!isValid) {
      setError("Enter a number between 1 and 200.");
      return;
    }
    setError("");
    setIsSaving(true);
    try {
      const res = await fetch("/api/goals/today", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetQuestions: parsedTarget }),
      });
      if (res.ok) {
        const updated = await res.json();
        onSave(parsedTarget, updated);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not save goal.");
      }
    } catch (err) {
      console.error("Failed to save goal:", err);
      setError("Network error. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="bg-zinc-950/95 backdrop-blur-2xl border border-white/10 rounded-[28px] p-6 sm:p-7 w-full max-w-sm shadow-[0_24px_64px_rgba(0,0,0,0.75)] relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close daily goal modal"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1.5">
          Daily Practice
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
          Daily Goal
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-5">
          Hit your daily target every day to build and keep your streak alive.
        </p>

        {/* Current Streak & Today's Progress Summary */}
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
              Goal Streak
            </div>
            <div className="flex items-center gap-1.5 text-lg font-bold text-white tabular-nums">
              <svg
                width="16"
                height="16"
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
            </div>
            {bestStreak > 0 && (
              <div className="text-[10px] text-zinc-500 mt-0.5">Best: {bestStreak}d</div>
            )}
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
              Done Today
            </div>
            <div className="text-lg font-bold text-white tabular-nums">
              {completed}
              <span className="text-xs font-normal text-zinc-500"> / {isValid ? parsedTarget : currentTarget}</span>
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5">
              {completed >= (isValid ? parsedTarget : currentTarget)
                ? "Goal reached"
                : `${Math.max(0, (isValid ? parsedTarget : currentTarget) - completed)} remaining`}
            </div>
          </div>
        </div>

        {/* Target Input */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between bg-white/[0.04] px-4 py-3 rounded-2xl border border-white/10">
            <label htmlFor="daily-goal-input" className="text-sm text-zinc-300 font-medium">
              Questions / day
            </label>
            <input
              id="daily-goal-input"
              type="text"
              inputMode="numeric"
              value={targetInput}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 3);
                setTargetInput(digits);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && isValid && !isSaving) {
                  handleSave();
                }
              }}
              placeholder="10"
              className="w-20 bg-zinc-900 text-white font-semibold text-center py-2 px-3 rounded-xl border border-white/15 focus:outline-none focus:border-white/40 transition tabular-nums"
            />
          </div>

          {/* Quick Presets */}
          <div className="flex items-center justify-between gap-1.5">
            {PRESETS.map((n) => {
              const active = isValid && parsedTarget === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setTargetInput(String(n));
                    setError("");
                  }}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer tabular-nums ${
                    active
                      ? "bg-white text-black border-white font-semibold"
                      : "bg-white/[0.04] text-zinc-400 border-white/10 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="text-xs text-rose-400 text-center">{error}</div>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !isValid}
            className="mt-1 w-full bg-white text-black hover:bg-zinc-200 font-semibold tracking-wide py-3 px-4 rounded-xl transition-all disabled:opacity-40 text-sm cursor-pointer"
          >
            {isSaving ? "Saving..." : "Save Goal"}
          </button>
        </div>
      </div>
    </div>
  );
}
