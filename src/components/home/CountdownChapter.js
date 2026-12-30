"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useTransitionContext } from "@/components/TransitionProvider";
import { nextJam } from "@/lib/jamDates";
import { calendarShape } from "./starCanvas";
import { Chapter, Heading, Lede, pill } from "./Chapter";

const everyMinute = (update) => {
  const timer = setInterval(update, 15000);
  return () => clearInterval(timer);
};
const thisMinute = () => Math.floor(Date.now() / 60000);

const PAPER = [
  ["Section A", "30 questions, one right answer. A wrong one costs a third of its marks.", 50],
  ["Section B", "10 questions, one or more right answers. No negative marking.", 20],
  ["Section C", "20 questions, type the number. No negative marking.", 30],
];

function headline(exam) {
  if (!exam) return "The next JAM date isn't out yet.";
  if (exam.days > 0) return `JAM is ${exam.days} ${exam.days === 1 ? "day" : "days"} away.`;
  if (exam.minutes === 0) return "JAM Physics is on right now.";
  const hours = Math.floor(exam.minutes / 60);
  const minutes = exam.minutes % 60;
  return `JAM starts in ${hours ? `${hours} h ` : ""}${minutes} min.`;
}

const india = (options) => new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "Asia/Kolkata" });

// Which rows of the calendar to mark with a month's name.
function monthRows(exam, shape) {
  const rows = [];
  for (let day = 1; day <= exam.days; day++) {
    const date = new Date(exam.start - (exam.days - day) * 86400000);
    const first = india({ day: "numeric" }).format(date) === "1";
    if (first) rows.push([Math.floor((shape.offset + day - 1) / 7), india({ month: "short" }).format(date)]);
  }
  return rows;
}

export default function CountdownChapter({ sceneRef }) {
  const { status } = useSession();
  const { navigateWithTransition } = useTransitionContext();
  // The server can't know when the page is read, so the number is filled in by the browser.
  const minute = useSyncExternalStore(everyMinute, thisMinute, () => null);
  const exam = useMemo(() => (minute === null ? undefined : nextJam(minute * 60000)), [minute]);
  const days = exam?.days;

  useEffect(() => {
    sceneRef.current.exam = exam || null;
    sceneRef.current.refresh();
    // The stars only change when the day does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, sceneRef]);

  const shape = exam && calendarShape(exam);
  const calendar = shape?.isCalendar && days > 0;

  return (
    <Chapter>
      <div className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[1fr_400px]">
        <div className="lg:self-end">
          <Heading>{exam === undefined ? "Sit the whole paper before the day." : headline(exam)}</Heading>
          <Lede>
            {exam
              ? `Physics is on ${india({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(exam.start)}, at 2:30 pm. You get three hours for 60 questions.`
              : "You get three hours for 60 questions. Every past paper here runs to the same clock."}
          </Lede>
        </div>

        <div className="order-last lg:order-none lg:col-start-1 lg:self-start">
          <dl className="border-b border-white/15">
            {PAPER.map(([name, detail, marks]) => (
              <div key={name} className="grid grid-cols-[1fr_auto] gap-x-6 border-t border-white/15 py-3.5">
                <dt className="text-white">{name}</dt>
                <dd className="row-span-2 self-center tabular-nums text-zinc-200">{marks} marks</dd>
                <dd className="text-sm font-light leading-relaxed text-zinc-400">{detail}</dd>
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
            className={`mt-8 ${pill}`}
          >
            Explore Questions
          </Link>
        </div>

        <div className={`lg:col-start-2 lg:row-span-2 lg:row-start-1 ${calendar ? "pl-10" : ""}`}>
          {calendar && (
            <div aria-hidden="true" className="mb-3 grid grid-cols-7 text-center text-[13px] text-zinc-500">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          )}
          <div
            data-stars
            style={calendar ? { height: shape.rows * 46 } : undefined}
            className={`relative ${calendar ? "" : "h-[340px]"}`}
          >
            {calendar &&
              monthRows(exam, shape).map(([row, name]) => (
                <span
                  key={name}
                  aria-hidden="true"
                  style={{ top: row * 46 + 23 }}
                  className="absolute -left-10 -translate-y-1/2 text-[13px] text-zinc-500"
                >
                  {name}
                </span>
              ))}
          </div>
        </div>
      </div>
    </Chapter>
  );
}
