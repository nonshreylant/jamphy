"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function QuestionSky({ stars, subjects, topics }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const skyRef = useRef(null);
  const [step, setStep] = useState(0);
  const [layout, setLayout] = useState(null);
  const [picked, setPicked] = useState(null);

  const most = subjects[0];
  const least = subjects[subjects.length - 1];
  const steps = [
    {
      title: "Every star is a question JAM has asked.",
      text: `There are ${stars.length} of them, going back to 2015. Touch one to see which it is.`,
    },
    {
      title: "Sixty a year for twelve years.",
      text: "Every paper from 2015 to 2026 is here, and every question has a worked solution.",
    },
    {
      title: "No subject is safe to skip.",
      text: `${most.name} has come up most, with ${most.count} questions. ${least.name} has come up least, and that is still ${least.count}.`,
    },
  ];

  useGSAP(
    () => {
      let cancelled = false;
      let observer;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const state = { stage: 0 };

      const apply = () => {
        const stage = still ? Math.round(state.stage) : state.stage;
        skyRef.current?.set("uStage", stage);
        skyRef.current?.set("uPicked", -1);
        setPicked(null);
        setStep(Math.round(stage));
      };

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: still ? true : 0.5,
          },
        })
        .to(state, { stage: 1, duration: 0.26, onUpdate: apply }, 0.14)
        .to(state, { stage: 2, duration: 0.26, onUpdate: apply }, 0.56)
        .to({}, { duration: 0.18 }, 0.82);

      const start = async () => {
        try {
          const { createSky, layoutSky } = await import("./skyScene");
          if (cancelled) return;
          const sky = createSky(canvasRef.current, stars, still);
          skyRef.current = sky;
          const resize = () => {
            const { clientWidth, clientHeight } = stageRef.current;
            const next = layoutSky(stars, subjects, clientWidth, clientHeight);
            sky.resize(next, clientWidth, clientHeight);
            setLayout(next);
          };
          resize();
          apply();
          observer = new ResizeObserver(resize);
          observer.observe(stageRef.current);
          ScrollTrigger.create({
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => sky.play(self.isActive),
            onRefresh: (self) => sky.play(self.isActive),
          });
        } catch (error) {
          // Without WebGL the words still tell the story.
          console.warn("Star map unavailable:", error);
        }
      };

      // Three.js is only downloaded once the visitor starts scrolling towards it.
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 99%",
        once: true,
        onEnter: start,
      });

      return () => {
        cancelled = true;
        observer?.disconnect();
        skyRef.current?.destroy();
        skyRef.current = null;
      };
    },
    { scope: sectionRef }
  );

  const pick = (event) => {
    const box = stageRef.current.getBoundingClientRect();
    const found = skyRef.current?.pick(event.clientX - box.left, event.clientY - box.top) || null;
    skyRef.current?.set("uPicked", found ? found.index : -1);
    setPicked((old) => (old?.index === found?.index ? old : found));
  };
  const highlight = (group) => skyRef.current?.set("uGroup", group);

  const star = picked && stars[picked.index];
  const labelState = (own) =>
    `transition-opacity duration-300 ${step === own ? "opacity-100" : "opacity-0 pointer-events-none"}`;

  return (
    <section ref={sectionRef} aria-label="The question bank" className="relative h-[380vh] text-white"
      // Starts on the black the first screen fades to, then takes the blue of its window.
      style={{ background: "linear-gradient(to bottom, #000 0, #070d22 60vh, #0b1536 190vh, #070b1c 100%)" }}
    >
      <div
        ref={stageRef}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => {
          skyRef.current?.set("uPicked", -1);
          setPicked(null);
        }}
        className="sticky top-0 h-[100dvh] overflow-hidden"
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

        <div className="pointer-events-none absolute inset-x-0 top-[11vh] sm:top-[13vh] mx-auto max-w-[1180px] px-5 sm:px-12 xl:px-0">
          <div className="grid">
            {steps.map((item, i) => (
              <div
                key={item.title}
                className={`col-start-1 row-start-1 transition duration-500 ${
                  step === i ? "opacity-100" : i < step ? "opacity-0 -translate-y-6" : "opacity-0 translate-y-6"
                }`}
              >
                <h2 className="max-w-[16ch] text-4xl sm:text-6xl font-light tracking-tight leading-[1.05] text-balance">
                  {item.title}
                </h2>
                <p className="mt-5 max-w-[44ch] text-base sm:text-lg font-light leading-relaxed text-zinc-300">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {layout?.yearLabels.map(({ year, x, y }) => (
          <Link
            key={year}
            href={`/pyq/${year}`}
            tabIndex={step === 1 ? 0 : -1}
            style={{ left: x, top: y }}
            className={`absolute -translate-y-1/2 py-1 text-xs sm:text-sm tabular-nums text-zinc-400 hover:text-white ${labelState(1)}`}
          >
            {year}
          </Link>
        ))}

        {layout?.subjectLabels.map(({ x, y, width }, i) => (
          <Link
            key={subjects[i].id}
            href={`/pyq/${subjects[i].slug}`}
            tabIndex={step === 2 ? 0 : -1}
            onPointerEnter={() => highlight(i)}
            onPointerLeave={() => highlight(-1)}
            onFocus={() => highlight(i)}
            onBlur={() => highlight(-1)}
            style={{ left: x, top: y, width }}
            className={`absolute flex justify-between gap-2 sm:block text-xs sm:text-sm leading-snug text-zinc-300 hover:text-white ${labelState(2)}`}
          >
            <span className="sm:block">{subjects[i].name}</span>
            <span className="tabular-nums text-zinc-500">{subjects[i].count}</span>
          </Link>
        ))}

        {star && layout && (
          <div
            role="status"
            style={{
              left: Math.min(Math.max(picked.x, 110), layout.width - 110),
              top: picked.y,
            }}
            className={`pointer-events-none absolute z-10 w-max max-w-[210px] -translate-x-1/2 rounded-lg bg-zinc-900 px-3 py-2 text-center text-xs text-zinc-200 ${
              picked.y > 90 ? "-translate-y-[calc(100%+14px)]" : "translate-y-4"
            }`}
          >
            JAM {star[0]}, question {star[1]}
            <span className="block text-zinc-400">{topics[star[3]]}</span>
          </div>
        )}
      </div>
    </section>
  );
}
