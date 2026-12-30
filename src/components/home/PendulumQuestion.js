"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const LENGTH = 210;
const START_ANGLE = 0.3;
const PENDULUM_SPEED = 3.1;
const STICK_SPEED = PENDULUM_SPEED * Math.sqrt(1.5);
const TRACE_SECONDS = 9;
const TRACE_WIDTH = 480;

function tracePath(speed, seconds, top) {
  const from = Math.max(0, seconds - TRACE_SECONDS);
  let path = "";
  for (let t = from; t <= seconds; t += 0.04) {
    const x = ((t - from) / TRACE_SECONDS) * TRACE_WIDTH;
    const y = top - Math.cos(speed * t) * 20;
    path += `${path ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return path;
}

function Pivot({ x }) {
  return <path d={`M${x - 34} 24H${x + 34}`} stroke="#71717a" strokeWidth="2" strokeLinecap="round" />;
}

export default function PendulumQuestion({ question, options, correctAnswer, reason }) {
  const [answer, setAnswer] = useState(null);
  const [run, setRun] = useState(0);
  const still = useReducedMotion();
  const figureRef = useRef(null);
  const stickRef = useRef(null);
  const bobRef = useRef(null);
  const stickTraceRef = useRef(null);
  const bobTraceRef = useRef(null);
  const stickCountRef = useRef(null);
  const bobCountRef = useRef(null);
  const answered = answer !== null;
  const correct = answer === correctAnswer;

  // Both are let go from the same angle and follow the small-angle solution exactly.
  useEffect(() => {
    if (!answered) return;
    const place = (seconds) => {
      const angle = (speed) => (START_ANGLE * Math.cos(speed * seconds) * 180) / Math.PI;
      stickRef.current.setAttribute("transform", `rotate(${angle(STICK_SPEED)} 130 24)`);
      bobRef.current.setAttribute("transform", `rotate(${angle(PENDULUM_SPEED)} 350 24)`);
      stickTraceRef.current.setAttribute("d", tracePath(STICK_SPEED, seconds, 330));
      bobTraceRef.current.setAttribute("d", tracePath(PENDULUM_SPEED, seconds, 390));
      stickCountRef.current.textContent = Math.floor((STICK_SPEED * seconds) / (2 * Math.PI));
      bobCountRef.current.textContent = Math.floor((PENDULUM_SPEED * seconds) / (2 * Math.PI));
    };

    if (still) {
      place((9 * 2 * Math.PI) / PENDULUM_SPEED + 0.01);
      return;
    }

    let frame = 0;
    let last = 0;
    let seconds = 0;
    const tick = (now) => {
      seconds += Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      place(seconds);
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(figureRef.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [answered, run, still]);

  const startAngle = (START_ANGLE * 180) / Math.PI;

  return (
    <section className="bg-[#070b1c] text-white px-5 sm:px-12 py-28 sm:py-40">
      <div className="mx-auto max-w-[1180px] grid lg:grid-cols-[1fr_1.05fr] gap-14 lg:gap-24 items-center">
        <div>
          <h2 className="text-4xl sm:text-5xl font-light tracking-tight leading-[1.08] text-balance">
            Try this one from the 2023 paper.
          </h2>
          <div className="mt-7 text-base sm:text-lg font-light leading-relaxed text-zinc-200">{question}</div>

          <div className="mt-7 grid grid-cols-2 border-t border-l border-white/12">
            {options.map((option, i) => {
              const isAnswer = answered && i === correctAnswer;
              const isMiss = answer === i && !correct;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={answered}
                  onClick={() => setAnswer(i)}
                  className={`flex min-h-[76px] items-center gap-4 border-r border-b border-white/12 px-4 sm:px-6 text-left transition-colors ${
                    isAnswer
                      ? "bg-[#f4c275] text-zinc-950"
                      : isMiss
                        ? "bg-white/5 text-zinc-500 line-through"
                        : answered
                          ? "text-zinc-500"
                          : "text-white hover:bg-white/[0.07] active:bg-white/10"
                  }`}
                >
                  <span className="text-sm opacity-60">{String.fromCharCode(65 + i)}</span>
                  <span className="text-lg">{option}</span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite" className="mt-7 min-h-[150px] text-base font-light leading-relaxed text-zinc-300">
            {answered ? (
              <motion.div initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
                <p className="mb-3 text-lg text-white">
                  {correct
                    ? "Correct. The stick wins by a factor of about 1.22."
                    : `It's ${String.fromCharCode(65 + correctAnswer)}. The stick wins by a factor of about 1.22.`}
                </p>
                {reason}
                <button
                  type="button"
                  onClick={() => setRun(run + 1)}
                  className="mt-2 py-3 text-sm text-zinc-300 underline underline-offset-4 decoration-white/30 hover:text-white"
                >
                  Drop them again
                </button>
              </motion.div>
            ) : (
              <p>Pick an answer and both will be let go from the same angle.</p>
            )}
          </div>
        </div>

        <figure ref={figureRef}>
          <svg
            viewBox="0 0 480 420"
            role="img"
            aria-label="A uniform stick and a simple pendulum of the same length, released from the same angle"
            className="w-full overflow-visible"
          >
            <Pivot x={130} />
            <Pivot x={350} />
            <g ref={stickRef} transform={`rotate(${startAngle} 130 24)`}>
              <rect x="125" y="24" width="10" height={LENGTH} rx="5" fill="#f4c275" />
            </g>
            <g ref={bobRef} transform={`rotate(${startAngle} 350 24)`}>
              <path d={`M350 24V${24 + LENGTH}`} stroke="#d6e3ff" strokeWidth="1.5" />
              <circle cx="350" cy={24 + LENGTH} r="13" fill="#d6e3ff" />
            </g>
            <path ref={stickTraceRef} fill="none" stroke="#f4c275" strokeWidth="1.75" />
            <path ref={bobTraceRef} fill="none" stroke="#d6e3ff" strokeWidth="1.75" />
          </svg>
          <figcaption className="mt-4 flex justify-between text-sm text-zinc-400">
            <span>
              Stick, <span ref={stickCountRef} className="tabular-nums text-[#f4c275]">0</span> swings
            </span>
            <span>
              Pendulum, <span ref={bobCountRef} className="tabular-nums text-[#d6e3ff]">0</span> swings
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
