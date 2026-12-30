"use client";

import { useEffect, useRef, useState } from "react";
import { Chapter, Heading } from "./Chapter";

export default function PendulumChapter({ sceneRef, text, options, correctAnswer, reason }) {
  const [answer, setAnswer] = useState(null);
  const stickCount = useRef(null);
  const bobCount = useRef(null);
  const answered = answer !== null;
  const correct = answer === correctAnswer;

  useEffect(() => {
    const { pendulum } = sceneRef.current;
    pendulum.counters = [stickCount.current, bobCount.current];
    return () => {
      pendulum.counters = null;
    };
  }, [sceneRef]);

  const release = () => {
    sceneRef.current.pendulum.time = 0;
    sceneRef.current.pendulum.released = true;
  };

  return (
    <Chapter hold="lg:h-[140vh]">
      <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_400px]">
        <div>
          <Heading>The amber star is a 2023 question.</Heading>
          <div className="mt-5 text-base leading-relaxed text-zinc-200 sm:text-lg">{text}</div>

          <div className="mt-6 grid grid-cols-2 border-l border-t border-white/15">
            {options.map((option, i) => {
              const right = answered && i === correctAnswer;
              const missed = answer === i && !correct;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setAnswer(i);
                    release();
                  }}
                  className={`flex min-h-[68px] items-center gap-4 border-b border-r border-white/15 px-4 text-left transition-colors sm:px-5 ${
                    right
                      ? "bg-[#f4c275] text-zinc-950"
                      : missed
                        ? "text-zinc-500 line-through"
                        : answered
                          ? "text-zinc-500"
                          : "text-white hover:bg-white/[0.07]"
                  }`}
                >
                  <span className="text-sm opacity-60">{String.fromCharCode(65 + i)}</span>
                  <span className="text-lg">{option}</span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite" className="mt-5 text-base font-light leading-relaxed text-zinc-300 lg:min-h-[132px]">
            {answered ? (
              <>
                <p className="mb-2 text-white">
                  {correct ? "Correct." : `It's ${String.fromCharCode(65 + correctAnswer)}.`} The stick swings about 1.22
                  times as fast.
                </p>
                {reason}
              </>
            ) : (
              <p>Pick an answer and both will be let go from the same angle.</p>
            )}
          </div>
        </div>

        <figure>
          <div
            data-stars
            role="img"
            aria-label="A uniform stick and a simple pendulum of the same length, held at the same angle"
            className="h-[340px] sm:h-[400px]"
          />
          <figcaption className="mt-5 flex items-baseline justify-between text-sm text-zinc-400">
            <span>
              Stick <span ref={stickCount} className="tabular-nums text-[#d6e3ff]">0</span>
            </span>
            <button
              type="button"
              onClick={release}
              className={`py-2 underline decoration-white/30 underline-offset-4 hover:text-white ${answered ? "" : "invisible"}`}
            >
              Drop them again
            </button>
            <span>
              Pendulum <span ref={bobCount} className="tabular-nums text-[#f4c275]">0</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </Chapter>
  );
}
