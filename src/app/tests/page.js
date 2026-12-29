"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import TestResult from "@/components/test/TestResult";
import TestInterface from "@/components/test/TestInterface";
import PracticeSession from "@/components/test/PracticeSession";
import { useTransitionContext } from "@/components/TransitionProvider";
import { questions as staticQuestions } from "@/data/questions";
import { advancedQuestions } from "@/data/advancedQuestions";

const MODE_LABELS = {
  PRACTICE: {
    label: "Practice Mode",
    badge: "bg-sky-500/15 border-sky-500/30 text-sky-300",
  },
  FULL_PAPER: {
    label: "3-Hr Full Paper",
    badge: "bg-amber-500/15 border-amber-500/30 text-amber-300",
  },
  LIVE_ROOM: {
    label: "Live Room",
    badge: "bg-emerald-500/15 border-emerald-500/30 text-emerald-300",
  },
  CUSTOM: {
    label: "Custom Test",
    badge: "bg-white/[0.06] border-white/15 text-zinc-300",
  },
};

function formatDateTime(dateInput) {
  try {
    return new Date(dateInput).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function MyTestsPage() {
  const { data: session, status } = useSession();
  const { navigateWithTransition } = useTransitionContext();

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modeFilter, setModeFilter] = useState("ALL");
  const [deletingId, setDeletingId] = useState(null);

  // Active review or retake state
  const [reviewingTest, setReviewingTest] = useState(null); // { test, questions }
  const [retakingTest, setRetakingTest] = useState(null); // { test, questions, phase: 'active'|'result', answers }

  const questionLookup = useMemo(() => {
    const map = new Map();
    const legacy = new Map();
    for (const q of [...staticQuestions, ...advancedQuestions]) {
      map.set(`${q.year}-${q.id}`, q);
      if (!legacy.has(String(q.id))) legacy.set(String(q.id), q);
    }
    return { map, legacy };
  }, []);

  const resolveQuestions = (questionKeys) => {
    if (!Array.isArray(questionKeys)) return [];
    return questionKeys
      .map((k) => questionLookup.map.get(String(k)) || questionLookup.legacy.get(String(k)))
      .filter(Boolean);
  };

  const fetchTests = async () => {
    try {
      const res = await fetch("/api/tests");
      if (res.ok) {
        const data = await res.json();
        setTests(data.tests || []);
      }
    } catch (err) {
      console.error("Error fetching tests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchTests();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status]);

  const filteredTests = useMemo(() => {
    if (modeFilter === "ALL") return tests;
    return tests.filter((t) => t.mode === modeFilter);
  }, [tests, modeFilter]);

  const stats = useMemo(() => {
    if (tests.length === 0) {
      return { totalTests: 0, avgAccuracy: 0, bestScorePct: 0, totalAttempted: 0 };
    }
    const totalTests = tests.length;
    const avgAccuracy = Math.round(
      tests.reduce((acc, t) => acc + (Number(t.accuracy) || 0), 0) / totalTests
    );
    const bestScorePct = Math.round(
      Math.max(
        ...tests.map((t) =>
          t.maxMarks > 0 ? Math.max(0, (t.rawMarks / t.maxMarks) * 100) : 0
        )
      )
    );
    const totalAttempted = tests.reduce(
      (acc, t) => acc + (Number(t.correct) || 0) + (Number(t.wrong) || 0),
      0
    );
    return { totalTests, avgAccuracy, bestScorePct, totalAttempted };
  }, [tests]);

  // Last 12 tests in chronological order for progress chart
  const recentTrend = useMemo(() => {
    return [...tests]
      .slice(0, 12)
      .reverse()
      .map((t) => {
        const pct = t.maxMarks > 0 ? Math.max(0, Math.min(100, (t.rawMarks / t.maxMarks) * 100)) : 0;
        return {
          id: t.id,
          title: t.title,
          scorePct: Math.round(pct),
          accuracy: Math.round(t.accuracy || 0),
          rawMarks: t.rawMarks,
          maxMarks: t.maxMarks,
          dateLabel: new Date(t.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
        };
      });
  }, [tests]);

  const handleOpenReview = (test) => {
    const qs = resolveQuestions(test.questionKeys);
    if (qs.length === 0) {
      alert("Could not load questions for this test.");
      return;
    }
    setReviewingTest({ test, questions: qs });
  };

  const handleStartRetake = (test) => {
    const qs = resolveQuestions(test.questionKeys);
    if (qs.length === 0) {
      alert("Could not load questions for this test.");
      return;
    }
    setReviewingTest(null);
    setRetakingTest({
      test,
      questions: qs,
      phase: "active",
      answers: null,
    });
  };

  const handleDeleteTest = async (id) => {
    if (!window.confirm("Remove this test from your history?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/tests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTests((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete test:", err);
    } finally {
      setDeletingId(null);
    }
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
          <span className="h-4 w-px bg-white/15 hidden sm:block" />
          <span className="font-light tracking-[0.2em] text-xs uppercase text-zinc-400 hidden sm:block">
            My Tests
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            href="/questions"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/questions");
            }}
            className="text-xs font-light tracking-wider uppercase text-zinc-400 hover:text-white transition hidden md:inline-flex items-center gap-1.5"
          >
            <span>Questions</span>
            <span className="text-zinc-600">→</span>
          </Link>
          <InlineLofiPlayer />
          {session && <UserMenu session={session} />}
        </div>
      </div>
    </nav>
  );

  // Retaking a past test (Untimed PracticeSession for PRACTICE mode, or CBT TestInterface)
  if (retakingTest?.phase === "active") {
    if (retakingTest.test.mode === "PRACTICE") {
      return (
        <div className="min-h-screen text-white relative z-0">
          {backdrop}
          <PracticeSession
            questions={retakingTest.questions}
            config={{
              ...(retakingTest.test.config || {}),
              title: `${retakingTest.test.title} (Retake)`,
            }}
            onClose={() => {
              setRetakingTest(null);
              fetchTests();
            }}
          />
        </div>
      );
    }
    return (
      <TestInterface
        questions={retakingTest.questions}
        durationMins={retakingTest.test.durationMins || 30}
        testTitle={`${retakingTest.test.title} (Retake)`}
        onSubmit={(finalAnswers) =>
          setRetakingTest((prev) => ({
            ...prev,
            phase: "result",
            answers: finalAnswers,
          }))
        }
      />
    );
  }

  // Showing freshly completed retake result (auto-saved as a new attempt!)
  if (retakingTest?.phase === "result") {
    return (
      <TestResult
        questions={retakingTest.questions}
        answers={retakingTest.answers}
        config={{
          ...(retakingTest.test.config || {}),
          title: retakingTest.test.title,
          duration: retakingTest.test.durationMins || 30,
          isFullPaper: retakingTest.test.mode === "FULL_PAPER",
        }}
        testMode={retakingTest.test.mode}
        closeLabel="← Back to My Tests"
        onClose={() => {
          setRetakingTest(null);
          fetchTests();
        }}
      />
    );
  }

  // Reviewing an existing past test (read-only history mode — no duplicate writes!)
  if (reviewingTest) {
    return (
      <TestResult
        questions={reviewingTest.questions}
        answers={reviewingTest.test.answers || {}}
        config={{
          ...(reviewingTest.test.config || {}),
          title: reviewingTest.test.title,
          duration: reviewingTest.test.durationMins || 30,
          isFullPaper: reviewingTest.test.mode === "FULL_PAPER",
        }}
        testMode={reviewingTest.test.mode}
        isHistoryView={true}
        closeLabel="← Back to My Tests"
        onRetake={() => handleStartRetake(reviewingTest.test)}
        onClose={() => setReviewingTest(null)}
      />
    );
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen text-white relative z-0 flex flex-col">
        {backdrop}
        {navbar}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-9 h-9 border border-white/15 border-t-white rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen text-white relative z-0 flex flex-col font-sans">
        {backdrop}
        {navbar}
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/50 backdrop-blur-xl p-10 text-center space-y-6">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">Test Archive</p>
              <h1 className="text-2xl font-light tracking-wide text-white">Sign in to view My Tests</h1>
              <p className="text-sm font-light text-zinc-400">
                All your Practice Mode sets, custom mocks, 3-hour full papers, and Live Room results are saved here automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={() => signIn("google")}
              className="w-full py-3 px-6 rounded-xl bg-white text-black font-medium text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white relative z-0 flex flex-col font-sans pb-24">
      {backdrop}
      {navbar}

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-8">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500">
              Test Archive &amp; Progress
            </p>
            <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
              My Tests
            </h1>
            <p className="text-sm font-light text-zinc-400 max-w-xl">
              Revisit any completed practice set or mock test, inspect detailed solutions, track score progression, or retake anytime.
            </p>
          </div>
          <Link
            href="/questions"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/questions");
            }}
            className="self-start sm:self-auto px-6 py-2.5 rounded-xl bg-white text-black text-xs font-medium uppercase tracking-[0.16em] hover:bg-zinc-200 transition"
          >
            + New Test
          </Link>
        </header>

        {/* Minimalist Hairline KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 tabular-nums">
          <div className="border-b border-white/10 pb-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Sessions Saved
            </div>
            <div className="text-3xl sm:text-4xl font-light text-white">
              {stats.totalTests}
            </div>
          </div>
          <div className="border-b border-white/10 pb-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Avg Accuracy
            </div>
            <div className="text-3xl sm:text-4xl font-light text-white">
              {stats.avgAccuracy}%
            </div>
          </div>
          <div className="border-b border-white/10 pb-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Best Score
            </div>
            <div className="text-3xl sm:text-4xl font-light text-emerald-400">
              {stats.bestScorePct}%
            </div>
          </div>
          <div className="border-b border-white/10 pb-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Questions Attempted
            </div>
            <div className="text-3xl sm:text-4xl font-light text-white">
              {stats.totalAttempted}
            </div>
          </div>
        </section>

        {/* Score Progression Chart (visible when 2+ tests taken) */}
        {recentTrend.length >= 2 && (
          <section className="rounded-2xl border border-white/[0.08] bg-black/40 backdrop-blur-xl p-6">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                  Score Progression (Last {recentTrend.length} Sessions)
                </h2>
                <p className="text-xs font-light text-zinc-500 mt-1">
                  Normalized percentage score across your recent tests &amp; practice sets
                </p>
              </div>
              <span className="text-[11px] font-light text-zinc-500 uppercase tracking-wider">
                Oldest → Latest
              </span>
            </div>

            <div className="flex items-end gap-2 sm:gap-3 h-32 pt-4">
              {recentTrend.map((pt) => (
                <div
                  key={pt.id}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group min-w-0"
                  title={`${pt.title}: ${pt.rawMarks}/${pt.maxMarks} (${pt.scorePct}%)`}
                >
                  <span className="text-[10px] font-light text-zinc-400 group-hover:text-white tabular-nums transition">
                    {pt.scorePct}%
                  </span>
                  <div className="w-full max-w-[34px] flex-1 bg-white/[0.04] rounded-t-md flex items-end overflow-hidden border border-white/[0.06]">
                    <div
                      className={`w-full rounded-t-sm transition-all duration-500 ${
                        pt.scorePct >= 60
                          ? "bg-emerald-400/80 group-hover:bg-emerald-300"
                          : pt.scorePct >= 35
                            ? "bg-white/75 group-hover:bg-white"
                            : "bg-zinc-500/75 group-hover:bg-zinc-400"
                      }`}
                      style={{ height: `${Math.max(8, pt.scorePct)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-light text-zinc-500 truncate max-w-full">
                    {pt.dateLabel}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Mode Filter Tabs — clean minimalist underline tabs */}
        {tests.length > 0 && (
          <div className="flex flex-wrap gap-6 border-b border-white/10 pb-3">
            {[
              { id: "ALL", label: `All (${tests.length})` },
              {
                id: "PRACTICE",
                label: `Practice Sets (${tests.filter((t) => t.mode === "PRACTICE").length})`,
              },
              {
                id: "CUSTOM",
                label: `Custom Tests (${tests.filter((t) => t.mode === "CUSTOM").length})`,
              },
              {
                id: "FULL_PAPER",
                label: `3-Hr Full Papers (${tests.filter((t) => t.mode === "FULL_PAPER").length})`,
              },
              {
                id: "LIVE_ROOM",
                label: `Live Rooms (${tests.filter((t) => t.mode === "LIVE_ROOM").length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModeFilter(tab.id)}
                className={`text-xs sm:text-sm font-light tracking-wide transition pb-1.5 cursor-pointer ${
                  modeFilter === tab.id
                    ? "text-white border-b border-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {tests.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-black/40 backdrop-blur-xl p-10 sm:p-14 text-center space-y-4">
            <h2 className="text-xl font-light tracking-wide text-white">No saved sessions yet</h2>
            <p className="text-sm font-light text-zinc-400 max-w-md mx-auto">
              Once you finish any Practice Mode set, Custom Test, 3-Hour Official JAM Paper, or Live Room session, your complete scorecard and solutions will appear here automatically.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigateWithTransition("/questions")}
                className="px-7 py-3 rounded-xl bg-white text-black text-xs font-medium uppercase tracking-[0.16em] hover:bg-zinc-200 transition cursor-pointer"
              >
                Start Practicing →
              </button>
            </div>
          </div>
        ) : filteredTests.length === 0 ? (
          <div className="py-12 text-center text-sm font-light text-zinc-500">
            No sessions found in this category yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {filteredTests.map((test) => {
              const modeInfo = MODE_LABELS[test.mode] || MODE_LABELS.CUSTOM;
              const scorePct =
                test.maxMarks > 0
                  ? Math.max(0, Math.round((test.rawMarks / test.maxMarks) * 100))
                  : 0;
              return (
                <div
                  key={test.id}
                  className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5 mb-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-medium uppercase tracking-wider ${modeInfo.badge}`}
                      >
                        {modeInfo.label}
                      </span>
                      <span className="text-xs font-light text-zinc-500">
                        {formatDateTime(test.createdAt)}
                      </span>
                      <span className="text-xs text-zinc-700">·</span>
                      <span className="text-xs font-light text-zinc-400 tabular-nums">
                        {test.totalQs} Qs · {test.mode === "PRACTICE" || !test.durationMins ? "Untimed" : `${test.durationMins} min`}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-light tracking-wide text-white truncate mb-2.5 group-hover:text-zinc-100 transition">
                      {test.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-light">
                      <div className="text-zinc-400 tabular-nums">
                        Score{" "}
                        <span className="text-white font-normal ml-1">
                          {Number(test.rawMarks).toFixed(2).replace(/\.00$/, "")} / {test.maxMarks}
                        </span>
                        <span className="text-zinc-500 ml-1.5">({scorePct}%)</span>
                      </div>
                      <div className="text-zinc-400 tabular-nums">
                        Accuracy{" "}
                        <span className="text-zinc-200 font-normal ml-1">
                          {Math.round(test.accuracy || 0)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="text-emerald-400">✓ {test.correct}</span>
                        <span className="text-rose-400">✕ {test.wrong}</span>
                        <span className="text-zinc-500">○ {test.unattempted}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenReview(test)}
                      className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-medium uppercase tracking-[0.12em] hover:bg-zinc-200 transition cursor-pointer"
                    >
                      Review →
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartRetake(test)}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-zinc-200 text-xs font-light uppercase tracking-[0.12em] transition cursor-pointer"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTest(test.id)}
                      disabled={deletingId === test.id}
                      aria-label="Delete test from history"
                      title="Delete from history"
                      className="w-9 h-9 rounded-xl bg-white/[0.03] hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 text-zinc-500 hover:text-rose-300 flex items-center justify-center transition disabled:opacity-40 cursor-pointer"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
