"use client";

import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import MathText from "../MathText";
import InlineLofiPlayer from "../InlineLofiPlayer";
import JamCalculator from "../JamCalculator";
import ConstantsFormulaDrawer from "../ConstantsFormulaDrawer";
import SoundToggleButton from "../SoundToggleButton";
import { playAnswerSound } from "../../lib/soundEffects";
import { syllabus } from "../../data/syllabus";

function derivePracticeTitle(config, totalQs) {
  if (config?.title) return config.title;
  if (config?.syllabusMode === "specific") {
    if (Array.isArray(config.selectedChapters) && config.selectedChapters.length > 0) {
      const names = syllabus
        .filter((s) => config.selectedChapters.includes(s.id))
        .map((s) => s.name);
      if (names.length === 1) return `Practice · ${names[0]}`;
      if (names.length === 2) return `Practice · ${names[0]} & ${names[1]}`;
      if (names.length > 2) return `Practice · ${names[0]} +${names.length - 1} Subjects`;
    }
    if (Array.isArray(config.selectedSubtopics) && config.selectedSubtopics.length > 0) {
      const first = config.selectedSubtopics[0];
      return config.selectedSubtopics.length === 1
        ? `Practice · ${first}`
        : `Practice · ${first} +${config.selectedSubtopics.length - 1}`;
    }
  }
  return `Practice · Mixed Syllabus (${totalQs} Qs)`;
}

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
  config = null,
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
  const [savedHistoryId, setSavedHistoryId] = useState(null);
  const hasSavedHistoryRef = useRef(false);

  // Per-question evaluated record: { selected, status: 'correct' | 'wrong' | 'revealed' }
  const [answers, setAnswers] = useState({});
  const [draftMcq, setDraftMcq] = useState(null);
  const [draftMsq, setDraftMsq] = useState([]);
  const [draftNat, setDraftNat] = useState("");

  // Tools
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isConstantsOpen, setIsConstantsOpen] = useState(false);

  const loadTimeRef = useRef(Date.now());

  const activeQuestion = questions[currentIndex];
  const currentRecord = answers[currentIndex] || null;
  const isEvaluated = Boolean(currentRecord);
  const isNAT = activeQuestion?.type === "NAT";
  const isMSQ = activeQuestion?.type === "MSQ";

  // Preload next question's images so remote Supabase diagrams appear instantly
  useEffect(() => {
    const nextQ = questions[currentIndex + 1];
    if (!nextQ) return;
    const urls = [
      nextQ.imageUrl,
      nextQ.questionImage,
      nextQ.image,
      ...(Array.isArray(nextQ.optionImages) ? nextQ.optionImages : []),
    ].filter(Boolean);
    urls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [currentIndex, questions]);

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
    setIsPaletteOpen(false);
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
      selectedStr = [...draftMsq].map((i) => i + 1).sort().join(",");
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
      },
    }));
  };

  const handleClear = () => {
    if (isEvaluated) return;
    setDraftMcq(null);
    setDraftMsq([]);
    setDraftNat("");
  };

  const toggleMsqOption = (idx) => {
    if (isEvaluated) return;
    setDraftMsq((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const handleNATAnswer = (e) => {
    if (isEvaluated) return;
    const val = e.target.value;
    if (val === "" || /^-?\d*\.?\d*$/.test(val)) {
      setDraftNat(val);
    }
  };

  const handleNATKeypad = (key) => {
    if (isEvaluated) return;
    setDraftNat((prev) => {
      const s = prev === null || prev === undefined ? "" : String(prev);
      if (key === "CLEAR") return "";
      if (key === "BKSP") return s.slice(0, -1);
      if (key === "SIGN") {
        if (!s) return "-";
        return s.startsWith("-") ? s.slice(1) : `-${s}`;
      }
      if (key === ".") {
        if (s.includes(".")) return s;
        if (s === "" || s === "-") return `${s}0.`;
        return `${s}.`;
      }
      return `${s}${key}`;
    });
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

  // Save completed Practice Mode session to My Tests history so user can revisit mistakes anytime
  const saveSessionToHistory = useCallback(async () => {
    if (!session?.user || hasSavedHistoryRef.current) return;
    if (Object.keys(answers).length === 0) return;
    hasSavedHistoryRef.current = true;

    const normalizedAnswers = {};
    let rawMarks = 0;
    let maxMarks = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unattemptedCount = 0;

    questions.forEach((q, idx) => {
      const fallbackMarks =
        q.type === "MSQ"
          ? 2
          : (q.id >= 1 && q.id <= 10) || (q.id >= 41 && q.id <= 50)
          ? 1
          : 2;
      const qMarks = Number(q.marks) || fallbackMarks;
      maxMarks += qMarks;

      const rec = answers[idx];
      if (rec && (rec.status === "correct" || rec.status === "wrong")) {
        normalizedAnswers[idx] = { status: "answered", value: rec.selected };
        if (rec.status === "correct") {
          correctCount++;
          rawMarks += qMarks;
        } else {
          wrongCount++;
          if (q.type === "MCQ") rawMarks -= qMarks / 3;
        }
      } else {
        normalizedAnswers[idx] = { status: "visited", value: null };
        unattemptedCount++;
      }
    });

    const attemptedCount = correctCount + wrongCount;
    const accuracyPct =
      attemptedCount > 0 ? Number(((correctCount / attemptedCount) * 100).toFixed(1)) : 0;

    try {
      const res = await fetch("/api/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: derivePracticeTitle(config, questions.length),
          mode: "PRACTICE",
          config: config || null,
          questionKeys: questions.map((q) => `${q.year}-${q.id}`),
          answers: normalizedAnswers,
          totalQs: questions.length,
          correct: correctCount,
          wrong: wrongCount,
          unattempted: unattemptedCount,
          rawMarks: Number(rawMarks.toFixed(2)),
          maxMarks,
          accuracy: accuracyPct,
          durationMins: 0,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedHistoryId(data?.test?.id || "saved");
      }
    } catch (err) {
      console.error("Failed to save practice session to history:", err);
      hasSavedHistoryRef.current = false;
    }
  }, [session, answers, questions, config]);

  // Auto-save whenever user enters summary screen
  useEffect(() => {
    if (phase === "summary") {
      saveSessionToHistory();
    }
  }, [phase, saveSessionToHistory]);

  const handleExit = async () => {
    if (Object.keys(answers).length > 0 && !hasSavedHistoryRef.current) {
      await saveSessionToHistory();
    }
    onClose?.();
  };

  const canCheck =
    !isEvaluated &&
    ((activeQuestion?.type === "MCQ" && draftMcq !== null) ||
      (activeQuestion?.type === "MSQ" && draftMsq.length > 0) ||
      (activeQuestion?.type === "NAT" && String(draftNat).trim() !== ""));

  const qKey = activeQuestion ? `${activeQuestion.year}-${activeQuestion.id}` : "";
  const isSaved =
    activeQuestion &&
    (vaultItems?.has(qKey) || vaultItems?.has(String(activeQuestion.id)));

  // OPEN MINIMALIST SUMMARY SCREEN (Matches TestOverview aesthetic over live bg image)
  if (phase === "summary") {
    const reviewItems = questions
      .map((q, idx) => ({ q, idx, rec: answers[idx] || null }))
      .filter((item) =>
        !reviewWrongOnly ? true : item.rec?.status === "wrong" || item.rec?.status === "revealed"
      );

    return (
      <div
        className="fixed inset-0 z-[100] bg-cover bg-center bg-no-repeat flex flex-col items-center justify-start sm:justify-center p-4 sm:p-8 text-white font-sans overflow-y-auto"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.66)), url('/bgpicdarker.png')",
        }}
      >
        <div className="w-full max-w-3xl flex flex-col my-6 sm:my-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-8 border-b border-white/10">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-400 mb-1.5">
                Untimed Randomized Practice
              </p>
              <h1 className="text-2xl sm:text-3xl font-light tracking-wide text-white">
                Session Summary
              </h1>
              {savedHistoryId && (
                <Link
                  href="/tests"
                  className="inline-block mt-1.5 text-[11px] font-light tracking-wide text-emerald-400 hover:text-emerald-300 transition"
                >
                  Saved to My Tests history ✓ — view anytime →
                </Link>
              )}
            </div>
            <div className="flex items-center gap-5 text-xs font-light uppercase tracking-widest">
              <button
                type="button"
                onClick={onChangeFilters}
                className="text-zinc-400 hover:text-white transition cursor-pointer"
              >
                Filters
              </button>
              <button
                type="button"
                onClick={onShuffleNewSet}
                className="text-white border-b border-white/60 pb-0.5 hover:text-zinc-300 transition cursor-pointer"
              >
                Shuffle New Set →
              </button>
            </div>
          </div>

          {/* Minimalist Hairline Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-8 mb-8 border-b border-white/10">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Attempted</div>
              <div className="text-2xl sm:text-3xl font-light text-white tabular-nums">
                {stats.attempted}
                <span className="text-sm text-zinc-500"> / {questions.length}</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Correct</div>
              <div className="text-2xl sm:text-3xl font-light text-emerald-400 tabular-nums">
                {stats.correct}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Wrong</div>
              <div className="text-2xl sm:text-3xl font-light text-rose-400 tabular-nums">
                {stats.wrong}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Accuracy</div>
              <div className="text-2xl sm:text-3xl font-light text-white tabular-nums">
                {stats.accuracy}%
              </div>
            </div>
          </div>

          {/* Question List */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
              Questions
            </span>
            <button
              type="button"
              onClick={() => setReviewWrongOnly((prev) => !prev)}
              className={`text-xs font-light tracking-wider uppercase transition cursor-pointer ${
                reviewWrongOnly ? "text-white border-b border-white pb-0.5" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {reviewWrongOnly ? "Missed / Revealed Only" : "Show Missed Only"}
            </button>
          </div>

          <div className="divide-y divide-white/[0.07] max-h-[42vh] overflow-y-auto pr-1">
            {reviewItems.length === 0 ? (
              <div className="py-8 text-center text-sm font-light text-zinc-400">
                No missed questions in this view.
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
                const statusColor =
                  rec?.status === "correct"
                    ? "text-emerald-400"
                    : rec?.status === "wrong"
                    ? "text-rose-400"
                    : rec?.status === "revealed"
                    ? "text-amber-400"
                    : "text-zinc-500";
                return (
                  <button
                    key={`${q.year}-${q.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      setPhase("active");
                      navigateTo(idx);
                    }}
                    className="w-full text-left py-3.5 hover:bg-white/[0.03] px-2 -mx-2 rounded-xl transition flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider text-zinc-400 mb-0.5">
                        <span className="font-mono text-zinc-500">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-zinc-200">{q.examTag || `JAM ${q.year}`}</span>
                        <span>·</span>
                        <span className="truncate">{q.subject}</span>
                        <span>·</span>
                        <span>{q.type}</span>
                      </div>
                      <div className="text-xs font-light text-zinc-400 truncate">
                        {q.question.replace(/\s+/g, " ").slice(0, 110)}
                      </div>
                    </div>
                    <span className={`text-xs font-light uppercase tracking-wider shrink-0 ${statusColor}`}>
                      {statusLabel}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPhase("active")}
              className="text-xs sm:text-sm font-light tracking-widest uppercase text-zinc-400 hover:text-white transition cursor-pointer"
            >
              ← Return to Session
            </button>
            <button
              type="button"
              onClick={handleExit}
              className="text-xs sm:text-sm font-light tracking-widest uppercase text-white border-b border-transparent hover:border-white pb-0.5 transition cursor-pointer"
            >
              Exit Practice
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE PRACTICE SCREEN — 1-to-1 Twin of TestInterface Minimalist Glass UI over live bg image
  return (
    <div
      className="fixed inset-0 z-[100] bg-cover bg-center bg-no-repeat flex flex-col h-[100dvh] text-white overflow-hidden font-sans"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0, 0, 0, 0.54), rgba(0, 0, 0, 0.64)), url('/bgpicdarker.png')",
      }}
    >
      {/* Top Bar */}
      <div className="h-14 sm:h-16 border-b border-zinc-800 bg-transparent flex items-center justify-between px-3 sm:px-6 md:px-10 shrink-0 gap-2">
        <div className="hidden sm:flex gap-4 md:gap-6 items-center min-w-0">
          <div className="hidden sm:block font-light text-sm sm:text-xl tracking-wide text-white truncate">
            Practice Mode
          </div>

          {/* Live Correct / Wrong / Remaining counts */}
          <div className="hidden xl:flex gap-4 text-xs font-medium text-zinc-400">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></div> {stats.correct}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-rose-500"></div> {stats.wrong}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-zinc-700"></div>{" "}
              {questions.length - stats.attempted - stats.revealed}
            </div>
          </div>
        </div>

        <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-1.5 sm:gap-3.5 shrink-0">
          <div className="hidden lg:block">
            <InlineLofiPlayer />
          </div>
          <SoundToggleButton />
          <button
            type="button"
            onClick={() => setIsCalcOpen((prev) => !prev)}
            title="IIT JAM Scientific Virtual Calculator"
            className={`h-10 min-w-10 sm:h-auto sm:min-w-0 justify-center px-2.5 sm:py-1.5 rounded-xl border text-[11px] font-medium transition cursor-pointer flex items-center gap-1.5 ${
              isCalcOpen
                ? "bg-white text-black border-white"
                : "bg-white/[0.05] border-white/10 text-zinc-200 hover:bg-white/10"
            }`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <line x1="8" y1="6" x2="16" y2="6" />
              <line x1="8" y1="11" x2="8" y2="11.01" />
              <line x1="12" y1="11" x2="12" y2="11.01" />
              <line x1="16" y1="11" x2="16" y2="11.01" />
              <line x1="8" y1="15" x2="8" y2="15.01" />
              <line x1="12" y1="15" x2="12" y2="15.01" />
              <line x1="16" y1="15" x2="16" y2="15.01" />
            </svg>
            <span className="hidden sm:inline">Calc</span>
          </button>
          <button
            type="button"
            onClick={() => setIsConstantsOpen(true)}
            title="Useful Constants & Formula Sheet"
            className="h-10 min-w-10 sm:h-auto sm:min-w-0 justify-center px-2.5 sm:py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-zinc-200 transition cursor-pointer flex items-center gap-1.5"
          >
            <span className="font-serif italic text-xs">ħ</span>
            <span className="hidden sm:inline">Constants</span>
          </button>
          {onToggleBookmark && activeQuestion && (
            <button
              type="button"
              onClick={() => onToggleBookmark(activeQuestion)}
              title={isSaved ? "Saved in Vault" : "Save Question"}
              className={`h-10 min-w-10 sm:h-auto sm:min-w-0 justify-center px-2.5 sm:py-1.5 rounded-xl border text-[11px] font-medium transition cursor-pointer ${
                isSaved
                  ? "bg-white/15 border-white/30 text-white"
                  : "bg-white/[0.05] border-white/10 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {isSaved ? "★" : "☆"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsPaletteOpen((prev) => !prev)}
            className="md:hidden h-10 min-w-10 sm:h-auto sm:min-w-0 justify-center px-2.5 sm:py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-zinc-200"
          >
            {currentIndex + 1}/{questions.length}
          </button>
          <button
            type="button"
            onClick={() => setPhase("summary")}
            className="text-xs sm:text-sm font-medium sm:font-light tracking-wider sm:tracking-widest text-zinc-300 sm:text-zinc-400 uppercase hover:text-white transition border border-zinc-700 sm:border-0 sm:border-b sm:border-transparent sm:hover:border-white h-10 sm:h-auto px-3 sm:px-0 sm:pb-1 rounded-xl sm:rounded-none cursor-pointer"
          >
            Finish
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden relative">
        {/* Open Borderless Main Question Area */}
        <div className="flex-1 flex flex-col overflow-y-auto relative px-4 sm:px-6 md:px-24">
          {activeQuestion && (
            <div className="py-5 sm:py-8 md:py-16 flex-1 max-w-5xl mx-auto w-full">
              {/* Metadata Header */}
              <div className="flex items-center gap-3 sm:gap-5 mb-6 sm:mb-10 flex-wrap">
                <span className="text-lg sm:text-xl font-light text-zinc-500">
                  {String(currentIndex + 1).padStart(2, "0")}
                </span>
                <span className="text-xs sm:text-sm font-medium tracking-widest text-zinc-300 uppercase">
                  {activeQuestion.examTag || `IIT JAM ${activeQuestion.year}`}
                </span>
                <span className="text-xs sm:text-sm font-medium tracking-widest text-zinc-400 uppercase">
                  {activeQuestion.type === "MCQ"
                    ? "Section-A · MCQ"
                    : activeQuestion.type === "MSQ"
                    ? "Section-B · MSQ"
                    : "Section-C · NAT"}
                </span>
                <span className="text-xs sm:text-sm font-medium tracking-widest text-zinc-500 uppercase">
                  {activeQuestion.subject}
                </span>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-zinc-300">
                  Untimed · {activeQuestion.marks || 1}M
                </span>
              </div>

              {/* Question Stem */}
              <div className="text-[16px] sm:text-[18px] md:text-[20px] leading-[1.7] sm:leading-[1.8] text-zinc-100 font-normal mb-6 sm:mb-8 overflow-x-auto">
                <MathText>{activeQuestion.question}</MathText>
              </div>

              {(activeQuestion.imageUrl || activeQuestion.questionImage || activeQuestion.image) && (
                <div className="mb-8 sm:mb-12">
                  <img
                    key={`${activeQuestion.year}-${activeQuestion.id}-qimg`}
                    src={activeQuestion.imageUrl || activeQuestion.questionImage || activeQuestion.image}
                    alt="Question diagram"
                    loading="eager"
                    decoding="async"
                    className="max-h-[340px] sm:max-h-[420px] max-w-full w-auto h-auto rounded-xl border border-zinc-800 object-contain"
                  />
                </div>
              )}

              {/* Options / NAT Keypad */}
              <div className="mb-10">
                {isNAT ? (
                  <div className="max-w-xs space-y-4">
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={isEvaluated}
                      value={draftNat}
                      onChange={handleNATAnswer}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && canCheck) handleCheckAnswer();
                      }}
                      placeholder="Enter signed real number"
                      className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-4 py-3 text-white text-2xl font-mono font-light outline-none focus:border-white/50 transition placeholder-zinc-600 disabled:opacity-70"
                    />
                    {!isEvaluated && (
                      <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 select-none">
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-zinc-500 px-1">
                          <span>Virtual Numeric Keypad</span>
                          <span>Signed Real</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {["7", "8", "9", "4", "5", "6", "1", "2", "3", "SIGN", "0", "."].map(
                            (key) => (
                              <button
                                key={key}
                                type="button"
                                onClick={() => handleNATKeypad(key)}
                                className="h-11 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] active:scale-95 border border-white/10 text-base font-mono text-white transition cursor-pointer"
                              >
                                {key === "SIGN" ? "±" : key}
                              </button>
                            )
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleNATKeypad("BKSP")}
                            className="h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs uppercase tracking-wider text-zinc-300 transition cursor-pointer"
                          >
                            ⌫ Backspace
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNATKeypad("CLEAR")}
                            className="h-10 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs uppercase tracking-wider text-rose-300 transition cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                    {(activeQuestion.options || []).map((option, index) => {
                      const correctIdxs = getCorrectIndices(activeQuestion);
                      const isOptionCorrect = correctIdxs.includes(index);
                      const isSelected = isMSQ
                        ? draftMsq.includes(index)
                        : draftMcq === index;

                      let cardStyle =
                        "border-zinc-800 bg-zinc-900/50 hover:border-zinc-500";
                      let badgeStyle = "text-white bg-zinc-800";

                      if (isEvaluated) {
                        if (isOptionCorrect) {
                          cardStyle = "border-emerald-500/70 bg-emerald-500/10";
                          badgeStyle = "text-black bg-emerald-400";
                        } else if (isSelected && !isOptionCorrect) {
                          cardStyle = "border-rose-500/70 bg-rose-500/10";
                          badgeStyle = "text-white bg-rose-500";
                        } else {
                          cardStyle = "border-zinc-800/60 bg-zinc-900/30 opacity-60";
                        }
                      } else if (isSelected) {
                        cardStyle = "border-white bg-zinc-800/80";
                        badgeStyle = "text-black bg-white";
                      }

                      return (
                        <button
                          key={index}
                          type="button"
                          disabled={isEvaluated}
                          onClick={() =>
                            isMSQ ? toggleMsqOption(index) : setDraftMcq(index)
                          }
                          className={`flex gap-3 sm:gap-4 items-start rounded-2xl border p-3.5 sm:p-4 text-left transition-all ${
                            isEvaluated ? "cursor-default" : "cursor-pointer"
                          } ${cardStyle}`}
                        >
                          <div
                            className={`w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-sm sm:text-[15px] font-bold transition-colors ${badgeStyle}`}
                          >
                            {OPTION_LETTERS[index]}
                          </div>
                          <div className="flex-1 min-w-0 overflow-x-auto">
                            {activeQuestion.optionImages?.[index] && (
                              <img
                                key={`${activeQuestion.year}-${activeQuestion.id}-opt-${index}`}
                                src={activeQuestion.optionImages[index]}
                                alt={`Option ${index + 1}`}
                                loading="eager"
                                decoding="async"
                                className="rounded-xl border border-zinc-700 mb-3 h-auto max-h-48 max-w-full w-auto object-contain"
                              />
                            )}
                            {option && (
                              <MathText
                                className={`text-[14px] sm:text-[16px] leading-relaxed break-words font-normal transition-colors ${
                                  isSelected || (isEvaluated && isOptionCorrect)
                                    ? "text-white"
                                    : "text-zinc-300"
                                }`}
                              >
                                {option}
                              </MathText>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Inline Result Verdict + Detailed Solution */}
              {isEvaluated && (
                <div className="mb-24 sm:mb-28 pt-6 border-t border-white/10 space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span
                      className={`text-xs sm:text-sm font-medium uppercase tracking-widest ${
                        currentRecord.status === "correct"
                          ? "text-emerald-400"
                          : currentRecord.status === "wrong"
                          ? "text-rose-400"
                          : "text-amber-300"
                      }`}
                    >
                      {currentRecord.status === "correct"
                        ? "Correct"
                        : currentRecord.status === "wrong"
                        ? `Incorrect · Correct Answer: ${formatCorrectAnswerLabel(activeQuestion)}`
                        : `Answer: ${formatCorrectAnswerLabel(activeQuestion)}`}
                    </span>
                  </div>

                  {activeQuestion.detailedSolution && (
                    <div className="text-[14px] sm:text-[16px] leading-relaxed text-zinc-200 font-light">
                      <MathText>{activeQuestion.detailedSolution}</MathText>
                    </div>
                  )}
                </div>
              )}

              {!isEvaluated && <div className="h-20 sm:h-28" />}
            </div>
          )}

          {/* Minimalist Sticky Bottom Action Bar (Exact twin of TestInterface) */}
          <div className="sticky bottom-0 left-0 right-0 pt-3 sm:py-6 md:py-8 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-black/90 backdrop-blur-3xl border-t border-zinc-800/60 flex items-center justify-between gap-2 sm:gap-8 mt-auto z-10 -mx-4 sm:-mx-6 md:-mx-24 px-4 sm:px-6 md:px-24">
            <div className="flex items-center gap-2 sm:gap-8">
              <button
                type="button"
                aria-label="Previous question"
                disabled={currentIndex === 0}
                onClick={() => navigateTo(currentIndex - 1)}
                className="h-12 sm:h-auto px-3.5 sm:px-0 rounded-xl sm:rounded-none border border-zinc-700 sm:border-0 bg-white/[0.05] sm:bg-transparent text-xs sm:text-base md:text-lg font-medium sm:font-light tracking-wider sm:tracking-widest text-zinc-200 sm:text-zinc-500 uppercase hover:text-white transition disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sm:hidden"><polyline points="15 6 9 12 15 18" /></svg>
                <span className="hidden sm:inline">Prev</span>
              </button>
              {!isEvaluated && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="h-12 sm:h-auto px-3.5 sm:px-0 rounded-xl sm:rounded-none border border-zinc-700 sm:border-0 bg-white/[0.05] sm:bg-transparent text-xs sm:text-base md:text-lg font-medium sm:font-light tracking-wider sm:tracking-widest text-zinc-200 sm:text-zinc-500 uppercase hover:text-white transition cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex flex-1 sm:flex-none gap-2 sm:gap-8 md:gap-12 items-center">
              {!isEvaluated ? (
                <>
                  <button
                    type="button"
                    onClick={handleRevealSolution}
                    className="h-12 sm:h-auto px-3.5 sm:px-0 rounded-xl sm:rounded-none border border-zinc-700 sm:border-0 bg-white/[0.05] sm:bg-transparent text-xs sm:text-base md:text-lg font-medium sm:font-light tracking-wider sm:tracking-widest text-zinc-200 sm:text-zinc-500 uppercase hover:text-white transition whitespace-nowrap cursor-pointer"
                  >
                    Reveal
                  </button>
                  <button
                    type="button"
                    disabled={!canCheck}
                    onClick={handleCheckAnswer}
                    className="h-12 sm:h-auto flex-1 sm:flex-none justify-center rounded-xl sm:rounded-none bg-white sm:bg-transparent text-black sm:text-white text-[13px] sm:text-xl md:text-2xl font-semibold sm:font-light tracking-wide sm:tracking-widest uppercase sm:hover:text-zinc-300 transition disabled:opacity-25 disabled:cursor-not-allowed flex items-center gap-2 sm:gap-4 group whitespace-nowrap cursor-pointer"
                  >
                    Check<span className="hidden sm:inline"> Answer</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-5 h-5 sm:w-7 sm:h-7 group-hover:translate-x-1 transition-transform"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                      />
                    </svg>
                  </button>
                </>
              ) : currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => navigateTo(currentIndex + 1)}
                  className="h-12 sm:h-auto flex-1 sm:flex-none justify-center rounded-xl sm:rounded-none bg-white sm:bg-transparent text-black sm:text-white text-[13px] sm:text-xl md:text-2xl font-semibold sm:font-light tracking-wide sm:tracking-widest uppercase sm:hover:text-zinc-300 transition flex items-center gap-2 sm:gap-4 group whitespace-nowrap cursor-pointer"
                >
                  Next Question
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5 sm:w-7 sm:h-7 group-hover:translate-x-1 transition-transform"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                    />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPhase("summary")}
                  className="h-12 sm:h-auto flex-1 sm:flex-none justify-center rounded-xl sm:rounded-none bg-white sm:bg-transparent text-black sm:text-white text-[13px] sm:text-xl md:text-2xl font-semibold sm:font-light tracking-wide sm:tracking-widest uppercase sm:hover:text-zinc-300 transition flex items-center gap-2 sm:gap-4 group whitespace-nowrap cursor-pointer"
                >
                  View Summary
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5 sm:w-7 sm:h-7 group-hover:translate-x-1 transition-transform"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Side Panel / Mobile Drawer Palette (Exact twin of TestInterface) */}
        {isPaletteOpen && (
          <div
            onClick={() => setIsPaletteOpen(false)}
            className="md:hidden fixed inset-0 bg-black/60 z-20"
          />
        )}
        <div
          className={`${
            isPaletteOpen
              ? "fixed inset-x-0 bottom-0 h-[60dvh] z-30 rounded-t-3xl border-t"
              : "hidden"
          } md:static md:flex md:w-80 md:h-auto md:rounded-none md:border-t-0 md:border-l bg-zinc-950 md:bg-black/40 backdrop-blur-xl flex-col shrink-0 border-zinc-800`}
        >
          <div className="p-4 sm:p-6 md:p-8 flex items-center justify-between font-light tracking-widest text-sm uppercase text-zinc-400 border-b border-zinc-800">
            <span>
              Palette ({stats.attempted}/{questions.length})
            </span>
            <button
              type="button"
              onClick={() => setIsPaletteOpen(false)}
              className="md:hidden text-xs text-zinc-400 hover:text-white px-2 py-1"
            >
              Close
            </button>
          </div>
          <div className="p-4 overflow-y-auto flex-1">
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-4 gap-2">
              {questions.map((_, index) => {
                const rec = answers[index];
                let textColor = "text-zinc-600 hover:text-zinc-400";
                if (rec?.status === "correct") textColor = "text-emerald-400";
                else if (rec?.status === "wrong") textColor = "text-rose-400";
                else if (rec?.status === "revealed") textColor = "text-amber-400";

                const isActive = currentIndex === index;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => navigateTo(index)}
                    className={`h-11 sm:h-12 flex items-center justify-center font-light text-lg sm:text-xl transition-all cursor-pointer ${textColor} ${
                      isActive ? "scale-110 text-white border-b border-current pb-1" : ""
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <JamCalculator isOpen={isCalcOpen} onClose={() => setIsCalcOpen(false)} />
      <ConstantsFormulaDrawer
        isOpen={isConstantsOpen}
        onClose={() => setIsConstantsOpen(false)}
        initialSubjectId={activeQuestion?.subjectId}
      />
    </div>
  );
}
