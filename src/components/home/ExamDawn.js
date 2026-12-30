"use client";

import { useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTransitionContext } from "@/components/TransitionProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Published by IIT Kharagpur: https://jam.iitkgp.ac.in/
const EXAM_DATE = "2027-02-14";

function daysToExam() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return Math.round((Date.parse(EXAM_DATE) - Date.parse(today)) / 86400000);
}
const noUpdates = () => () => {};

function heading(days) {
  if (days === null || days < 0) return "Sit the whole paper before the day.";
  if (days === 0) return "JAM is today.";
  return `JAM is ${days} ${days === 1 ? "day" : "days"} away.`;
}

const SECTIONS = [
  { name: "Section A", marks: 50, detail: "30 questions with one right answer. Wrong ones cost you a third of their marks." },
  { name: "Section B", marks: 20, detail: "10 questions with one or more right answers. No negative marking." },
  { name: "Section C", marks: 30, detail: "20 questions where you type the number. No negative marking." },
];

const WINDOWS = [
  [64, 214], [64, 236], [96, 226], [232, 206], [262, 224], [410, 236], [438, 218], [566, 196], [566, 222],
  [596, 210], [742, 232], [772, 216], [905, 200], [934, 222], [1068, 230], [1100, 212], [1240, 220], [1272, 238],
];

export default function ExamDawn() {
  const sectionRef = useRef(null);
  const { status } = useSession();
  const { navigateWithTransition } = useTransitionContext();
  // The server doesn't know the visitor's day, so the countdown fills in once the page loads.
  const days = useSyncExternalStore(noUpdates, daysToExam, () => null);

  useGSAP(
    () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) {
        gsap.set("[data-dawn]", { opacity: 1 });
        gsap.set("[data-window]", { opacity: 0 });
        return;
      }
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: sectionRef.current, start: "top 60%", end: "bottom bottom", scrub: 0.5 },
        })
        .fromTo("[data-dawn]", { opacity: 0 }, { opacity: 1, duration: 1 }, 0)
        .fromTo("[data-sun]", { y: 190 }, { y: 0, duration: 0.8 }, 0.2)
        .to("[data-window]", { opacity: 0, duration: 0.05, stagger: 0.035 }, 0.3);
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-[#070b1c] text-white">
      <div
        data-dawn
        aria-hidden="true"
        className="absolute inset-0 opacity-0"
        style={{
          background:
            "linear-gradient(to bottom, #070b1c 0%, #0c1430 34%, #24356a 62%, #7a5a80 80%, #d98a63 92%, #f4c275 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1180px] px-5 sm:px-12 xl:px-0 pt-28 sm:pt-40 pb-[300px] sm:pb-[380px]">
        <h2 className="max-w-[14ch] text-5xl sm:text-7xl font-light tracking-tight leading-[1.02] text-balance tabular-nums">
          {heading(days)}
        </h2>
        <p className="mt-6 max-w-[48ch] text-base sm:text-lg font-light leading-relaxed text-zinc-200">
          You get three hours for 60 questions and 100 marks. Practise with the same three sections and the same marking.
        </p>

        <dl className="mt-14 grid gap-8 sm:gap-6 sm:grid-cols-[5fr_3fr_3fr]">
          {SECTIONS.map((section) => (
            <div key={section.name} className="border-t border-white/40 pt-4">
              <dt className="flex justify-between gap-4 text-base text-white">
                <span>{section.name}</span>
                <span className="tabular-nums">{section.marks} marks</span>
              </dt>
              <dd className="mt-2 max-w-[36ch] text-sm font-light leading-relaxed text-zinc-300">{section.detail}</dd>
            </div>
          ))}
        </dl>

        <Link
          href="/questions"
          onClick={(e) => {
            e.preventDefault();
            if (status === "unauthenticated") signIn("google", { callbackUrl: "/questions" });
            else navigateWithTransition("/questions");
          }}
          className="mt-14 inline-flex min-h-[52px] items-center rounded-full bg-white px-9 text-sm font-medium tracking-wide text-zinc-950 transition-transform active:scale-95"
        >
          Explore Questions
        </Link>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1400 280"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[200px] sm:h-[280px] w-full"
      >
        <circle data-sun cx="896" cy="120" r="44" fill="#ffe2ad" />
        <path
          fill="#09090b"
          d="M0 280V206H40V190H120V210H160V180Q160 132 208 124V108H212V124Q260 132 260 180V192H300V214H384V200H400V206H470V186H540V172H620V190H664V170Q664 100 736 90V66H741V90Q812 100 812 170V204H880V182H960V206H1010V194H1046V212H1130V190H1160Q1160 146 1198 138V122H1202V138Q1240 146 1240 190V204H1320V184H1366V200H1400V280Z"
        />
        {WINDOWS.map(([x, y]) => (
          <rect key={`${x}-${y}`} data-window x={x} y={y} width="6" height="9" fill="#f4c275" />
        ))}
      </svg>
    </section>
  );
}
