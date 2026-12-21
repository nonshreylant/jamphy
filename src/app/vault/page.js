"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import TestInterface from "@/components/test/TestInterface";
import TestResult from "@/components/test/TestResult";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function VaultPage() {
  const { data: session, status } = useSession();
  const { navigateWithTransition } = useTransitionContext();
  const [vaultItems, setVaultItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [testState, setTestState] = useState("overview"); // overview, active, result
  const [dueQuestions, setDueQuestions] = useState([]);
  const [answers, setAnswers] = useState(null);
  const [dbQuestions, setDbQuestions] = useState([]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/vault")
        .then((res) => res.json())
        .then((data) => {
          if (data.vaultItems) {
            setVaultItems(data.vaultItems);
          }
          if (data.questions) {
            setDbQuestions(data.questions);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    } else if (status === "unauthenticated") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
    }
  }, [status]);

  const { totalItems, dueItems } = useMemo(() => {
    const now = new Date();
    const due = vaultItems.filter((item) => new Date(item.nextReviewDate) <= now);
    return {
      totalItems: vaultItems.length,
      dueItems: due,
    };
  }, [vaultItems]);

  const handleStartReview = () => {
    Promise.all([import("@/data/questions"), import("@/data/advancedQuestions")]).then(([jamMod, advMod]) => {
      const allQuestions = [...jamMod.questions, ...advMod.advancedQuestions, ...dbQuestions];

      const loaded = dueItems
        .map((item) => {
          return allQuestions.find((q) => {
            const qStrId = String(q.id);
            const qYearId = `${q.year}-${q.id}`;
            return String(item.questionId) === qStrId || String(item.questionId) === qYearId;
          });
        })
        .filter(Boolean);

      setDueQuestions(loaded);
      setTestState("active");
    });
  };

  const handleSubmit = (finalAnswers) => {
    setAnswers(finalAnswers);
    setTestState("result");
  };

  const handleClose = () => {
    setTestState("overview");
    setLoading(true);
    fetch("/api/vault")
      .then((res) => res.json())
      .then((data) => {
        if (data.vaultItems) setVaultItems(data.vaultItems);
        setLoading(false);
      });
  };

  const backdrop = (
    <div
      className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')",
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
            Mistakes Vault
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
          <UserMenu session={session} />
        </div>
      </div>
    </nav>
  );

  if (loading || status === "loading") {
    return (
      <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
        {backdrop}
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-transparent text-white flex flex-col font-sans relative z-0">
        {backdrop}
        {navbar}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-black/50 backdrop-blur-xl border border-white/10 rounded-2xl p-10 text-center max-w-md w-full space-y-6">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">
                Spaced Repetition
              </p>
              <h1 className="text-2xl font-light tracking-wide text-white">Mistakes Vault</h1>
              <p className="text-sm font-light text-zinc-400">
                Sign in with Google to track your mistakes and review them using spaced repetition.
              </p>
            </div>
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/vault" })}
              className="w-full py-3 rounded-xl bg-white text-black font-medium text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (testState === "active") {
    return (
      <div className="bg-black min-h-screen">
        <TestInterface
          questions={dueQuestions}
          durationMins={dueQuestions.length * 3}
          onSubmit={handleSubmit}
        />
      </div>
    );
  }

  if (testState === "result") {
    return (
      <div className="bg-black min-h-screen">
        <TestResult
          questions={dueQuestions}
          answers={answers}
          saveToHistory={false}
          onClose={handleClose}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      {backdrop}
      {navbar}

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10">
        <header className="border-b border-white/10 pb-8 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500">
            Spaced Repetition
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
            Mistakes Vault
          </h1>
          <p className="text-sm font-light text-zinc-400">
            Revisit missed IIT JAM problems at optimal intervals until they stick.
          </p>
        </header>

        <section className="grid grid-cols-2 gap-6 sm:gap-8">
          <div className="border-b border-white/10 pb-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Total Saved
            </div>
            <div className="text-4xl font-light text-white tabular-nums">{totalItems}</div>
            <p className="text-xs font-light text-zinc-500 mt-2">Questions in your vault</p>
          </div>

          <div className="border-b border-white/10 pb-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-amber-400/80 mb-2">
              Due for Review
            </div>
            <div className="text-4xl font-light text-amber-300 tabular-nums">{dueItems.length}</div>
            <p className="text-xs font-light text-zinc-500 mt-2">Ready to practice now</p>
          </div>
        </section>

        {dueItems.length > 0 ? (
          <section className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-8 sm:p-12 text-center space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-light tracking-wide text-white">Ready to Review?</h2>
              <p className="text-sm font-light text-zinc-400 max-w-md mx-auto">
                You have {dueItems.length} question{dueItems.length === 1 ? "" : "s"} due. Start a focused spaced-repetition session now.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartReview}
              className="px-8 py-3.5 bg-white text-black font-medium text-xs uppercase tracking-[0.16em] rounded-xl hover:bg-zinc-200 transition cursor-pointer"
            >
              Start Review Session →
            </button>
          </section>
        ) : (
          <section className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-10 sm:p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-light tracking-wide text-white">All caught up</h2>
            <p className="text-sm font-light text-zinc-400 max-w-md mx-auto">
              No questions are due for review right now. Keep practicing to build your vault.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
