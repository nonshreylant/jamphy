"use client";

import { useCallback, useEffect, useState } from "react";
import { BOUNCE_DAYS } from "./starCanvas";
import { Chapter, Heading, Lede, pill } from "./Chapter";

// The same rule as /api/vault: a right answer multiplies the gap by 2.5, a wrong one resets it to a day.
const nextGap = (gap, right) => (right ? Math.max(1, Math.round(gap * 2.5)) : 1);
const START = { day: 0, gap: 0, stops: [0] };

export default function MistakeChapter({ sceneRef }) {
  const [state, setState] = useState(START);
  const [moving, setMoving] = useState(false);

  // The amber star makes the bounce; the canvas calls back when it lands.
  const hop = useCallback(
    async (from, right) => {
      const gap = nextGap(from.gap, right);
      const move = { from: from.day, to: from.day + gap, right };
      const { bounce, live } = sceneRef.current;
      setMoving(true);
      if (live) {
        await new Promise((done) => {
          bounce.progress = 0;
          bounce.hop = { ...move, done };
        });
      }
      bounce.trail = [...bounce.trail, move];
      bounce.day = move.to;
      const next = { day: move.to, gap, stops: [...from.stops, move.to] };
      setState(next);
      setMoving(false);
      return next;
    },
    [sceneRef]
  );

  useEffect(() => {
    const { bounce } = sceneRef.current;
    let left = false;
    if (bounce.trail.length === 0) {
      bounce.onArrive = async () => {
        let current = START;
        while (!left && current.day + nextGap(current.gap, true) <= BOUNCE_DAYS) current = await hop(current, true);
      };
    }
    return () => {
      left = true;
      bounce.onArrive = null;
    };
  }, [hop, sceneRef]);

  const reset = () => {
    Object.assign(sceneRef.current.bounce, { day: 0, trail: [], hop: null, progress: 0 });
    setState(START);
  };
  const full = (right) => state.day + nextGap(state.gap, right) > BOUNCE_DAYS;

  return (
    <Chapter hold="h-[140vh]">
      <Heading>A question you miss will come back.</Heading>
      <Lede>
        Get it right and it stays away longer each time. Get it wrong and you see it again the next day. The Mistakes
        Vault keeps the dates.
      </Lede>

      <div className="mt-6">
        <div
          data-stars
          role="img"
          aria-label={`Days this question comes back: ${state.stops.join(", ")}`}
          className="h-[220px] sm:h-[250px]"
        />
        <div aria-hidden="true" className="relative h-14 text-[13px] tabular-nums text-zinc-400">
          {state.stops.map((day, i) => {
            const crowded = i > 0 && day - state.stops[i - 1] < 5;
            return (
              <span
                key={`${day}-${i}`}
                style={{ left: `calc(10px + (100% - 20px) * ${day / BOUNCE_DAYS})` }}
                className={`absolute ${day === 0 ? "-ml-[10px]" : "-translate-x-1/2"} ${
                  day > 0 && (day < 5 || (crowded && i % 2)) ? "top-7" : "top-2"
                }`}
              >
                {day === 0 ? "Today" : crowded ? day : `Day ${day}`}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className={pill} disabled={moving || full(true)} onClick={() => hop(state, true)}>
          I got it right
        </button>
        <button type="button" className={pill} disabled={moving || full(false)} onClick={() => hop(state, false)}>
          I got it wrong
        </button>
        <button
          type="button"
          disabled={moving || state.stops.length === 1}
          onClick={reset}
          className="min-h-[48px] text-sm text-zinc-400 underline decoration-white/30 underline-offset-4 hover:text-white disabled:text-zinc-600 sm:px-3"
        >
          Start over
        </button>
      </div>
    </Chapter>
  );
}
