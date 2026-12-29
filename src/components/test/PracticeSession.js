"use client";

import { useState, useRef, useMemo } from "react";
import { useSession } from "next-auth/react";
import MathText from "../MathText";
import JamCalculator from "../JamCalculator";
import ConstantsFormulaDrawer from "../ConstantsFormulaDrawer";
import SoundToggleButton from "../SoundToggleButton";
import { playAnswerSound } from "../../lib/soundEffects";

const OPTION_LETTERS = ["A", "B", "C", "D"];

function getCorrectIndices(q) {
  if (!q) return [];
  if (q.type === "MSQ" && Array.isArray(q.correctAnswers)) return q.correctAnswers;
  if (q.type === "MCQ" && typeof q.correctAnswer === "number") return [q.correctAnswer];
  return [];
}

function formatCorrectAnswerLabel(q) {
  if (!q) return "";
  if (q.type === "NAT") {
    if (q.correctAnswerMin !== undefined && q.correctAnswerMax !== undefined) {
      return `${q.correctAnswerMin} to ${q.correctAnswerMax}`;
    }
    return String(q.correctAnswer ?? "");
  }
  const idxs = getCorrectIndices(q);
  return idxs.map((i) => OPTION_LETTERS[i] || i + 1).join(", ");
}

export default function PracticeSession({
  questions,
  config,
  vaultItems,
  onToggleBookmark,
  onAttemptSaved,
  onShuffleNewSet,
  onChangeFilters,
  onClose,
}) {
  const { data: session } = useSession();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState("active"); // active | summary
  const [reviewWrongOnly, setReviewWrongOnly] = useState(false);

  // Per-question interaction state keyed by index
  // answers[idx] = { selected: number | number[] | string, status: 'correct' | 'wrong' | 'revealed', showSolution: boolean }
  const [answers, setAnswers] = useState({});
  const [draftMcq, setDraftMcq] = useState(null);
  const [draftMsq, setDraftMsq] = useState([]);
  const [draftNat, setDraftNat] = useState("");

  // Tools
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isConstantsOpen, setIsConstantsOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);

  const loadTimeRef = useRef(Date.now());

  const activeQuestion = questions[currentIndex];
  const currentRecord = answers[currentIndex] || null;
  const isEvaluated = Boolean(currentRecord);

  const navigateTo = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= questions.length) return;
    setCurrentIndex(nextIdx);
    const saved = answers[nextIdx];
    const nextQ = questions[nextIdx];
    if (saved) {
      setDraftMcq(nextQ.type === "MCQ" ? saved.selected : null);
      setDraftMsq(nextQ.type === "MSQ" && Array.isArray(saved.selected) ? saved.selected : []);
      setDraftNat(nextQ.type === "NAT" ? String(saved.selected ?? "") : "");
    } else {
      setDraftMcq(null);
      setDraftMsq([]);
      setDraftNat("");
    }
    loadTimeRef.current = Date.now();
    setIsNavOpen(false);
  };

  const persistAttempt = (q, isCorrect, selectedStr) => {
    if (!session?.user) return;
    const questionId = `${q.year}-${q.id}`;
    const timeTaken = Math.max(1, Math.floor((Date.now() - loadTimeRef.current) / 1000));

    fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, isCorrect }),
    }).catch((err) => console.error(err));

    fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId,
        isCorrect,
        timeTaken,
        subject: q.subject || "Physics",
        selectedAnswer: selectedStr,
      }),
    })
      .then(() => onAttemptSaved?.(questionId))
      .catch((err) => console.error(err));
  };

  const handleCheckAnswer = () => {
    if (!activeQuestion || isEvaluated) return;

    let isCorrect = false;
    let selectedPayload = null;
    let selectedStr = "";

    if (activeQuestion.type === "MCQ") {
      if (draftMcq === null) return;
      const [correctIdx] = getCorrectIndices(activeQuestion);
      isCorrect = draftMcq === correctIdx;
      selectedPayload = draftMcq;
      selectedStr = String(draftMcq + 1);
    } else if (activeQuestion.type === "MSQ") {
      if (draftMsq.length === 0) return;
      const correctIdxs = getCorrectIndices(activeQuestion);
      const cSet = new Set(correctIdxs);
      isCorrect =
        draftMsq.length === correctIdxs.length &&
        draftMsq.every((idx) => cSet.has(idx));
      selectedPayload = [...draftMsq];
      selectedStr = draftMsq.map((i) => i + 1).sort().join(",");
    } else {
      const trimmed = String(draftNat).trim();
      if (trimmed === "") return;
      const entered = Number(trimmed);
      if (Number.isNaN(entered)) return;
      if (
        activeQuestion.correctAnswerMin !== undefined &&
        activeQuestion.correctAnswerMax !== undefined
      ) {
        isCorrect =
          entered >= activeQuestion.correctAnswerMin &&
          entered <= activeQuestion.correctAnswerMax;
      } else {
        isCorrect = entered === Number(activeQuestion.correctAnswer);
      }
      selectedPayload = trimmed;
      selectedStr = String(entered);
    }

    playAnswerSound(isCorrect);
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: {
        selected: selectedPayload,
        status: isCorrect ? "correct" : "wrong",
        showSolution: true,
      },
    }));
    persistAttempt(activeQuestion, isCorrect, selectedStr);
  };

  const handleRevealSolution = () => {
    if (!activeQuestion || isEvaluated) return;
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: {
        selected: null,
        status: "revealed",
        showSolution: true,
      },
    }));
  };

  const toggleMsqOption = (idx) => {
    if (isEvaluated) return;
    setDraftMsq((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const stats = useMemo(() => {
    const entries = Object.values(answers);
    const correct = entries.filter((e) => e.status === "correct").length;
    const wrong = entries.filter((e) => e.status === "wrong").length;
    const revealed = entries.filter((e) => e.status === "revealed").length;
    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { correct, wrong, revealed, attempted, accuracy };
  }, [answers]);

  const canCheck =
    !isEvaluated &&
    ((activeQuestion?.type === "MCQ" && draftMcq !== null) ||
      (activeQuestion?.type === "MSQ" && draftMsq.length > 0) ||
      (activeQuestion?.type === "NAT" && String(draftNat).trim() !== ""));

  const qKey = activeQuestion ? `${activeQuestion.year}-${activeQuestion.id}` : "";
  const isSaved =
    activeQuestion &&
    (vaultItems?.has(qKey) || vaultItems?.has(String(activeQuestion.id)));

  // SUMMARY SCREEN
  if (phase === "summary") {
    const reviewItems = questions
      .map((q, idx) => ({ q, idx, rec: answers[idx] || null }))
      .filter((item) => (!reviewWrongOnly ? true : item.rec?.status === "wrong" || item.rec?.status === "revealed"));

    return (
      <div className="fixed inset-0 z-[100] bg-zinc-950 text-white overflow-y-auto font-sans">
        <div
          className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none transform-gpu"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.78)), url('/bgpicdarker.png')",
          }}
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
          <div className="rounded-3xl sm:rounded-[32px] border border-zinc-800/80 bg-zinc-950/95 p-6 sm:p-10 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-zinc-800/60">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-2">
                  Untimed Randomized Practice
                </p>
                <h1 className="text-2xl sm:text-3xl font-light tracking-wide text-white">
                  Practice Summary
                </h1>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onChangeFilters}
                  className="px-4 py-2 rounded-2xl border border-zinc-800 text-xs font-light text-zinc-300 hover:border-zinc-600 hover:text-white transition cursor-pointer"
                >
                  Change Filters
                </button>
                <button
                  type="button"
                  onClick={onShuffleNewSet}
                  className="px-5 py-2 rounded-2xl bg-white text-black text-xs font-medium tracking-wide uppercase hover:bg-zinc-200 transition cursor-pointer"
                >
                  Shuffle New Set →
                </button>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
                  Attempted
                </div>
                <div className="text-2xl font-light text-white tabular-nums">
                  {stats.attempted}
                  <span className="text-sm text-zinc-500"> / {questions.length}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
                <div className="text-[10px] uppercase tracking-[0.18em] text-emerald-400/80 mb-1">
                  Correct
                </div>
                <div className="text-2xl font-light text-emerald-300 tabular-nums">
                  {stats.correct}
                </div>
              </div>
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
                <div className="text-[10px] uppercase tracking-[0.18em] text-rose-400/80 mb-1">
                  Wrong
                </div>
                <div className="text-2xl font-light text-rose-300 tabular-nums">
                  {stats.wrong}
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
                  Accuracy
                </div>
                <div className="text-2xl font-light text-white tabular-nums">
                  {stats.accuracy}%
                </div>
              </div>
            </div>

            {/* Question List Review */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                Session Questions
              </h2>
              <button
                type="button"
                onClick={() => setReviewWrongOnly((prev) => !prev)}
                className={`px-3 py-1 rounded-xl border text-xs font-light transition cursor-pointer ${
                  reviewWrongOnly
                    ? "border-white bg-white text-black font-normal"
                    : "border-zinc-800 text-zinc-400 hover:text-white"
                }`}
              >
                {reviewWrongOnly ? "Showing Missed / Revealed" : "Show Missed Only"}
              </button>
            </div>

            <div className="space-y-2.5 max-h-[42vh] overflow-y-auto pr-1">
              {reviewItems.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 text-center text-sm font-light text-zinc-400">
                  No missed questions in this filter.
                </div>
              ) : (
                reviewItems.map(({ q, idx, rec }) => {
                  const statusLabel =
                    rec?.status === "correct"
                      ? "Correct"
                      : rec?.status === "wrong"
                      ? "Wrong"
                      : rec?.status === "revealed"
                      ? "Revealed"
                      : "Skipped";
                  const statusCls =
                    rec?.status === "correct"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : rec?.status === "wrong"
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                      : rec?.status === "revealed"
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                      : "border-zinc-800 bg-zinc-900 text-zinc-500";
                  return (
                    <button
                      key={`${q.year}-${q.id}-${idx}`}
                      type="button"
                      onClick={() => {
                        setPhase("active");
                        navigateTo(idx);
                      }}
                      className="w-full text-left rounded-2xl border border-zinc-800/70 bg-zinc-900/40 hover:bg-zinc-900/80 hover:border-zinc-700 px-4 py-3 transition flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400 mb-1">
                          <span className="font-mono text-zinc-500">#{idx + 1}</span>
                          <span className="text-zinc-200">
                            {q.examTag || `JAM ${q.year}`}
                          </span>
                          <span>·</span>
                          <span className="truncate">{q.subject}</span>
                          <span>·</span>
                          <span>{q.type}</span>
                        </div>
                        <div className="text-xs font-light text-zinc-300 truncate">
                          {q.question.replace(/\s+/g, " ").slice(0, 110)}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] shrink-0 ${statusCls}`}
                      >
                        {statusLabel}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="mt-8 pt-4 border-t border-zinc-800/60 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPhase("active")}
                className="text-xs font-light text-zinc-400 hover:text-white transition cursor-pointer"
              >
                ← Return to Questions
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-2xl border border-zinc-700 text-xs font-medium text-zinc-200 hover:bg-white hover:text-black transition cursor-pointer"
              >
                Exit Practice Mode
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE UNTIMED PRACTICE SCREEN
  return (
    <div className="fixed inset-0 z-[100] bg-zinc-950 text-white flex flex-col font-sans overflow-hidden">
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none transform-gpu"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.78)), url('/bgpicdarker.png')",
        }}
      />

      {/* Sticky Monochrome Top Bar */}
      <header className="border-b border-white/10 bg-zinc-950/90 backdrop-blur-xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 hover:bg-zinc-800 text-xs text-zinc-300 hover:text-white transition cursor-pointer shrink-0"
          >
            ← Exit
          </button>
          <div className="hidden sm:flex items-center gap-2 min-w-0">
            <span className="text-sm font-light tracking-wide text-white truncate">
              Practice Mode
            </span>
            <span className="px-2 py-0.5 rounded-full border border-zinc-800 bg-zinc-900 text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              Untimed · Shuffled
            </span>
          </div>
          <span className="text-xs font-mono text-zinc-400 tabular-nums shrink-0">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <SoundToggleButton />
          <button
            type="button"
            onClick={() => setIsCalcOpen((prev) => !prev)}
            title="IIT JAM Scientific Calculator"
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-light transition cursor-pointer ${
              isCalcOpen
                ? "border-white bg-white text-black font-medium"
                : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white hover:border-zinc-700"
            }`}
          >
            Calc
          </button>
          <button
            type="button"
            onClick={() => setIsConstantsOpen(true)}
            title="Constants & Formulas"
            className="px-2.5 sm:px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 text-xs font-light text-zinc-300 hover:text-white hover:border-zinc-700 transition cursor-pointer"
          >
            Formulas
          </button>
          <button
            type="button"
            onClick={() => setIsNavOpen((prev) => !prev)}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 text-xs font-light text-zinc-300 hover:text-white hover:border-zinc-700 transition cursor-pointer"
          >
            Grid
          </button>
          <button
            type="button"
            onClick={() => setPhase("summary")}
            className="px-3 py-1.5 rounded-xl bg-white text-black text-xs font-medium hover:bg-zinc-200 transition cursor-pointer"
          >
            Finish
          </button>
        </div>
      </header>

      {/* Collapsible Question Jump Grid */}
      {isNavOpen && (
        <div className="border-b border-white/10 bg-zinc-950/95 px-4 sm:px-6 py-3 shrink-0 z-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-2">
              <span className="uppercase tracking-[0.16em]">Jump to Question</span>
              <span>
                {stats.correct} right · {stats.wrong} wrong ·{" "}
                {questions.length - stats.attempted - stats.revealed} remaining
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {questions.map((q, idx) => {
                const rec = answers[idx];
                const isCurrent = idx === currentIndex;
                let cls =
                  "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:text-white hover:border-zinc-600";
                if (isCurrent) {
                  cls = "border-white bg-white text-black font-semibold";
                } else if (rec?.status === "correct") {
                  cls = "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
                } else if (rec?.status === "wrong") {
                  cls = "border-rose-500/40 bg-rose-500/15 text-rose-300";
                } else if (rec?.status === "revealed") {
                  cls = "border-amber-500/40 bg-amber-500/15 text-amber-300";
                }
                return (
                  <button
                    key={`${q.year}-${q.id}-${idx}`}
                    type="button"
                    onClick={() => navigateTo(idx)}
                    className={`w-8 h-8 rounded-lg border text-xs font-mono transition cursor-pointer ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Scrollable Question Area */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 sm:py-10">
        {activeQuestion && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Metadata Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full border border-white/15 bg-white/[0.06] text-white font-medium">
                  {activeQuestion.examTag || `IIT JAM ${activeQuestion.year}`}
                </span>
                <span className="px-2.5 py-1 rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-300 font-light">
                  {activeQuestion.type} · {activeQuestion.marks || 1}M
                </span>
                {activeQuestion.subject && (
                  <span className="px-2.5 py-1 rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-400 font-light">
                    {activeQuestion.subject}
                  </span>
                )}
                {activeQuestion.subSubtopic && (
                  <span className="px-2.5 py-1 rounded-full border border-zinc-800/70 bg-zinc-900/50 text-zinc-500 font-light hidden sm:inline">
                    {activeQuestion.subSubtopic}
                  </span>
                )}
              </div>

              {onToggleBookmark && (
                <button
                  type="button"
                  onClick={() => onToggleBookmark(activeQuestion)}
                  className={`px-3 py-1 rounded-full border text-xs font-light transition cursor-pointer flex items-center gap-1.5 ${
                    isSaved
                      ? "border-white/30 bg-white/10 text-white"
                      : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:text-white hover:border-zinc-700"
                  }`}
                >
                  <span>{isSaved ? "Saved ★" : "Save ☆"}</span>
                </button>
              )}
            </div>

            {/* Question Card */}
            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-950/90 p-5 sm:p-8 shadow-xl space-y-6">
              <div className="text-[15px] sm:text-base leading-relaxed text-zinc-100 font-light question-copy">
                <MathText text={activeQuestion.question} />
              </div>

              {activeQuestion.image && (
                <div className="flex justify-center">
                  <div className="bg-white rounded-2xl p-3 sm:p-4 max-w-full shadow-md">
                    <img
                      src={activeQuestion.image}
                      alt={`Question ${activeQuestion.id} figure`}
                      className="max-h-72 w-auto object-contain mx-auto"
                    />
                  </div>
                </div>
              )}

              {/* MCQ / MSQ Options */}
              {(activeQuestion.type === "MCQ" || activeQuestion.type === "MSQ") && (
                <div className="space-y-2.5 pt-1">
                  {activeQuestion.type === "MSQ" && (
                    <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 mb-1">
                      Select one or more options
                    </p>
                  )}
                  {(activeQuestion.options || []).map((opt, idx) => {
                    const correctIdxs = getCorrectIndices(activeQuestion);
                    const isOptionCorrect = correctIdxs.includes(idx);
                    const isSelected =
                      activeQuestion.type === "MCQ"
                        ? draftMcq === idx
                        : draftMsq.includes(idx);

                    let optionStyle =
                      "border-zinc-800 bg-zinc-900/50 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-900";
                    if (isEvaluated) {
                      if (isOptionCorrect) {
                        optionStyle =
                          "border-emerald-500/60 bg-emerald-500/10 text-emerald-100";
                      } else if (isSelected && !isOptionCorrect) {
                        optionStyle =
                          "border-rose-500/60 bg-rose-500/10 text-rose-100";
                      } else {
                        optionStyle =
                          "border-zinc-800/60 bg-zinc-900/30 text-zinc-500";
                      }
                    } else if (isSelected) {
                      optionStyle =
                        "border-white bg-white/[0.09] text-white";
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isEvaluated}
                        onClick={() =>
                          activeQuestion.type === "MCQ"
                            ? setDraftMcq(idx)
                            : toggleMsqOption(idx)
                        }
                        className={`w-full text-left rounded-2xl border p-3.5 sm:p-4 transition flex items-start gap-3.5 ${
                          isEvaluated ? "cursor-default" : "cursor-pointer"
                        } ${optionStyle}`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center text-xs font-mono shrink-0 mt-0.5 ${
                            isSelected && !isEvaluated
                              ? "border-white bg-white text-black font-semibold"
                              : isEvaluated && isOptionCorrect
                              ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                              : isEvaluated && isSelected && !isOptionCorrect
                              ? "border-rose-400 bg-rose-500/20 text-rose-200"
                              : "border-zinc-700 text-zinc-400"
                          }`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <div className="flex-1 min-w-0 option-copy text-sm sm:text-[15px] font-light">
                          {activeQuestion.optionImages?.[idx] ? (
                            <div className="bg-white rounded-xl p-2 inline-block">
                              <img
                                src={activeQuestion.optionImages[idx]}
                                alt={`Option ${OPTION_LETTERS[idx]}`}
                                className="max-h-36 w-auto object-contain"
                              />
                            </div>
                          ) : (
                            <MathText text={opt} />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* NAT Numerical Input */}
              {activeQuestion.type === "NAT" && (
                <div className="space-y-3 pt-1">
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                    Numerical Answer
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    disabled={isEvaluated}
                    value={draftNat}
                    onChange={(e) => setDraftNat(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && canCheck) handleCheckAnswer();
                    }}
                    placeholder="Type numerical answer (e.g. 2.5 or -1.4)"
                    className="w-full sm:w-80 rounded-2xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-base text-white placeholder-zinc-600 outline-none focus:border-white transition disabled:opacity-70"
                  />
                </div>
              )}

              {/* Action Row */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {!isEvaluated ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={!canCheck}
                      onClick={handleCheckAnswer}
                      className="px-6 py-2.5 rounded-2xl bg-white text-black text-xs font-medium uppercase tracking-wide hover:bg-zinc-200 transition disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Check Answer
                    </button>
                    <button
                      type="button"
                      onClick={handleRevealSolution}
                      className="px-4 py-2.5 rounded-2xl border border-zinc-800 text-xs font-light text-zinc-400 hover:text-white hover:border-zinc-600 transition cursor-pointer"
                    >
                      Reveal Solution
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-medium ${
                        currentRecord.status === "correct"
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : currentRecord.status === "wrong"
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                          : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {currentRecord.status === "correct"
                        ? "Correct!"
                        : currentRecord.status === "wrong"
                        ? `Incorrect · Answer: ${formatCorrectAnswerLabel(activeQuestion)}`
                        : `Answer: ${formatCorrectAnswerLabel(activeQuestion)}`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Inline Detailed Solution */}
            {isEvaluated && activeQuestion.detailedSolution && (
              <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-5 sm:p-7 space-y-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                  Step-by-Step Solution
                </div>
                <div className="text-sm sm:text-[15px] leading-relaxed text-zinc-200 font-light">
                  <MathText text={activeQuestion.detailedSolution} />
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Sticky Navigation */}
      <footer className="border-t border-white/10 bg-zinc-950/90 backdrop-blur-xl px-4 sm:px-6 py-3 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => navigateTo(currentIndex - 1)}
            className="px-4 py-2 rounded-2xl border border-zinc-800 text-xs font-light text-zinc-300 hover:border-zinc-600 hover:text-white transition disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
          >
            ← Previous
          </button>

          <div className="text-[11px] text-zinc-500 font-mono hidden sm:block">
            {stats.correct} right · {stats.wrong} wrong
          </div>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => navigateTo(currentIndex + 1)}
              className="px-5 py-2 rounded-2xl bg-white text-black text-xs font-medium tracking-wide uppercase hover:bg-zinc-200 transition cursor-pointer"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPhase("summary")}
              className="px-5 py-2 rounded-2xl bg-white text-black text-xs font-medium tracking-wide uppercase hover:bg-zinc-200 transition cursor-pointer"
            >
              View Summary →
            </button>
          )}
        </div>
      </footer>

      {/* Floating Calculator & Formula Drawer */}
      {isCalcOpen && <JamCalculator onClose={() => setIsCalcOpen(false)} />}
      <ConstantsFormulaDrawer
        isOpen={isConstantsOpen}
        onClose={() => setIsConstantsOpen(false)}
      />
    </div>
  );
}
