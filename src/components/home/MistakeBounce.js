"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

// The same rule as /api/vault: a right answer multiplies the gap by 2.5, a wrong one resets it to a day.
const nextGap = (gap, right) => (right ? Math.max(1, Math.round(gap * 2.5)) : 1);

const DAYS = 34;
const GROUND = 270;
const PHONE = "(max-width: 639px)";
const watchPhone = (update) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};
const heightOf = (gap) => 34 + Math.sqrt(gap / 20) * 190;

function arc(from, to, xOf) {
  const x1 = xOf(from);
  const x2 = xOf(to);
  return `M${x1} ${GROUND}Q${(x1 + x2) / 2} ${GROUND - 2 * heightOf(to - from)} ${x2} ${GROUND}`;
}

const START = { day: 0, gap: 0, hops: [] };

function hop(state, right) {
  const gap = nextGap(state.gap, right);
  const to = state.day + gap;
  return { day: to, gap, hops: [...state.hops, { from: state.day, to, right }] };
}

export default function MistakeBounce() {
  const [state, setState] = useState(START);
  const [moving, setMoving] = useState(false);
  const still = useReducedMotion();
  const phone = useSyncExternalStore(watchPhone, () => window.matchMedia(PHONE).matches, () => false);
  const width = phone ? 380 : 1000;
  const xOf = useCallback((day) => 20 + (day / DAYS) * (width - 40), [width]);
  const figureRef = useRef(null);
  const ballRef = useRef(null);
  const arcRef = useRef(null);
  const controls = useRef(null);
  const played = useRef(false);
  const inView = useInView(figureRef, { amount: 0.6 });

  // Each hop is a true projectile path, so the ball moves evenly across and falls under gravity.
  const play = useCallback(
    async (from, right) => {
      const next = hop(from, right);
      const { from: a, to: b } = next.hops[next.hops.length - 1];
      setMoving(true);
      setState(next);
      const place = (t) => {
        ballRef.current?.setAttribute("cx", xOf(a + (b - a) * t));
        ballRef.current?.setAttribute("cy", GROUND - 4 * heightOf(b - a) * t * (1 - t));
        arcRef.current?.setAttribute("stroke-dashoffset", 1 - t);
      };
      if (still) place(1);
      else {
        controls.current = animate(0, 1, {
          duration: 0.42 + Math.sqrt(b - a) * 0.16,
          ease: "linear",
          onUpdate: place,
        });
        await controls.current;
      }
      setMoving(false);
      return next;
    },
    [still, xOf]
  );

  useEffect(() => {
    if (!inView || played.current) return;
    played.current = true;
    let current = START;
    (async () => {
      while (current.day + nextGap(current.gap, true) <= DAYS) current = await play(current, true);
    })();
  }, [inView, play]);

  useEffect(() => () => controls.current?.stop(), []);

  // Keep the ball on its day when the screen changes size.
  useEffect(() => {
    if (!moving) ballRef.current.setAttribute("cx", xOf(state.day));
  }, [moving, state.day, xOf]);

  const reset = () => {
    setState(START);
    ballRef.current.setAttribute("cx", xOf(0));
    ballRef.current.setAttribute("cy", GROUND);
  };
  const full = (right) => state.day + nextGap(state.gap, right) > DAYS;
  const last = state.hops.length - 1;
  const stops = [0, ...state.hops.map((h) => h.to)];

  const button =
    "min-h-[48px] px-6 rounded-full border border-white/20 text-sm text-white transition-colors hover:bg-white/10 disabled:text-zinc-600 disabled:border-white/10 disabled:hover:bg-transparent";

  return (
    <section className="bg-[#070b1c] text-white px-5 sm:px-12 py-28 sm:py-40 overflow-hidden">
      <div className="mx-auto max-w-[1180px]">
        <h2 className="max-w-[18ch] text-4xl sm:text-6xl font-light tracking-tight leading-[1.05] text-balance">
          A question you miss will come back.
        </h2>
        <p className="mt-6 max-w-[52ch] text-base sm:text-lg font-light leading-relaxed text-zinc-300">
          Get it right and it stays away longer each time. Get it wrong and you see it again the next day.
          The Mistakes Vault keeps the dates, so you only have to turn up.
        </p>

        <div ref={figureRef} className="mt-14">
          <svg
            viewBox={`0 0 ${width} 330`}
            role="img"
            aria-label={`Review days so far: ${stops.join(", ")}`}
            className="w-full overflow-visible"
          >
            <path d={`M0 ${GROUND + 9}H${width}`} stroke="#3f3f46" strokeWidth="1.5" />
            {state.hops.map((h, i) => (
              <path
                key={i}
                ref={i === last ? arcRef : undefined}
                d={arc(h.from, h.to, xOf)}
                fill="none"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={i === last && moving && !still ? 1 : 0}
                stroke={h.right ? "#d6e3ff" : "#f4c275"}
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
            ))}
            {stops.slice(0, moving ? -1 : undefined).map((day, i) => {
              const crowded = i > 0 && xOf(day) - xOf(stops[i - 1]) < 50;
              const lower = i > 0 && (xOf(day) < 70 || (crowded && i % 2));
              return (
                <g key={`${day}-${i}`}>
                  <path d={`M${xOf(day)} ${GROUND + 9}v8`} stroke="#a1a1aa" strokeWidth="1.5" />
                  <text x={xOf(day)} y={GROUND + (lower ? 54 : 36)} textAnchor={day === 0 ? "start" : "middle"} fill="#a1a1aa" fontSize="15">
                    {day === 0 ? "Today" : crowded ? day : `Day ${day}`}
                  </text>
                </g>
              );
            })}
            <circle ref={ballRef} cx={xOf(0)} cy={GROUND} r="9" fill="#f4c275" />
          </svg>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" className={button} disabled={moving || full(true)} onClick={() => play(state, true)}>
            I got it right
          </button>
          <button type="button" className={button} disabled={moving || full(false)} onClick={() => play(state, false)}>
            I got it wrong
          </button>
          <button
            type="button"
            disabled={moving || state.hops.length === 0}
            onClick={reset}
            className="min-h-[48px] px-3 text-sm text-zinc-400 underline underline-offset-4 decoration-white/20 hover:text-white disabled:text-zinc-700"
          >
            Start over
          </button>
        </div>
      </div>
    </section>
  );
}
