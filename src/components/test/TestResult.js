"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import MathText from "../MathText";
import { syllabus } from "../../data/syllabus";

function deriveTestTitle(config, testMode, totalQuestions) {
  if (config?.title) return config.title;
  if (config?.isFullPaper && config?.paperYear) {
    return `IIT JAM ${config.paperYear} Physics · Official CBT Mock`;
  }
  if (testMode === "LIVE_ROOM") {
    return `Live Study Room · ${totalQuestions} Qs`;
  }
  if (config?.syllabusMode === "specific") {
    if (Array.isArray(config.selectedChapters) && config.selectedChapters.length > 0) {
      const names = syllabus
        .filter((s) => config.selectedChapters.includes(s.id))
        .map((s) => s.name);
      if (names.length === 1) return `Custom Test · ${names[0]}`;
      if (names.length === 2) return `Custom Test · ${names[0]} & ${names[1]}`;
      if (names.length > 2) return `Custom Test · ${names[0]} +${names.length - 1} Subjects`;
    }
    if (Array.isArray(config.selectedSubtopics) && config.selectedSubtopics.length > 0) {
      const first = config.selectedSubtopics[0];
      return config.selectedSubtopics.length === 1
        ? `Custom Test · ${first}`
        : `Custom Test · ${first} +${config.selectedSubtopics.length - 1}`;
    }
    return `Custom Topic Test · ${totalQuestions} Qs`;
  }
  return `Full Syllabus Mock · ${totalQuestions} Qs`;
}

function getEstimatedJamRank(scoreOutOf100) {
  if (scoreOutOf100 >= 68) {
    return {
      air: "AIR 1 – 50",
      tier: "IISc Bangalore · IIT Bombay · IIT Delhi",
      note: "Top-tier score historically competitive for every premier IIT & IISc Physics program.",
      accent: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    };
  }
  if (scoreOutOf100 >= 58) {
    return {
      air: "AIR 50 – 150",
      tier: "IIT Bombay · IIT Delhi · IIT Kanpur",
      note: "Strong top-IIT score comfortably clearing old-IIT M.Sc. Physics cutoffs in most years.",
      accent: "text-emerald-300 border-emerald-500/25 bg-emerald-500/10",
    };
  }
  if (scoreOutOf100 >= 48) {
    return {
      air: "AIR 150 – 350",
      tier: "IIT Madras · IIT Roorkee · IIT Kharagpur · IIT Guwahati",
      note: "Competitive for established IITs and Integrated PhD shortlists.",
      accent: "text-zinc-100 border-white/20 bg-white/[0.06]",
    };
  }
  if (scoreOutOf100 >= 38) {
    return {
      air: "AIR 350 – 750",
      tier: "IIT BHU · IIT Hyderabad · IIT Indore · Top NITs",
      note: "Solid IIT/NIT range — tightening MCQ negative marks can push you into the top 250.",
      accent: "text-amber-300 border-amber-500/25 bg-amber-500/10",
    };
  }
  if (scoreOutOf100 >= 28) {
    return {
      air: "AIR 750 – 1,600",
      tier: "Newer IITs · NIT Trichy · NIT Warangal · NIT Surathkal",
      note: "Typically clears General cutoff with good NIT options; review missed concepts in your Vault.",
      accent: "text-amber-200 border-amber-500/20 bg-amber-500/[0.07]",
    };
  }
  if (scoreOutOf100 >= 20) {
    return {
      air: "Near General Cutoff (~1,600 – 3,000)",
      tier: "Borderline General · OBC-NCL / EWS / SC / ST Qualifying",
      note: "Close to historical General qualifying cutoffs (~22–28). Focus on accuracy in 1-mark MCQs & NATs.",
      accent: "text-zinc-300 border-white/15 bg-white/[0.04]",
    };
  }
  return {
    air: "Below Typical General Cutoff",
    tier: "Focus on High-Yield Topics & Mistakes Vault",
    note: "Historical General qualifying cutoffs usually sit around 22–28/100. Drill your weak topics and retake!",
    accent: "text-rose-300 border-rose-500/25 bg-rose-500/10",
  };
}

export default function TestResult({
  questions,
  answers,
  config = null,
  testMode = null,
  isHistoryView = false,
  saveToHistory = true,
  closeLabel = "← Return to Practice",
  onRetake = null,
  topBanner = null,
  onClose,
}) {
  const [filter, setFilter] = useState("all");
  const [expandedQuestionKey, setExpandedQuestionKey] = useState(null);
  const [savedToHistory, setSavedToHistory] = useState(false);
  const hasSavedRef = useRef(false);

  const getCorrectOptions = (question) => {
    if (question.type === "NAT") return [String(question.correctAnswer)];
    if (Array.isArray(question.correctAnswers)) return question.correctAnswers;
    if (typeof question.correctAnswer === "number") return [question.correctAnswer];
    return [];
  };

  const arraysMatch = (first, second) => {
    if (!first || !second) return false;
    if (first.length !== second.length) return false;
    const firstSet = new Set(first);
    return second.every((val) => firstSet.has(val));
  };

  const processedQuestions = useMemo(() => {
    return questions.map((q, i) => {
      const userAns = answers[i]?.value;
      const status = answers[i]?.status;
      const correctOpts = getCorrectOptions(q);
      const fallbackMarks =
        q.type === "MSQ"
          ? 2
          : (q.id >= 1 && q.id <= 10) || (q.id >= 41 && q.id <= 50)
          ? 1
          : 2;
      const qMarks = Number(q.marks) || fallbackMarks;

      let isCorrect = false;
      let isAttempted = false;

      const trimmedStr = typeof userAns === "string" ? userAns.trim() : "";
      const isEmpty =
        userAns === null ||
        userAns === undefined ||
        userAns === "" ||
        (q.type === "NAT" && ["-", ".", "-."].includes(trimmedStr)) ||
        (Array.isArray(userAns) && userAns.length === 0);

      if (!isEmpty && status !== "unvisited") {
        isAttempted = true;
        if (q.type === "NAT") {
          const entered = Number(String(userAns).trim());
          if (!isNaN(entered)) {
            if (q.correctAnswerMin !== undefined && q.correctAnswerMax !== undefined) {
              if (entered >= q.correctAnswerMin && entered <= q.correctAnswerMax) isCorrect = true;
            } else if (entered === Number(q.correctAnswer)) {
              isCorrect = true;
            }
          }
        } else if (q.type === "MSQ") {
          if (arraysMatch(Array.isArray(userAns) ? userAns : [], correctOpts)) isCorrect = true;
        } else if (userAns === correctOpts[0]) {
          isCorrect = true;
        }
      }

      let qStatus = "unattempted";
      let marksAwarded = 0;
      if (isAttempted) {
        qStatus = isCorrect ? "correct" : "wrong";
        if (isCorrect) {
          marksAwarded = qMarks;
        } else if (q.type === "MCQ") {
          marksAwarded = -(qMarks / 3);
        }
      }

      return {
        ...q,
        uniqueKey: `${q.year}-${q.id}-${i}`,
        originalIndex: i,
        qMarks,
        marksAwarded,
        userAns,
        correctOpts,
        isCorrect,
        isAttempted,
        qStatus,
      };
    });
  }, [questions, answers]);

  const results = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    let rawMarks = 0;
    let maxMarks = 0;
    let negativeMarks = 0;

    const sections = {
      MCQ: { marks: 0, max: 0, correct: 0, wrong: 0, total: 0 },
      MSQ: { marks: 0, max: 0, correct: 0, wrong: 0, total: 0 },
      NAT: { marks: 0, max: 0, correct: 0, wrong: 0, total: 0 },
    };

    processedQuestions.forEach((pq) => {
      maxMarks += pq.qMarks;
      rawMarks += pq.marksAwarded;
      if (pq.marksAwarded < 0) negativeMarks += Math.abs(pq.marksAwarded);

      if (pq.qStatus === "correct") correct++;
      else if (pq.qStatus === "wrong") wrong++;
      else unattempted++;

      const sec = sections[pq.type];
      if (sec) {
        sec.total++;
        sec.max += pq.qMarks;
        sec.marks += pq.marksAwarded;
        if (pq.qStatus === "correct") sec.correct++;
        else if (pq.qStatus === "wrong") sec.wrong++;
      }
    });

    const normalized100 = maxMarks > 0 ? (rawMarks / maxMarks) * 100 : 0;

    return {
      correct,
      wrong,
      unattempted,
      total: questions.length,
      rawMarks: Number(rawMarks.toFixed(2)),
      maxMarks,
      negativeMarks: Number(negativeMarks.toFixed(2)),
      normalized100: Number(normalized100.toFixed(2)),
      sections,
    };
  }, [processedQuestions, questions.length]);

  const rankEstimate = useMemo(() => {
    const showRank = Boolean(config?.isFullPaper) || results.maxMarks === 100;
    if (!showRank) return null;
    return getEstimatedJamRank(results.rawMarks);
  }, [config, results.maxMarks, results.rawMarks]);

  const filteredQuestions = useMemo(() => {
    if (filter === "all") return processedQuestions;
    return processedQuestions.filter((pq) => pq.qStatus === filter);
  }, [processedQuestions, filter]);

  useEffect(() => {
    if (isHistoryView || hasSavedRef.current) return;
    hasSavedRef.current = true;

    const persistResults = async () => {
      // 1. Save complete test attempt to My Tests history
      if (saveToHistory) {
        const attemptedCount = results.correct + results.wrong;
        const accuracyPct =
          attemptedCount > 0 ? Number(((results.correct / attemptedCount) * 100).toFixed(1)) : 0;
        const resolvedMode =
          testMode || (config?.isFullPaper ? "FULL_PAPER" : "CUSTOM");
        const resolvedTitle = deriveTestTitle(config, resolvedMode, questions.length);

        fetch("/api/tests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: resolvedTitle,
            mode: resolvedMode,
            config: config || null,
            questionKeys: questions.map((q) => `${q.year}-${q.id}`),
            answers: answers || {},
            totalQs: results.total,
            correct: results.correct,
            wrong: results.wrong,
            unattempted: results.unattempted,
            rawMarks: results.rawMarks,
            maxMarks: results.maxMarks,
            accuracy: accuracyPct,
            durationMins: Number(config?.duration) || 30,
          }),
        })
          .then((res) => {
            if (res.ok) setSavedToHistory(true);
          })
          .catch((err) => console.error("Failed to save test history:", err));
      }

      // 2. Sync per-question attempts & Vault
      for (let i = 0; i < processedQuestions.length; i++) {
        const pq = processedQuestions[i];
        if (!pq.isAttempted) continue;

        await fetch("/api/vault", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId: `${pq.year}-${pq.id}`, isCorrect: pq.isCorrect }),
        }).catch((err) => console.error(err));

        const selectedAnsStr = Array.isArray(pq.userAns)
          ? pq.userAns
              .map((a) => a + 1)
              .sort()
              .join(",")
          : pq.type === "MCQ"
          ? String(Number(pq.userAns) + 1)
          : String(pq.userAns);

        await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionId: `${pq.year}-${pq.id}`,
            isCorrect: pq.isCorrect,
            timeTaken: 0,
            subject: pq.subject,
            selectedAnswer: selectedAnsStr,
          }),
        }).catch((err) => console.error(err));
      }
    };
    persistResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isPracticeMode = testMode === "PRACTICE";
  const headingText = isHistoryView
    ? isPracticeMode
      ? "Practice Set Review"
      : "Test Review"
    : "Test Submitted";

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto font-sans text-white">
      {/* Consistent Jamphy Starry Backdrop */}
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.66)), url('/bgpicdarker.png')",
        }}
      />

      {/* Minimalist Top Bar matching Jamphy pages */}
      <nav className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 cursor-pointer focus:outline-none"
              aria-label="Close Review"
            >
              <Image
                src="/jamphy2sized.png"
                alt="Jamphy"
                width={148}
                height={40}
                className="h-auto w-24 sm:w-32 object-contain shrink-0"
                priority
              />
            </button>
            <span className="h-4 w-px bg-white/15 hidden sm:block" />
            <span className="font-light tracking-[0.2em] text-xs uppercase text-zinc-400 hidden sm:block truncate">
              {headingText}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {isHistoryView && onRetake && (
              <button
                type="button"
                onClick={onRetake}
                className="text-xs font-light tracking-wider uppercase text-zinc-300 hover:text-white transition cursor-pointer"
              >
                {isPracticeMode ? "Retake Untimed" : "Retake"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-light tracking-wider uppercase text-zinc-400 hover:text-white transition cursor-pointer"
            >
              {closeLabel}
            </button>
          </div>
        </div>
      </nav>

      {topBanner}

      <div className="w-full flex flex-col items-center px-4 sm:px-6 pb-20">
      <div className="w-full max-w-4xl my-8 sm:my-12 flex flex-col items-center">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-400">
            {deriveTestTitle(config, testMode, questions.length)}
          </p>
          {savedToHistory && !isHistoryView && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-medium tracking-wide">
              Saved to My Tests ✓
            </span>
          )}
        </div>
        <h1 className="text-3xl sm:text-5xl font-light tracking-wide mb-3 text-center text-white">
          {headingText}
        </h1>
        <p className="text-zinc-400 mb-10 font-light text-xs sm:text-sm text-center max-w-2xl leading-relaxed">
          {isPracticeMode
            ? "Untimed Randomized Practice · Expand any question below to inspect your response and the step-by-step solution."
            : "Section-A (MCQ): +1/−⅓ & +2/−⅔ · Section-B (MSQ): +2 (no negative, no partial credit) · Section-C (NAT): +1/+2 (no negative) · Unattempted: 0"}
        </p>

        {/* Official JAM Score + Question Counts */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 w-full mb-8 pb-8 border-b border-white/10 tabular-nums">
          <div className="col-span-2 md:col-span-2 flex flex-col items-center md:items-start justify-center">
            <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-1">
              Official JAM Score
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-light text-white">{results.rawMarks}</span>
              <span className="text-lg font-light text-zinc-500">/ {results.maxMarks}</span>
            </div>
            {results.negativeMarks > 0 && (
              <span className="text-xs font-light text-rose-400/90 mt-1">
                −{results.negativeMarks} negative marks in MCQs
              </span>
            )}
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="text-4xl font-light text-emerald-400 mb-1">{results.correct}</div>
            <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.18em]">
              Correct
            </div>
          </div>
          <div className="flex flex-col items-center justify-center">
            <div className="text-4xl font-light text-rose-400 mb-1">{results.wrong}</div>
            <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.18em]">
              Wrong
            </div>
          </div>
          <div className="flex flex-col items-center justify-center">
            <div className="text-4xl font-light text-zinc-400 mb-1">{results.unattempted}</div>
            <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.18em]">
              Skipped
            </div>
          </div>
        </div>

        {/* Section-wise Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mb-8 tabular-nums">
          {[
            { key: "MCQ", label: "Section A · MCQ" },
            { key: "MSQ", label: "Section B · MSQ" },
            { key: "NAT", label: "Section C · NAT" },
          ].map(({ key, label }) => {
            const s = results.sections[key];
            if (!s || s.total === 0) return null;
            return (
              <div
                key={key}
                className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] flex flex-col justify-between"
              >
                <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 font-medium">
                  {label}
                </span>
                <div className="flex items-baseline justify-between mt-2">
                  <span className="text-xl font-light text-white">
                    {Number(s.marks.toFixed(2))} <span className="text-xs text-zinc-500">/ {s.max}</span>
                  </span>
                  <span className="text-xs text-zinc-400">
                    {s.correct}✓ · {s.wrong}✗
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Estimated IIT JAM Physics AIR & Cutoff Guide (for full 100-mark papers) */}
        {rankEstimate && (
          <div className={`w-full mb-12 p-6 rounded-2xl border ${rankEstimate.accent}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] opacity-80 font-medium">
                  Estimated IIT JAM Physics Standing (Historical Benchmark)
                </p>
                <h2 className="text-2xl sm:text-3xl font-light text-white mt-1">
                  {rankEstimate.air}
                </h2>
              </div>
              <div className="text-xs font-medium text-zinc-200 sm:text-right">
                {rankEstimate.tier}
              </div>
            </div>
            <p className="text-xs font-light text-zinc-300 leading-relaxed">
              {rankEstimate.note}{" "}
              <span className="text-zinc-500">
                (Actual AIR varies each year with paper difficulty &amp; candidate pool.)
              </span>
            </p>
          </div>
        )}

        {/* Filters */}
        <div className="w-full mb-8 flex gap-6 sm:gap-8 justify-center overflow-x-auto pb-2 scrollbar-hide">
          {[
            { id: "all", label: "All Questions" },
            { id: "correct", label: "Correct" },
            { id: "wrong", label: "Incorrect" },
            { id: "unattempted", label: "Unattempted" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id);
                setExpandedQuestionKey(null);
              }}
              className={`text-sm sm:text-base font-light tracking-wide whitespace-nowrap transition pb-1.5 cursor-pointer ${
                filter === f.id
                  ? "text-white border-b border-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Detailed Review Accordion */}
        <div className="w-full mb-12 space-y-2 text-left">
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 text-sm">
              No questions found for this filter.
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isExpanded = expandedQuestionKey === q.uniqueKey;

              let badgeStyle = "text-zinc-500";
              let badgeLabel = "Skipped";

              if (q.qStatus === "correct") {
                badgeStyle = "text-emerald-400";
                badgeLabel = `+${q.qMarks}`;
              } else if (q.qStatus === "wrong") {
                badgeStyle = "text-rose-400";
                badgeLabel = q.type === "MCQ" ? `${q.marksAwarded.toFixed(2)}` : "0";
              }

              return (
                <div
                  key={q.uniqueKey}
                  className="border-b border-white/[0.08] transition-all duration-300"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedQuestionKey(isExpanded ? null : q.uniqueKey)}
                    className="w-full py-5 flex items-center justify-between gap-4 hover:pl-2 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="text-sm font-mono text-zinc-500 group-hover:text-white transition">
                        {String(q.originalIndex + 1).padStart(2, "0")}
                      </span>
                      <span className="text-zinc-300 font-light truncate max-w-[200px] sm:max-w-xl text-sm sm:text-base group-hover:text-white transition">
                        {q.question.replace(/\\\[.*?\\\]|\\\(.*?\\\)|\$[^$]+\$/g, "...").slice(0, 80).trim()}...
                      </span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className={`text-xs font-mono font-medium uppercase ${badgeStyle}`}>
                        {badgeLabel}
                      </span>
                      <svg
                        className={`w-4 h-4 text-zinc-500 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="py-6 pl-4 sm:pl-10 pr-2 bg-transparent space-y-6">
                      <div className="flex gap-3 text-xs text-zinc-500 uppercase tracking-widest">
                        <span>{q.type}</span>
                        <span>·</span>
                        <span>{q.year} Q{q.id}</span>
                        <span>·</span>
                        <span>{q.subject}</span>
                      </div>

                      <div className="text-base sm:text-lg text-white leading-relaxed font-light overflow-x-auto">
                        <MathText>{q.question}</MathText>
                      </div>

                      {(q.questionImage || q.imageUrl || q.image) && (
                        <div>
                          <img
                            src={q.questionImage || q.imageUrl || q.image}
                            alt="Question diagram"
                            className="max-h-[320px] max-w-full w-auto rounded-xl border border-white/10"
                          />
                        </div>
                      )}

                      <div className="grid gap-3">
                        {q.type === "NAT" ? (
                          <div className="flex gap-12">
                            <div>
                              <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-1">
                                Your Answer
                              </div>
                              <div
                                className={`text-2xl font-light font-mono ${
                                  !q.isAttempted
                                    ? "text-zinc-500"
                                    : q.isCorrect
                                    ? "text-emerald-400"
                                    : "text-rose-400"
                                }`}
                              >
                                {q.isAttempted ? q.userAns : "—"}
                              </div>
                            </div>
                            <div>
                              <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-1">
                                Official Key
                              </div>
                              <div className="text-2xl font-light font-mono text-white">
                                {q.correctAnswerMin !== undefined
                                  ? `${q.correctAnswerMin} – ${q.correctAnswerMax}`
                                  : q.correctAnswer}
                              </div>
                            </div>
                          </div>
                        ) : (
                          q.options.map((opt, optIndex) => {
                            const isUserSelected =
                              q.type === "MSQ"
                                ? Array.isArray(q.userAns) && q.userAns.includes(optIndex)
                                : q.userAns === optIndex;
                            const isOptionCorrect = q.correctOpts.includes(optIndex);
                            const optImg = q.optionImages?.[optIndex];

                            let style = "text-zinc-500";
                            let icon = null;

                            if (isOptionCorrect) {
                              style = "text-emerald-400";
                              icon = (
                                <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              );
                            } else if (isUserSelected && !isOptionCorrect) {
                              style = "text-rose-400";
                              icon = (
                                <svg className="w-5 h-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              );
                            }

                            return (
                              <div key={optIndex} className={`flex gap-4 items-start ${style}`}>
                                <div className="text-sm font-mono w-5 pt-0.5">
                                  {String.fromCharCode(65 + optIndex)}.
                                </div>
                                <div className="flex-1 space-y-2">
                                  {opt && (
                                    <div className={`text-sm sm:text-base font-light ${isOptionCorrect || isUserSelected ? "text-white" : "text-zinc-400"}`}>
                                      <MathText>{opt}</MathText>
                                    </div>
                                  )}
                                  {optImg && (
                                    <img
                                      src={optImg}
                                      alt={`Option ${String.fromCharCode(65 + optIndex)}`}
                                      className="max-h-36 w-auto rounded-lg border border-white/10"
                                    />
                                  )}
                                </div>
                                {icon && <div className="shrink-0">{icon}</div>}
                              </div>
                            );
                          })
                        )}
                      </div>

                      {q.detailedSolution && (
                        <div className="pt-6 border-t border-white/[0.08]">
                          <h4 className="text-[11px] font-medium text-zinc-500 uppercase tracking-[0.2em] mb-3">
                            Detailed Solution
                          </h4>
                          <div className="text-zinc-300 leading-relaxed font-light text-sm sm:text-base overflow-x-auto">
                            <MathText>{q.detailedSolution}</MathText>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-3 rounded-xl bg-white text-black text-xs font-medium tracking-[0.18em] uppercase hover:bg-zinc-200 transition cursor-pointer"
          >
            {closeLabel}
          </button>
          {isHistoryView && onRetake && (
            <button
              type="button"
              onClick={onRetake}
              className="px-7 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-medium tracking-[0.16em] uppercase transition cursor-pointer"
            >
              Retake Test
            </button>
          )}
          {!isHistoryView && (
            <Link
              href="/tests"
              className="px-7 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-zinc-200 hover:text-white text-xs font-medium tracking-[0.16em] uppercase transition"
            >
              View My Tests →
            </Link>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
