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
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-6 text-white font-sans overflow-y-auto">
      <div className="w-full max-w-2xl flex flex-col items-center text-center my-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-400 mb-2">
          {isFullPaper ? "Official IIT JAM CBT Simulation" : "Custom Mock Exam"}
        </p>
        <h2 className="text-2xl sm:text-3xl font-light tracking-wide mb-2">
          {config?.title || "Test Overview"}
        </h2>
        <p className="text-zinc-400 mb-8 font-light text-xs sm:text-sm">
          {isFullPaper
            ? "Exact 60-question paper order with official IIT JAM Physics marking, virtual numeric keypad, scientific calculator & constants sheet."
            : "Review your test settings and official IIT JAM marking rules before proceeding."}
        </p>

        {/* Test Summary */}
        <div className="w-full space-y-4 mb-7 text-left">
          <div className="flex justify-between items-end border-b border-white/10 pb-2">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">Total Questions</span>
            <span className="text-lg font-light tabular-nums">{questionsCount}</span>
          </div>
          <div className="flex justify-between items-end border-b border-white/10 pb-2">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">Duration</span>
            <span className="text-lg font-light tabular-nums">
              {config.duration === 180 ? "180 mins (3 hrs)" : `${config.duration} mins`}
            </span>
          </div>
          <div className="flex justify-between items-end border-b border-white/10 pb-2">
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

        {/* Official Section-wise Marking Scheme */}
        <div className="w-full rounded-2xl bg-white/[0.03] border border-white/10 p-4 sm:p-5 text-left space-y-3 mb-9">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
              Official Marking Scheme
            </span>
            <span className="text-[11px] font-light text-zinc-500">
              Unattempted: 0 marks
            </span>
          </div>

          <div className="space-y-2.5 text-xs font-light text-zinc-300">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <span className="text-white font-normal">Section-A · MCQ (30 Qs)</span>
              <span className="text-zinc-400">
                10 × 1M (<span className="text-rose-400">−⅓</span> wrong) · 20 × 2M (<span className="text-rose-400">−⅔</span> wrong)
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-t border-white/[0.06] pt-2.5">
              <span className="text-white font-normal">Section-B · MSQ (10 Qs)</span>
              <span className="text-zinc-400">
                10 × 2M · Full credit only if all correct &amp; none wrong · No negative, no partial
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-t border-white/[0.06] pt-2.5">
              <span className="text-white font-normal">Section-C · NAT (20 Qs)</span>
              <span className="text-zinc-400">
                10 × 1M &amp; 10 × 2M · Signed real number via virtual keypad · No negative
              </span>
            </div>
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
