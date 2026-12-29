import { useState, useEffect, useMemo } from "react";

export default function TestOverview({
  config,
  questionsCount,
  testQuestions = [],
  onStart,
  onCancel,
}) {
  const [countdown, setCountdown] = useState(null);
  const [showAllTopics, setShowAllTopics] = useState(false);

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

  const typeCounts = useMemo(() => {
    const counts = { MCQ: 0, MSQ: 0, NAT: 0 };
    testQuestions.forEach((q) => {
      if (counts[q.type] !== undefined) counts[q.type]++;
    });
    return counts;
  }, [testQuestions]);

  const totalMarks = useMemo(() => {
    if (!testQuestions.length) return null;
    return testQuestions.reduce((acc, q) => acc + (Number(q.marks) || 1), 0);
  }, [testQuestions]);

  if (countdown !== null) {
    return (
      <div
        className="fixed inset-0 z-[200] bg-cover bg-center bg-no-repeat flex items-center justify-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.66)), url('/bgpicdarker.png')",
        }}
      >
        <div className="text-[120px] md:text-[220px] font-light text-white animate-pulse">
          {countdown > 0 ? countdown : "GO!"}
        </div>
      </div>
    );
  }

  const isFullPaper = Boolean(config?.isFullPaper);
  const wasCapped = !isFullPaper && config?.numQuestions > questionsCount;

  const selectedTopicNames =
    config?.syllabusMode === "specific"
      ? config.selectedSubSubtopics?.length
        ? config.selectedSubSubtopics
        : config.selectedSubtopics?.length
        ? config.selectedSubtopics
        : []
      : [];

  const visibleTopics = showAllTopics ? selectedTopicNames : selectedTopicNames.slice(0, 6);
  const remainingTopicCount = selectedTopicNames.length - visibleTopics.length;

  const activeSections = [
    {
      type: "MCQ",
      title: "Section-A · MCQ",
      rule: (
        <>
          1-mark (+1 / <span className="text-rose-400">−⅓</span> wrong) · 2-mark (+2 /{" "}
          <span className="text-rose-400">−⅔</span> wrong)
        </>
      ),
    },
    {
      type: "MSQ",
      title: "Section-B · MSQ",
      rule: "2 marks · Full credit only if all correct & none wrong · No negative, no partial",
    },
    {
      type: "NAT",
      title: "Section-C · NAT",
      rule: "1-mark & 2-mark · Signed real number via virtual keypad · No negative",
    },
  ].filter((sec) => {
    if (testQuestions.length > 0) return typeCounts[sec.type] > 0;
    return !config?.types || config.types.includes(sec.type);
  });

  const breakdownParts = [
    typeCounts.MCQ > 0 ? `${typeCounts.MCQ} MCQ` : null,
    typeCounts.MSQ > 0 ? `${typeCounts.MSQ} MSQ` : null,
    typeCounts.NAT > 0 ? `${typeCounts.NAT} NAT` : null,
  ].filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-[100] bg-cover bg-center bg-no-repeat flex flex-col items-center justify-center p-4 sm:p-6 text-white font-sans overflow-y-auto"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0, 0, 0, 0.58), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')",
      }}
    >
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
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-1 border-b border-white/10 pb-2.5">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">
              Total Questions
            </span>
            <div className="sm:text-right">
              <div className="flex items-baseline sm:justify-end gap-2 tabular-nums">
                <span className="text-lg font-light text-white">{questionsCount}</span>
                {totalMarks !== null && (
                  <span className="text-xs font-light text-zinc-400">({totalMarks} marks)</span>
                )}
              </div>
              {breakdownParts.length > 0 && (
                <div className="text-[11px] font-light text-zinc-400 mt-0.5">
                  {breakdownParts.join(" · ")}
                </div>
              )}
              {wasCapped && (
                <div className="text-[11px] font-light text-amber-400/90 mt-0.5">
                  All {questionsCount} matching questions included (requested {config.numQuestions})
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-end border-b border-white/10 pb-2.5">
            <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em]">
              Duration
            </span>
            <span className="text-lg font-light tabular-nums">
              {config.duration === 180 ? "180 mins (3 hrs)" : `${config.duration} mins`}
            </span>
          </div>

          <div className="border-b border-white/10 pb-3 space-y-2">
            <div className="flex justify-between items-baseline gap-4">
              <span className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em] shrink-0">
                Syllabus
              </span>
              {isFullPaper ? (
                <span className="text-sm font-light text-zinc-300 text-right">
                  Complete IIT JAM {config.paperYear} Paper (100 Marks)
                </span>
              ) : config?.syllabusMode === "full" ? (
                <span className="text-sm font-light text-zinc-300 text-right">Full Syllabus</span>
              ) : (
                <span className="text-xs font-light text-zinc-400 text-right">
                  {selectedTopicNames.length} selected
                </span>
              )}
            </div>

            {selectedTopicNames.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {visibleTopics.map((name) => (
                  <span
                    key={name}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-[11px] font-light text-zinc-200"
                  >
                    {name}
                  </span>
                ))}
                {remainingTopicCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAllTopics(true)}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/15 border border-white/15 text-[11px] font-medium text-white transition cursor-pointer"
                  >
                    +{remainingTopicCount} more
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Official Section-wise Marking Scheme (Dynamic to this test, no hardcoded 30/10/20 counts) */}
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
            {activeSections.map((sec, idx) => (
              <div
                key={sec.type}
                className={`flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 ${
                  idx > 0 ? "border-t border-white/[0.06] pt-2.5" : ""
                }`}
              >
                <span className="text-white font-normal shrink-0">{sec.title}</span>
                <span className="text-zinc-400 sm:text-right">{sec.rule}</span>
              </div>
            ))}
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
