"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createStarStory, SUBJECT_WIDTH } from "./starCanvas";
import { Chapter, Heading, Lede } from "./Chapter";
import PendulumChapter from "./PendulumChapter";
import MistakeChapter from "./MistakeChapter";
import CountdownChapter from "./CountdownChapter";

const YEARS = Array.from({ length: 12 }, (_, i) => 2026 - i);

// Shared between React and the star canvas, which reads it on every frame.
const newScene = () => ({
  pendulum: { released: false, time: 0, counters: null },
  bounce: { day: 0, trail: [], hop: null, progress: 0, onArrive: null },
  exam: null,
  refresh: () => {},
  live: false,
});

export default function StarStory({ stars, subjects, topics, lead, question }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const skyTextRef = useRef(null);
  const storyRef = useRef(null);
  const sceneRef = useRef(newScene());
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const slots = [...sectionRef.current.querySelectorAll("[data-stars]")];
    const story = createStarStory({
      canvas: canvasRef.current,
      slots,
      skyText: skyTextRef.current,
      stars,
      subjectCount: subjects.length,
      leadIndex: lead,
      scene,
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    if (!story) return;
    storyRef.current = story;
    scene.refresh = story.layout;
    scene.live = true;

    const clear = () => {
      story.clearPick();
      setPicked(null);
    };
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      window.removeEventListener("scroll", clear);
      scene.live = false;
      scene.refresh = () => {};
      story.destroy();
    };
  }, [lead, stars, subjects.length]);

  const pick = (event) => {
    const found = storyRef.current?.pick(event.clientX, event.clientY) || null;
    setPicked((old) => (old?.index === found?.index ? old : found));
  };
  const highlight = (subject) => storyRef.current?.highlight(subject);

  const most = subjects[0];
  const least = subjects[subjects.length - 1];
  const star = picked && stars[picked.index];

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="What Jamphy does"
      onPointerMove={pick}
      onPointerDown={pick}
      onPointerLeave={() => {
        storyRef.current?.clearPick();
        setPicked(null);
      }}
      className="relative text-white"
      // Melts smoothly out of the hero's black edge, opens into deep navy, and lands on the footer.
      style={{
        background:
          "linear-gradient(to bottom, #000000 0, #030612 45vh, #060b1d 90vh, #0a1230 190vh, #0a1230 calc(100% - 90vh), #09090b 100%)",
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <canvas ref={canvasRef} className="sticky top-0 block h-[100lvh] w-full" />
      </div>

      <Chapter hold="h-[135vh]" bare>
        <div data-stars className="absolute inset-0" />
        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-5xl items-center px-6 sm:px-10">
          <div ref={skyTextRef} className="w-fit">
            <Heading>Every star is a question JAM has asked.</Heading>
            <Lede>
              There are {stars.length} of them, going back to 2015. Touch one to see which it is, and keep an eye on the
              amber one.
            </Lede>
          </div>
        </div>
      </Chapter>

      <Chapter hold="h-[165vh]">
        <Heading>Sixty a year for twelve years.</Heading>
        <Lede>Every paper from 2015 to 2026 is here, and every question has a worked solution.</Lede>
        <div data-stars className="relative mt-8 sm:mt-12 h-[336px] sm:h-[324px]">
          {YEARS.map((year, i) => (
            <Link
              key={year}
              href={`/questions?year=${year}`}
              style={{ top: `${((i + 0.5) / 12) * 100}%` }}
              className="absolute left-0 -translate-y-1/2 py-1 text-[13px] leading-none tabular-nums text-zinc-400 transition-colors hover:text-white"
            >
              {year}
            </Link>
          ))}
        </div>
      </Chapter>

      <Chapter hold="h-[165vh]">
        <Heading>No subject is safe to skip.</Heading>
        <Lede>
          {most.name} has come up most, with {most.count} questions. {least.name} has come up least, and that is still{" "}
          {least.count}.
        </Lede>
        <div data-stars className="relative mt-8 sm:mt-10 h-[350px] sm:h-[290px]">
          {subjects.map((subject, i) => (
            <Link
              key={subject.id}
              href={`/questions?subject=${subject.id}`}
              onPointerEnter={() => highlight(i)}
              onPointerLeave={() => highlight(-1)}
              onFocus={() => highlight(i)}
              onBlur={() => highlight(-1)}
              style={{ "--i": i, "--block": `${SUBJECT_WIDTH}px` }}
              className="absolute left-0 top-[calc(100%*var(--i)/7)] flex w-full justify-between text-[13px] leading-[18px] text-zinc-300 transition-colors hover:text-white sm:block sm:w-[calc(var(--block)+14px)] sm:left-[calc((100%-var(--block))*var(--i)/6)] sm:top-[calc(100%-58px)]"
            >
              <span className="sm:block">{subject.name}</span>
              <span className="tabular-nums text-zinc-500">{subject.count}</span>
            </Link>
          ))}
        </div>
      </Chapter>

      <PendulumChapter sceneRef={sceneRef} {...question} />
      <MistakeChapter sceneRef={sceneRef} />
      <CountdownChapter sceneRef={sceneRef} />

      {star && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="sticky top-0 h-0">
            <div
              style={{ left: Math.min(Math.max(picked.x, 100), picked.width - 100), top: picked.y }}
              className={`absolute w-max max-w-[200px] -translate-x-1/2 rounded-lg border border-white/10 bg-[#0d1738] px-3 py-2 text-center text-xs text-white ${
                picked.y > 90 ? "-translate-y-[calc(100%+12px)]" : "translate-y-3"
              }`}
            >
              JAM {star[0]}, question {star[1]}
              <span className="block text-zinc-400">{topics[star[3]]}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
