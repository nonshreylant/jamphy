"use client";

import { useEffect, useState } from "react";
import {
  isSoundEnabled,
  setSoundEnabled,
  subscribeSoundPreference,
  playToggleTick,
} from "../lib/soundEffects";

export default function SoundToggleButton({ className = "" }) {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(isSoundEnabled());
    return subscribeSoundPreference(setEnabled);
  }, []);

  const handleToggle = () => {
    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
    if (next) {
      playToggleTick();
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={enabled ? "Mute answer sound effects" : "Enable answer sound effects"}
      title={enabled ? "Sound effects: On" : "Sound effects: Off"}
      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all shrink-0 cursor-pointer ${
        enabled
          ? "border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-200"
          : "border-zinc-800/80 bg-zinc-950/70 hover:bg-zinc-900 text-zinc-500"
      } ${className}`}
    >
      {enabled ? (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      ) : (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      )}
    </button>
  );
}
