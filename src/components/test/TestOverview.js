import { useState, useEffect } from "react";

export default function TestOverview({ config, questionsCount, onStart, onCancel }) {
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    if (countdown === null) return;

    if (countdown === 0) {
      const timer = setTimeout(() => {
        onStart();
      }, 1000);
      return () => clearTimeout(timer);
    }

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown, onStart]);

  if (countdown !== null) {
    return (
      <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-3xl flex items-center justify-center">
        <div className="text-[120px] md:text-[220px] font-light text-white animate-pulse">
          {countdown > 0 ? countdown : "GO!"}
        </div>
      </div>
    );
  }

  const isFullPaper = Boolean(config?.isFullPaper);

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-white font-sans overflow-y-auto">
      <div className="w-full max-w-2xl flex flex-col items-center text-center my-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-400 mb-2">
          {isFullPaper ? "Official IIT JAM CBT Simulation" : "Custom Mock Exam"}
        </p>
        <h2 className="text-2xl sm:text-3xl font-light tracking-wide mb-2">
          {config?.title || "Test Overview"}
        </h2>
        <p className="text-zinc-400 mb-10 font-light text-xs sm:text-sm">
          {isFullPaper
            ? "Exact 60-question paper order with official negative marking, built-in scientific calculator & constants sheet."
            : "Review your test settings before proceeding."}
        </p>

        <div className="w-full space-y-5 mb-12 text-left">
          <div className="flex justify-between items-end border-b border-white/10 pb-2.5">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">Total Questions</span>
            <span className="text-xl font-light tabular-nums">{questionsCount}</span>
          </div>
          <div className="flex justify-between items-end border-b border-white/10 pb-2.5">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">Duration</span>
            <span className="text-xl font-light tabular-nums">
              {config.duration === 180 ? "180 mins (3 hrs)" : `${config.duration} mins`}
            </span>
          </div>
          <div className="flex justify-between items-end border-b border-white/10 pb-2.5">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">Marking Scheme</span>
            <span className="text-xs sm:text-sm font-light text-zinc-300 text-right">
              MCQ: +1/−⅓, +2/−⅔ · MSQ &amp; NAT: No negative
            </span>
          </div>
          <div className="flex justify-between items-end border-b border-white/10 pb-2.5">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">Syllabus</span>
            <span className="text-sm font-light text-right max-w-[280px] truncate text-zinc-300">
              {isFullPaper
                ? `Complete IIT JAM ${config.paperYear} Paper (100 Marks)`
                : config.syllabusMode === "full"
                ? "Full Syllabus"
                : config.selectedSubSubtopics?.length
                ? `${config.selectedSubSubtopics.length} Sub-subtopic${config.selectedSubSubtopics.length > 1 ? "s" : ""}`
                : config.selectedSubtopics?.length
                ? `${config.selectedSubtopics.length} Subtopics`
                : `${config.selectedChapters?.length || 0} Chapters`}
            </span>
          </div>
        </div>

        <div className="w-full flex gap-10 justify-center items-center">
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-light tracking-[0.2em] text-zinc-500 uppercase hover:text-white transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => setCountdown(3)}
            className="px-7 py-3 rounded-xl bg-white text-black text-xs font-medium tracking-[0.2em] uppercase hover:bg-zinc-200 transition flex items-center gap-2 group cursor-pointer"
          >
            {isFullPaper ? "Start 3-Hr Exam" : "Proceed"}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.75}
              stroke="currentColor"
              className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
