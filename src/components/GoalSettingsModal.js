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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-2xl p-6 font-sans text-white"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — Open minimalist hairline matching TestModal & TestOverview */}
        <div className="flex items-start justify-between pb-5 mb-8 border-b border-white/10">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500 mb-1.5">
              Daily Practice
            </p>
            <h2 className="text-2xl sm:text-3xl font-light tracking-wide text-white">
              Daily Goal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily goal modal"
            className="text-zinc-500 hover:text-white transition p-1 cursor-pointer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Hairline Stats Row — No nested boxes */}
        <div className="grid grid-cols-2 gap-8 pb-8 mb-8 border-b border-white/10 tabular-nums">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-zinc-500 mb-1.5">
              Goal Streak
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-light ${streak > 0 ? "text-amber-300" : "text-white"}`}>
                {streak}
              </span>
              <span className="text-xs font-light uppercase tracking-widest text-zinc-500">
                {streak === 1 ? "day" : "days"}
              </span>
            </div>
            {bestStreak > 0 && (
              <div className="text-[11px] font-light text-zinc-500 mt-1">
                Best · {bestStreak}d
              </div>
            )}
          </div>

          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-zinc-500 mb-1.5">
              Done Today
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-3xl font-light ${completed >= (isValid ? parsedTarget : currentTarget) ? "text-emerald-400" : "text-white"}`}>
                {completed}
              </span>
              <span className="text-base font-light text-zinc-500">
                / {isValid ? parsedTarget : currentTarget}
              </span>
            </div>
            <div className="text-[11px] font-light text-zinc-500 mt-1">
              {completed >= (isValid ? parsedTarget : currentTarget)
                ? "Target reached"
                : `${Math.max(0, (isValid ? parsedTarget : currentTarget) - completed)} remaining`}
            </div>
          </div>
        </div>

        {/* Target Input — Minimalist underline input + preset tabs */}
        <div className="space-y-6">
          <div className="flex items-end justify-between border-b border-white/15 pb-3 focus-within:border-white/50 transition">
            <label
              htmlFor="daily-goal-input"
              className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400"
            >
              Questions / Day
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
              className="w-24 bg-transparent text-white text-3xl font-light text-right outline-none tabular-nums placeholder-zinc-700"
            />
          </div>

          {/* Quick Presets — Clean minimalist inline selector */}
          <div className="flex items-center justify-between gap-2">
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
                  className={`flex-1 py-2 text-xs font-light tracking-widest transition cursor-pointer tabular-nums border-b ${
                    active
                      ? "text-white border-white"
                      : "text-zinc-500 border-white/10 hover:text-zinc-300 hover:border-white/30"
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="text-xs font-light text-rose-400 text-center">{error}</div>
          )}

          {/* Actions — Open minimalist footer matching TestOverview & TestModal */}
          <div className="pt-4 flex items-center justify-end gap-8">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-light uppercase tracking-[0.2em] text-zinc-500 hover:text-white transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || !isValid}
              className="px-7 py-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 text-xs font-medium uppercase tracking-[0.2em] transition disabled:opacity-40 cursor-pointer"
            >
              {isSaving ? "Saving..." : "Save Goal"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
