"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signIn } from "next-auth/react";
import { useTransitionContext } from "../../components/TransitionProvider";
import UserMenu from "../../components/UserMenu";
import InlineLofiPlayer from "../../components/InlineLofiPlayer";
import SoundToggleButton from "../../components/SoundToggleButton";
import MathText from "../../components/MathText";
import JamCalculator from "../../components/JamCalculator";
import ConstantsFormulaDrawer from "../../components/ConstantsFormulaDrawer";
import { usePro, ProLockBadge } from "../../components/ProProvider";
import { playAnswerSound } from "../../lib/soundEffects";
import { syllabus } from "../../data/syllabus";

const SPRINT_MODES = [
  {
    id: "blitz",
    label: "5-Min Blitz",
    questions: 10,
    seconds: 5 * 60,
    desc: "Fast reflex drill · 30s avg per question",
  },
  {
    id: "rush",
    label: "10-Min Rush",
    questions: 15,
    seconds: 10 * 60,
    desc: "Balanced exam pace · 40s avg per question",
  },
  {
    id: "endurance",
    label: "15-Min Endurance",
    questions: 20,
    seconds: 15 * 60,
    desc: "Deep stamina run · 45s avg per question",
  },
];

function formatClock(sec) {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function SprintMode() {
  const { data: session, status } = useSession();
  const { isPro, openUpgradeModal } = usePro();
  const { navigateWithTransition } = useTransitionContext();

  // Setup state
  const [selectedMode, setSelectedMode] = useState(SPRINT_MODES[0]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("all");
  const [includeAdvanced, setIncludeAdvanced] = useState(false);

  // Active sprint state
  const [phase, setPhase] = useState("setup"); // setup | active | summary
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SPRINT_MODES[0].seconds);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showSolution, setShowSolution] = useState(false);

  // Scoring & telemetry
  const [records, setRecords] = useState([]); // { question, selectedIndex, isCorrect, timeTaken }
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedToAccount, setSavedToAccount] = useState(false);
  const [expandedReview, setExpandedReview] = useState(new Set());

  // Tools
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isConstantsOpen, setIsConstantsOpen] = useState(false);

  const questionStartRef = useRef(Date.now());
  const submittedRef = useRef(false);

  const finishSprint = useCallback(
    async (finalRecords) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setPhase("summary");

      if (!session?.user || finalRecords.length === 0) return;

      setIsSubmitting(true);
      try {
        const payload = finalRecords.map((r) => ({
          questionId: `${r.question.year}-${r.question.id}`,
          subject: r.question.subject || "Physics",
          selectedAnswer: String(r.selectedIndex + 1),
          isCorrect: r.isCorrect,
          timeTaken: Math.max(1, r.timeTaken),
        }));

        const res = await fetch("/api/sprint/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setSavedToAccount(true);
        }
      } catch (err) {
        console.error("Failed to submit sprint:", err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [session]
  );

  // Countdown timer during active sprint
  useEffect(() => {
    if (phase !== "active") return;
    if (timeLeft <= 0) {
      finishSprint(records);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, timeLeft, records, finishSprint]);

  const startSprint = async () => {
    setIsLoading(true);
    setLoadError("");
    submittedRef.current = false;
    setSavedToAccount(false);

    try {
      const params = new URLSearchParams({
        count: String(selectedMode.questions),
        subjectId: selectedSubjectId,
        includeAdvanced: String(includeAdvanced && isPro),
      });
      const res = await fetch(`/api/sprint/generate?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        setLoadError("No matching questions found for this configuration. Try another subject.");
        return;
      }

      setQuestions(data.questions);
      setCurrentIndex(0);
      setRecords([]);
      setCombo(0);
      setBestCombo(0);
      setSelectedOption(null);
      setShowSolution(false);
      setExpandedReview(new Set());
      setTimeLeft(selectedMode.seconds);
      questionStartRef.current = Date.now();
      setPhase("active");
    } catch {
      setLoadError("Could not start sprint. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (optionIdx) => {
    if (selectedOption !== null || !currentQuestion) return;
    const isCorrect = optionIdx === currentQuestion.correctAnswer;
    const timeTaken = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));

    setSelectedOption(optionIdx);
    playAnswerSound(isCorrect);

    const nextCombo = isCorrect ? combo + 1 : 0;
    setCombo(nextCombo);
    if (nextCombo > bestCombo) setBestCombo(nextCombo);

    const newRecord = {
      question: currentQuestion,
      selectedIndex: optionIdx,
      isCorrect,
      timeTaken,
    };
    setRecords((prev) => [...prev, newRecord]);
  };

  const handleNext = useCallback(() => {
    if (selectedOption === null) return;
    if (currentIndex + 1 >= questions.length) {
      finishSprint(records);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowSolution(false);
      questionStartRef.current = Date.now();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [selectedOption, currentIndex, questions.length, finishSprint, records]);

  // Press Enter to advance quickly once answered
  useEffect(() => {
    if (phase !== "active" || selectedOption === null) return;
    const onKeyDown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, selectedOption, handleNext]);

  const correctCount = records.filter((r) => r.isCorrect).length;
  const wrongCount = records.length - correctCount;
  const accuracy = records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;
  const avgTime =
    records.length > 0
      ? Math.round(records.reduce((acc, r) => acc + r.timeTaken, 0) / records.length)
      : 0;

  const toggleReviewItem = (idx) => {
    setExpandedReview((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const backdrop = (
    <div
      className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.72)), url('/bgpicdarker.png')",
      }}
    />
  );

  const navbar = (
    <nav className="border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Link
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/");
            }}
            className="shrink-0"
            aria-label="Jamphy Home"
          >
            <Image
              src="/jamphy2sized.png"
              alt="Jamphy"
              width={148}
              height={40}
              className="h-auto w-24 sm:w-32 object-contain shrink-0"
              priority
            />
          </Link>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium tracking-wider uppercase text-zinc-300">
            Sprint Mode
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          <SoundToggleButton />
          <Link
            href="/questions"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/questions");
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-zinc-300 hover:text-white transition"
          >
            ← Practice Hub
          </Link>
          <InlineLofiPlayer />
          {session ? (
            <UserMenu session={session} />
          ) : (
            status === "unauthenticated" && (
              <button
                type="button"
                onClick={() => signIn("google")}
                className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition cursor-pointer"
              >
                Sign In
              </button>
            )
          )}
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen text-white relative z-0 flex flex-col font-sans">
      {backdrop}
      {navbar}

      {/* PHASE 1: SETUP — Open minimalist layout over bg image matching Create Test */}
      {phase === "setup" && (
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-14 flex items-center">
          <div className="w-full flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-8 border-b border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
                <h1 className="text-2xl sm:text-3xl font-light tracking-wide text-white">
                  Sprint Mode
                </h1>
                <p className="text-xs font-light uppercase tracking-wider text-zinc-400">
                  Rapid-fire timed MCQ drill
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateWithTransition("/questions")}
                className="self-start sm:self-auto text-xs font-light tracking-widest uppercase text-zinc-400 hover:text-white transition cursor-pointer"
              >
                ← Back
              </button>
            </div>

            {/* Duration / Intensity Presets */}
            <div className="mb-8">
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400 mb-3.5">
                Sprint Pace
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SPRINT_MODES.map((mode) => {
                  const active = selectedMode.id === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSelectedMode(mode)}
                      className={`rounded-2xl p-4 text-left border transition cursor-pointer ${
                        active
                          ? "bg-white text-black border-white"
                          : "bg-white/[0.03] border-white/10 text-white hover:bg-white/[0.07] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-sm tracking-wide ${active ? "font-medium" : "font-light"}`}>{mode.label}</span>
                        <span
                          className={`text-[11px] font-mono px-2 py-0.5 rounded-full tabular-nums ${
                            active
                              ? "bg-black/10 text-black"
                              : "bg-white/10 text-zinc-300"
                          }`}
                        >
                          {mode.questions} Qs
                        </span>
                      </div>
                      <p
                        className={`text-xs font-light leading-relaxed ${
                          active ? "text-zinc-700" : "text-zinc-400"
                        }`}
                      >
                        {mode.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subject Filter */}
            <div className="mb-8">
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400 mb-3.5">
                Subject Focus
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedSubjectId("all")}
                  className={`px-4 py-1.5 rounded-xl text-sm font-light tracking-wide border transition cursor-pointer ${
                    selectedSubjectId === "all"
                      ? "bg-white text-black border-white font-normal"
                      : "bg-white/[0.02] border-white/10 text-zinc-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  All Subjects (Mixed)
                </button>
                {syllabus.map((s) => {
                  const active = selectedSubjectId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSubjectId(s.id)}
                      className={`px-4 py-1.5 rounded-xl text-sm font-light tracking-wide border transition cursor-pointer ${
                        active
                          ? "bg-white text-black border-white font-normal"
                          : "bg-white/[0.02] border-white/10 text-zinc-300 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Advanced Mix Toggle */}
            <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3.5">
              <div>
                <div className="flex items-center gap-2 text-sm font-light text-white">
                  <span>Mix in Advanced (TIFR & JEST) MCQs</span>
                  {!isPro && <ProLockBadge />}
                </div>
                <p className="text-xs font-light text-zinc-400 mt-0.5">
                  Raise difficulty by blending curated TIFR 2027/2026/2025 & JEST 2024 problems into the sprint pool.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={includeAdvanced && isPro}
                onClick={() => {
                  if (!isPro) {
                    openUpgradeModal("Advanced Questions (TIFR & JEST)");
                    return;
                  }
                  setIncludeAdvanced((prev) => !prev);
                }}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                  includeAdvanced && isPro ? "bg-white" : "bg-white/10 border border-white/15"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full transition-transform ${
                    includeAdvanced && isPro
                      ? "translate-x-5 bg-black"
                      : "translate-x-0 bg-zinc-400"
                  }`}
                />
              </button>
            </div>

            {loadError && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
                {loadError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-white/10">
              <div className="text-xs font-light text-zinc-400">
                {session
                  ? "Attempts sync automatically with your Daily Goal, Streak & Vault."
                  : "Sign in to save Sprint results to your Daily Goal & Vault."}
              </div>
              <button
                type="button"
                onClick={startSprint}
                disabled={isLoading}
                className="text-base sm:text-lg font-light tracking-widest text-white uppercase hover:text-zinc-300 transition disabled:opacity-30 cursor-pointer flex items-center gap-2.5 group"
              >
                {isLoading ? "Preparing..." : `Start ${selectedMode.label}`}
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
                </svg>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* PHASE 2: ACTIVE SPRINT ARENA */}
      {phase === "active" && currentQuestion && (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {/* HUD Bar */}
          <div className="rounded-2xl border border-white/10 bg-zinc-950/85 backdrop-blur-xl px-4 sm:px-5 py-3 mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-5">
              {/* Countdown */}
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-bold tabular-nums ${
                  timeLeft <= 20
                    ? "bg-rose-500/15 border-rose-500/35 text-rose-300 animate-pulse"
                    : timeLeft <= 60
                      ? "bg-amber-500/15 border-amber-500/35 text-amber-300"
                      : "bg-white/[0.06] border-white/10 text-white"
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{formatClock(timeLeft)}</span>
              </div>

              {/* Question Counter */}
              <span className="text-xs sm:text-sm font-semibold text-zinc-300 tabular-nums">
                Q {currentIndex + 1} <span className="text-zinc-500">/ {questions.length}</span>
              </span>

              {/* Combo */}
              {combo > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold tabular-nums">
                  {combo}x streak
                </span>
              )}

              {/* Live Score */}
              <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium tabular-nums">
                <span className="text-emerald-400">✓ {correctCount}</span>
                <span className="text-zinc-600">·</span>
                <span className="text-rose-400">✕ {wrongCount}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCalcOpen((prev) => !prev)}
                className={`px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                  isCalcOpen
                    ? "bg-white text-black border-white"
                    : "bg-white/[0.05] border-white/10 text-zinc-300 hover:bg-white/[0.1]"
                }`}
              >
                Calc
              </button>
              <button
                type="button"
                onClick={() => setIsConstantsOpen(true)}
                className="px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] text-xs font-medium text-zinc-300 transition cursor-pointer"
              >
                Formulas
              </button>
              <button
                type="button"
                onClick={() => finishSprint(records)}
                className="px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.04] hover:bg-rose-500/15 hover:border-rose-500/30 hover:text-rose-300 text-xs font-medium text-zinc-400 transition cursor-pointer"
              >
                End
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden mb-6">
            <div
              className="h-full bg-white rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + (selectedOption !== null ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question Card */}
          <div className="rounded-[28px] border border-white/10 bg-zinc-950/85 backdrop-blur-2xl p-5 sm:p-8 shadow-2xl">
            <div className="flex gap-2 flex-wrap mb-5 items-center">
              {currentQuestion.examTag ? (
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
                  {currentQuestion.examTag} · {currentQuestion.sourceId}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-xs font-medium text-zinc-300">
                  IIT JAM {currentQuestion.year}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-xs font-medium text-zinc-300">
                {currentQuestion.subject}
              </span>
              {currentQuestion.subSubtopic && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-zinc-400">
                  {currentQuestion.subSubtopic}
                </span>
              )}
              {currentQuestion.difficulty && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    currentQuestion.difficulty === "Easy"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : currentQuestion.difficulty === "Medium"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  }`}
                >
                  {currentQuestion.difficulty}
                </span>
              )}
            </div>

            <MathText className="text-base sm:text-lg md:text-xl leading-relaxed text-zinc-100 overflow-x-auto">
              {currentQuestion.question}
            </MathText>

            {(currentQuestion.imageUrl || currentQuestion.questionImage || currentQuestion.image) && (
              <div className="flex justify-center mt-6">
                <img
                  src={currentQuestion.imageUrl || currentQuestion.questionImage || currentQuestion.image}
                  alt="Question diagram"
                  className="max-h-72 h-auto max-w-full rounded-2xl border border-white/10 bg-white/95 p-2"
                />
              </div>
            )}

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-7">
              {(currentQuestion.options || []).map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === currentQuestion.correctAnswer;
                let cardStyle =
                  "border-white/10 bg-white/[0.03] hover:bg-white/[0.07] hover:border-white/20";

                if (selectedOption !== null) {
                  if (isCorrectOpt) {
                    cardStyle = "border-emerald-500/60 bg-emerald-500/15";
                  } else if (isSelected && !isCorrectOpt) {
                    cardStyle = "border-rose-500/60 bg-rose-500/15";
                  } else {
                    cardStyle = "border-white/[0.06] bg-white/[0.02] opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedOption !== null}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all flex items-start gap-3.5 cursor-pointer disabled:cursor-default ${cardStyle}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm font-bold ${
                        selectedOption !== null && isCorrectOpt
                          ? "bg-emerald-500 text-black"
                          : selectedOption !== null && isSelected
                            ? "bg-rose-500 text-white"
                            : "bg-white/10 text-zinc-200"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <div className="flex-1 min-w-0 overflow-x-auto">
                      {currentQuestion.optionImages?.[idx] && (
                        <img
                          src={currentQuestion.optionImages[idx]}
                          alt={`Option ${String.fromCharCode(65 + idx)}`}
                          className="rounded-xl border border-white/10 bg-white/95 p-1.5 mb-2.5 max-h-36 w-auto object-contain"
                        />
                      )}
                      <MathText className="text-sm sm:text-base text-zinc-100 leading-relaxed break-words">
                        {opt}
                      </MathText>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Post-Answer Bar */}
            {selectedOption !== null && (
              <div className="mt-6 pt-5 border-t border-white/10 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        selectedOption === currentQuestion.correctAnswer
                          ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                          : "bg-rose-500/15 border-rose-500/35 text-rose-300"
                      }`}
                    >
                      {selectedOption === currentQuestion.correctAnswer
                        ? "Correct!"
                        : `Incorrect · Answer: (${String.fromCharCode(65 + currentQuestion.correctAnswer)})`}
                    </span>
                    {(currentQuestion.detailedSolution || currentQuestion.solution) && (
                      <button
                        type="button"
                        onClick={() => setShowSolution((prev) => !prev)}
                        className="text-xs font-medium text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer"
                      >
                        {showSolution ? "Hide Solution" : "View Solution"}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-6 py-2.5 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition cursor-pointer"
                  >
                    {currentIndex + 1 >= questions.length ? "Finish Sprint →" : "Next Question →"}
                  </button>
                </div>

                {showSolution && (currentQuestion.detailedSolution || currentQuestion.solution) && (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400 mb-2">
                      Detailed Solution
                    </div>
                    <MathText className="text-sm text-zinc-300 leading-relaxed">
                      {currentQuestion.detailedSolution || currentQuestion.solution}
                    </MathText>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      )}

      {/* PHASE 3: SUMMARY */}
      {phase === "summary" && (
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="rounded-[28px] sm:rounded-[32px] border border-white/10 bg-zinc-950/85 backdrop-blur-2xl p-6 sm:p-10 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b border-white/10">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1.5">
                  {selectedMode.label} Complete
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Sprint Summary
                </h1>
              </div>
              {savedToAccount && (
                <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                  Synced to Goal & Vault ✓
                </span>
              )}
              {isSubmitting && (
                <span className="text-xs text-zinc-400">Saving results...</span>
              )}
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                  Score
                </div>
                <div className="text-2xl font-bold text-white tabular-nums">
                  {correctCount}
                  <span className="text-sm font-normal text-zinc-500"> / {records.length}</span>
                </div>
              </div>
              <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                  Accuracy
                </div>
                <div className="text-2xl font-bold text-white tabular-nums">{accuracy}%</div>
              </div>
              <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                  Best Combo
                </div>
                <div className="text-2xl font-bold text-amber-300 tabular-nums">{bestCombo}x</div>
              </div>
              <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                  Avg Pace
                </div>
                <div className="text-2xl font-bold text-white tabular-nums">{avgTime}s / Q</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 mb-8">
              <button
                type="button"
                onClick={startSprint}
                className="px-6 py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition cursor-pointer"
              >
                Run Another Sprint →
              </button>
              <button
                type="button"
                onClick={() => setPhase("setup")}
                className="px-6 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-sm font-medium transition cursor-pointer"
              >
                Change Settings
              </button>
              <button
                type="button"
                onClick={() => navigateWithTransition("/questions")}
                className="px-6 py-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-zinc-300 text-sm font-medium transition cursor-pointer"
              >
                Practice Hub
              </button>
            </div>

            {/* Question Review */}
            {records.length > 0 && (
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400 mb-3.5">
                  Question Breakdown ({records.length})
                </h2>
                <div className="space-y-2.5">
                  {records.map((rec, idx) => {
                    const isOpen = expandedReview.has(idx);
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => toggleReviewItem(idx)}
                          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                rec.isCorrect
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                  : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              }`}
                            >
                              {rec.isCorrect ? "✓" : "✕"}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs text-zinc-400">
                                Q{idx + 1} · {rec.question.examTag || `JAM ${rec.question.year}`} · {rec.question.subject} · {rec.timeTaken}s
                              </div>
                              <div className="text-sm text-zinc-200 truncate">
                                Your answer: ({String.fromCharCode(65 + rec.selectedIndex)}) · Key: ({String.fromCharCode(65 + rec.question.correctAnswer)})
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-zinc-500 shrink-0">
                            {isOpen ? "Hide" : "Review"}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-white/[0.07] space-y-3">
                            <MathText className="text-sm text-zinc-200 leading-relaxed">
                              {rec.question.question}
                            </MathText>
                            {(rec.question.detailedSolution || rec.question.solution) && (
                              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5">
                                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                                  Solution
                                </div>
                                <MathText className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                                  {rec.question.detailedSolution || rec.question.solution}
                                </MathText>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      <JamCalculator isOpen={isCalcOpen} onClose={() => setIsCalcOpen(false)} />
      <ConstantsFormulaDrawer
        isOpen={isConstantsOpen}
        onClose={() => setIsConstantsOpen(false)}
        initialSubjectId={currentQuestion?.subjectId || (selectedSubjectId !== "all" ? selectedSubjectId : "math")}
      />
    </div>
  );
}
