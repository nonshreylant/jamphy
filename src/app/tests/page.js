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
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium tracking-wider uppercase text-zinc-300">
            My Tests
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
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
      <div className="min-h-screen text-white relative z-0 flex flex-col">
        {backdrop}
        {navbar}
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-zinc-950/85 backdrop-blur-2xl p-8 text-center shadow-2xl">
            <h1 className="text-2xl font-bold text-white mb-2">Sign in to view My Tests</h1>
            <p className="text-sm text-zinc-400 mb-6">
              All your custom mocks, 3-hour full papers, and Live Room results are saved here automatically.
            </p>
            <button
              type="button"
              onClick={() => signIn("google")}
              className="w-full py-3.5 px-6 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white relative z-0 flex flex-col font-sans pb-20">
      {backdrop}
      {navbar}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1.5">
              Test Archive & Progress
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              My Tests
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5">
              Revisit any completed mock test, inspect detailed solutions, track score progression, or retake to beat your best.
            </p>
          </div>
          <Link
            href="/questions"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/questions");
            }}
            className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-white text-black text-xs font-semibold uppercase tracking-[0.14em] hover:bg-zinc-200 transition shadow-lg"
          >
            + New Test
          </Link>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-4 sm:p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
              Tests Taken
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {stats.totalTests}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-4 sm:p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
              Avg Accuracy
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {stats.avgAccuracy}%
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-4 sm:p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
              Best Score
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
              {stats.bestScorePct}%
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-4 sm:p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
              Questions Attempted
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {stats.totalAttempted}
            </div>
          </div>
        </div>

        {/* Score Progression Chart (visible when 2+ tests taken) */}
        {recentTrend.length >= 2 && (
          <div className="rounded-[24px] border border-white/10 bg-zinc-950/75 backdrop-blur-xl p-5 sm:p-6 mb-8">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Score Progression (Last {recentTrend.length} Tests)
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Normalized percentage score across your recent tests
                </p>
              </div>
              <span className="text-xs text-zinc-500 tabular-nums">Oldest → Latest</span>
            </div>

            <div className="flex items-end gap-2 sm:gap-3 h-32 pt-4">
              {recentTrend.map((pt) => (
                <div
                  key={pt.id}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group min-w-0"
                  title={`${pt.title}: ${pt.rawMarks}/${pt.maxMarks} (${pt.scorePct}%)`}
                >
                  <span className="text-[10px] font-semibold text-zinc-400 group-hover:text-white tabular-nums transition">
                    {pt.scorePct}%
                  </span>
                  <div className="w-full max-w-[36px] flex-1 bg-white/[0.05] rounded-t-lg flex items-end overflow-hidden border border-white/[0.06]">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        pt.scorePct >= 60
                          ? "bg-emerald-400/85 group-hover:bg-emerald-300"
                          : pt.scorePct >= 35
                            ? "bg-white/80 group-hover:bg-white"
                            : "bg-zinc-500/80 group-hover:bg-zinc-400"
                      }`}
                      style={{ height: `${Math.max(8, pt.scorePct)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-zinc-500 truncate max-w-full">
                    {pt.dateLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode Filter Pills */}
        {tests.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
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
                className={`px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                  modeFilter === tab.id
                    ? "bg-white text-black border-white font-semibold"
                    : "bg-white/[0.04] border-white/10 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {tests.length === 0 ? (
          <div className="rounded-[28px] border border-white/10 bg-zinc-950/80 backdrop-blur-2xl p-10 sm:p-14 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-400">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No saved tests yet</h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto mb-7">
              Once you submit any Custom Test, 3-Hour Official JAM Paper, or Live Room session, your complete scorecard and solutions will appear here automatically.
            </p>
            <button
              type="button"
              onClick={() => navigateWithTransition("/questions")}
              className="px-7 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition cursor-pointer"
            >
              Create Your First Test →
            </button>
          </div>
        ) : filteredTests.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-8 text-center text-sm text-zinc-400">
            No tests found in this category yet.
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredTests.map((test) => {
              const modeInfo = MODE_LABELS[test.mode] || MODE_LABELS.CUSTOM;
              const scorePct =
                test.maxMarks > 0
                  ? Math.max(0, Math.round((test.rawMarks / test.maxMarks) * 100))
                  : 0;
              return (
                <div
                  key={test.id}
                  className="rounded-2xl sm:rounded-3xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl p-5 sm:p-6 hover:border-white/20 transition flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${modeInfo.badge}`}
                      >
                        {modeInfo.label}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {formatDateTime(test.createdAt)}
                      </span>
                      <span className="text-xs text-zinc-600">·</span>
                      <span className="text-xs text-zinc-400 tabular-nums">
                        {test.totalQs} Qs · {test.mode === "PRACTICE" || !test.durationMins ? "Untimed" : `${test.durationMins} min`}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-semibold text-white truncate mb-3">
                      {test.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                      <div className="font-semibold text-white tabular-nums">
                        Score:{" "}
                        <span className="text-zinc-200">
                          {Number(test.rawMarks).toFixed(2).replace(/\.00$/, "")} / {test.maxMarks}
                        </span>
                        <span className="text-zinc-500 ml-1.5">({scorePct}%)</span>
                      </div>
                      <div className="text-zinc-400 tabular-nums">
                        Accuracy: <span className="text-zinc-200 font-medium">{Math.round(test.accuracy || 0)}%</span>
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
                      className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition cursor-pointer"
                    >
                      Review Result →
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartRetake(test)}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200 text-xs font-medium transition cursor-pointer"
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
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
