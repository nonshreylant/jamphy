"use client";

import { useEffect, useState, use, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import TestInterface from "@/components/test/TestInterface";
import TestResult from "@/components/test/TestResult";
import TestOverview from "@/components/test/TestOverview";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { usePro } from "@/components/ProProvider";
import ProPaywallCard from "@/components/ProPaywallCard";
import { useTransitionContext } from "@/components/TransitionProvider";
import { questions as allQuestions } from "@/data/questions";
import { syllabus } from "@/data/syllabus";

function resolveRoomQuestions(questionRefs) {
  if (!Array.isArray(questionRefs)) return [];
  const byKey = new Map();
  const byLegacyId = new Map();
  for (const q of allQuestions) {
    byKey.set(`${q.year}-${q.id}`, q);
    if (!byLegacyId.has(String(q.id))) {
      byLegacyId.set(String(q.id), q);
    }
  }
  return questionRefs
    .map((ref) => byKey.get(String(ref)) || byLegacyId.get(String(ref)))
    .filter(Boolean);
}

function isQuestionAnswerCorrect(q, userAnswer) {
  if (userAnswer === undefined || userAnswer === null || userAnswer === "") return false;
  if (q.type === "NAT") {
    const num = Number(String(userAnswer).trim());
    if (Number.isNaN(num)) return false;
    if (q.correctAnswerMin !== undefined && q.correctAnswerMax !== undefined) {
      return num >= q.correctAnswerMin && num <= q.correctAnswerMax;
    }
    return num === Number(q.correctAnswer);
  }
  if (q.type === "MSQ") {
    const expected = Array.isArray(q.correctAnswers)
      ? [...q.correctAnswers].sort((a, b) => a - b)
      : Array.isArray(q.correctAnswer)
        ? [...q.correctAnswer].sort((a, b) => a - b)
        : [];
    if (!Array.isArray(userAnswer) || userAnswer.length !== expected.length) return false;
    const sortedUser = [...userAnswer].sort((a, b) => a - b);
    return sortedUser.every((v, i) => v === expected[i]);
  }
  return userAnswer === q.correctAnswer;
}

export default function RoomPage({ params }) {
  const resolvedParams = use(params);
  const roomId = resolvedParams.roomId;

  const { data: session, status } = useSession();
  const { isPro, isProLoading } = usePro();
  const router = useRouter();
  const { navigateWithTransition } = useTransitionContext();

  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState(null);
  const [inviteUsername, setInviteUsername] = useState("");
  const [inviteStatus, setInviteStatus] = useState({ type: "", text: "" });
  const [isInviting, setIsInviting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [mobileBoardOpen, setMobileBoardOpen] = useState(false);

  const [testQuestions, setTestQuestions] = useState([]);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [submittedAnswers, setSubmittedAnswers] = useState(null);

  useEffect(() => {
    if (!session || !isPro) return;

    const syncRoom = async () => {
      try {
        const res = await fetch(`/api/room/${roomId}/sync`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          if (res.status === 403 || res.status === 404) {
            setError(data.error || "Room not found");
          }
          return;
        }

        const data = await res.json();
        setRoom(data.room);
        setParticipants(data.participants || []);

        if (data.room?.status === "ACTIVE" && !hasStarted) {
          const qs = resolveRoomQuestions(data.room.questions);
          setTestQuestions(qs);
          setHasStarted(true);
        }
      } catch (err) {
        console.error("Sync error", err);
      }
    };

    syncRoom();
    const interval = setInterval(syncRoom, 3000);
    return () => clearInterval(interval);
  }, [roomId, session, hasStarted, isPro]);

  const sortedParticipants = useMemo(() => {
    return [...participants].sort((a, b) => {
      if (a.isFinished !== b.isFinished) return a.isFinished ? -1 : 1;
      if (b.score !== a.score) return (b.score || 0) - (a.score || 0);
      return (b.progress || 0) - (a.progress || 0);
    });
  }, [participants]);

  const handleJoin = async () => {
    setIsJoining(true);
    try {
      const res = await fetch("/api/room/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId }),
      });
      if (res.ok) {
        setError(null);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to join room");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsJoining(false);
    }
  };

  const handleStart = async () => {
    setIsStarting(true);
    try {
      await fetch(`/api/room/${roomId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "START" }),
      });
    } catch (err) {
      console.error(err);
      setIsStarting(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    const trimmed = inviteUsername.trim().replace(/^@/, "");
    setInviteStatus({ type: "", text: "" });
    if (!trimmed) return;

    setIsInviting(true);
    try {
      const res = await fetch("/api/room/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, username: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setInviteStatus({ type: "success", text: `Invite sent to @${trimmed}` });
        setInviteUsername("");
      } else {
        setInviteStatus({ type: "error", text: data.error || "Could not send invite" });
      }
    } catch {
      setInviteStatus({ type: "error", text: "Network error sending invite" });
    } finally {
      setIsInviting(false);
    }
  };

  const handleCopyLink = () => {
    if (!inviteLink) return;
    navigator.clipboard.writeText(inviteLink).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }).catch(() => {});
  };

  const handleProgress = async (progress, score, isFinished) => {
    try {
      await fetch(`/api/room/${roomId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "PROGRESS", progress, score, isFinished }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitTest = (answers) => {
    let score = 0;
    testQuestions.forEach((q, index) => {
      if (isQuestionAnswerCorrect(q, answers[index])) {
        score++;
      }
    });
    handleProgress(testQuestions.length, score, true);
    setSubmittedAnswers(answers);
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
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Room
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

  if (status === "loading" || isProLoading) {
    return (
      <div className="min-h-screen text-white relative z-0 flex flex-col">
        {backdrop}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-9 h-9 border border-white/15 border-t-white rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!isPro) {
    return (
      <ProPaywallCard
        title="Unlock Live Study Rooms"
        featureName="Live Study Rooms"
        description="Host and join real-time multiplayer mock sessions with live progress leaderboards. Unlock lifetime access to Live Rooms and all Jamphy Pro features for a one-time payment of ₹499."
      />
    );
  }

  if (error === "Not a participant") {
    return (
      <div className="min-h-screen text-white relative z-0 flex flex-col">
        {backdrop}
        {navbar}
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-zinc-950/85 backdrop-blur-2xl p-8 sm:p-10 text-center shadow-2xl">
            <div className="w-12 h-12 mx-auto mb-5 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-2">
              Live Study Invitation
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
              Join Live Room
            </h2>
            <p className="text-sm text-zinc-400 mb-7 leading-relaxed">
              You have been invited to solve a timed IIT JAM mock session together in real time.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleJoin}
                disabled={isJoining}
                className="w-full py-3.5 px-6 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition disabled:opacity-50 cursor-pointer"
              >
                {isJoining ? "Joining..." : "Enter Study Room →"}
              </button>
              <button
                type="button"
                onClick={() => navigateWithTransition("/questions")}
                className="w-full py-3 px-6 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-zinc-300 text-xs font-medium transition cursor-pointer"
              >
                Back to Practice Hub
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen text-white relative z-0 flex flex-col">
        {backdrop}
        {navbar}
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-zinc-950/85 backdrop-blur-2xl p-8 text-center shadow-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-400 mb-2">
              Room Unavailable
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Unable to load room</h2>
            <p className="text-sm text-zinc-400 mb-6">{error}</p>
            <button
              type="button"
              onClick={() => navigateWithTransition("/questions")}
              className="px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition cursor-pointer"
            >
              Return to Practice Hub
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen text-white relative z-0 flex flex-col">
        {backdrop}
        {navbar}
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <div className="w-9 h-9 border border-white/15 border-t-white rounded-full animate-spin" />
          <span className="text-xs text-zinc-400 tracking-wide">Connecting to Live Room...</span>
        </div>
      </div>
    );
  }

  // Active Test & Results
  if (hasStarted && hasConfirmed) {
    if (submittedAnswers) {
      return (
        <div className="min-h-screen text-white relative z-0">
          {backdrop}
          {/* Live Room Standings Strip */}
          <div className="border-b border-white/10 bg-zinc-950/85 backdrop-blur-xl px-4 sm:px-6 py-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                    Live Room Standings
                  </span>
                </div>
                <span className="text-xs text-zinc-500">Updates automatically</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {sortedParticipants.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border ${
                      p.id === session?.user?.id
                        ? "bg-white/[0.08] border-white/25"
                        : "bg-white/[0.03] border-white/10"
                    }`}
                  >
                    <span className="text-xs font-bold text-zinc-500 w-5 tabular-nums">#{idx + 1}</span>
                    <div className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-xs font-semibold text-white overflow-hidden shrink-0">
                      {p.image ? (
                        <img src={p.image} alt={p.name || "Player"} className="w-full h-full object-cover" />
                      ) : (
                        (p.name?.[0] || p.username?.[0] || "?").toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-white truncate">
                        {p.username || p.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">
                        {p.isFinished
                          ? `${p.score || 0}/${testQuestions.length} correct`
                          : `${p.progress || 0}/${testQuestions.length} answered`}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        p.isFinished
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-white/[0.06] text-zinc-400 border border-white/10"
                      }`}
                    >
                      {p.isFinished ? "Done" : "Live"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <TestResult
            questions={testQuestions}
            answers={submittedAnswers}
            config={room.config}
            testMode="LIVE_ROOM"
            onClose={() => router.push("/questions")}
          />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-black flex flex-col md:flex-row relative">
        {/* Mobile Live Progress Strip */}
        <div className="md:hidden sticky top-0 z-40 border-b border-white/10 bg-zinc-950/95 backdrop-blur-xl px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live Room · {participants.length} {participants.length === 1 ? "player" : "players"}</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileBoardOpen((prev) => !prev)}
            className="px-3 py-1 rounded-full bg-white/[0.07] border border-white/10 text-[11px] font-medium text-zinc-200"
          >
            {mobileBoardOpen ? "Hide Board" : "Live Progress"}
          </button>
        </div>

        {mobileBoardOpen && (
          <div className="md:hidden border-b border-white/10 bg-zinc-950 px-4 py-3 space-y-2">
            {sortedParticipants.map((p) => {
              const pct = testQuestions.length > 0 ? Math.min(((p.progress || 0) / testQuestions.length) * 100, 100) : 0;
              return (
                <div key={p.id} className="flex items-center gap-3 text-xs">
                  <span className="font-medium text-zinc-200 truncate w-24">{p.username || p.name}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${p.isFinished ? "bg-emerald-400" : "bg-white"}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-zinc-400 tabular-nums w-12 text-right">{p.progress || 0}/{testQuestions.length}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Main Test Area */}
        <div className="flex-1 min-w-0">
          <TestInterface
            questions={testQuestions}
            durationMins={room.config?.duration || 30}
            onSubmit={handleSubmitTest}
            onProgressChange={(progress) =>
              handleProgress(
                progress,
                participants.find((p) => p.id === session.user.id)?.score || 0,
                false
              )
            }
          />
        </div>

        {/* Desktop Live Progress Sidebar */}
        <aside className="hidden md:flex w-72 shrink-0 bg-zinc-950/95 backdrop-blur-xl border-l border-white/10 p-5 flex-col h-screen sticky top-0 overflow-y-auto">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-[0.16em]">
                Live Progress
              </h3>
            </div>
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {participants.length} online
            </span>
          </div>

          <div className="space-y-3">
            {sortedParticipants.map((p, idx) => {
              const pct = testQuestions.length > 0 ? Math.min(((p.progress || 0) / testQuestions.length) * 100, 100) : 0;
              const isSelf = p.id === session?.user?.id;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl p-3.5 border transition ${
                    isSelf
                      ? "bg-white/[0.06] border-white/20"
                      : "bg-white/[0.02] border-white/[0.08]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <span className="text-[11px] font-semibold text-zinc-500 tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center font-semibold text-xs text-white overflow-hidden shrink-0">
                      {p.image ? (
                        <img src={p.image} alt={p.name || "Player"} className="w-full h-full object-cover" />
                      ) : (
                        (p.name?.[0] || p.username?.[0] || "?").toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-white text-xs truncate">
                        {p.username || p.name}
                        {p.id === room?.hostId && (
                          <span className="text-zinc-500 font-normal ml-1">· Host</span>
                        )}
                      </div>
                    </div>
                    {p.isFinished && (
                      <span className="text-[10px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full">
                        Done
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        p.isFinished ? "bg-emerald-400" : "bg-white"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-zinc-500 mt-1.5 tabular-nums">
                    <span>{Math.round(pct)}%</span>
                    <span>
                      {p.progress || 0} / {testQuestions.length}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    );
  }

  const isHost = session?.user?.id === room.hostId;
  const inviteLink = typeof window !== "undefined" ? `${window.location.origin}/room/${roomId}` : "";
  const roomConfig = room.config || {};
  const questionCount = Array.isArray(room.questions) ? room.questions.length : roomConfig.numQuestions || 0;
  const selectedSubjectNames =
    roomConfig.syllabusMode === "specific" && Array.isArray(roomConfig.selectedChapters) && roomConfig.selectedChapters.length > 0
      ? syllabus
          .filter((s) => roomConfig.selectedChapters.includes(s.id))
          .map((s) => s.name)
      : [];

  return (
    <div className="min-h-[100dvh] text-white relative z-0 flex flex-col">
      {backdrop}
      {navbar}

      {hasStarted && !hasConfirmed && (
        <TestOverview
          config={roomConfig}
          questionsCount={testQuestions.length}
          onStart={() => setHasConfirmed(true)}
          onCancel={() => router.push("/questions")}
        />
      )}

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="rounded-[28px] sm:rounded-[32px] border border-white/10 bg-zinc-950/80 backdrop-blur-2xl p-6 sm:p-9 md:p-11 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          {/* Lobby Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 mb-7 border-b border-white/10">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1.5">
                Multiplayer Mock Session
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-2">
                Live Study Room
              </h1>
              <p className="text-sm text-zinc-400">
                {isHost
                  ? "Invite friends below and start whenever everyone is ready."
                  : "Waiting for the host to launch the session."}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/10 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-200">
                Lobby Ready
              </span>
            </div>
          </div>

          {/* Session Configuration Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-4 py-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                Questions
              </div>
              <div className="text-lg font-bold text-white tabular-nums">{questionCount} Qs</div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-4 py-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                Duration
              </div>
              <div className="text-lg font-bold text-white tabular-nums">
                {roomConfig.duration || 30} min
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-4 py-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                Format
              </div>
              <div className="text-sm font-semibold text-zinc-200 truncate pt-1">
                {Array.isArray(roomConfig.types) ? roomConfig.types.join(" · ") : "MCQ · MSQ · NAT"}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-4 py-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                Syllabus
              </div>
              <div className="text-sm font-semibold text-zinc-200 truncate pt-1" title={selectedSubjectNames.join(", ") || "Full Syllabus"}>
                {roomConfig.syllabusMode === "specific"
                  ? selectedSubjectNames.length > 0
                    ? `${selectedSubjectNames.length} ${selectedSubjectNames.length === 1 ? "Subject" : "Subjects"}`
                    : "Custom Topics"
                  : "Full Syllabus"}
              </div>
            </div>
          </div>

          {/* Participants & Invite Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-9">
            {/* Participants */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/[0.08] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-[0.14em]">
                  Participants
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-zinc-300 tabular-nums">
                  {participants.length} joined
                </span>
              </div>
              <div className="space-y-2.5">
                {participants.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 bg-white/[0.03] p-3 rounded-xl border border-white/[0.07]"
                  >
                    <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center font-semibold text-sm text-white overflow-hidden border border-white/15 shrink-0">
                      {p.image ? (
                        <img src={p.image} alt={p.name || "Player"} className="w-full h-full object-cover" />
                      ) : (
                        (p.name?.[0] || p.username?.[0] || "?").toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-white truncate">
                        {p.name || p.username}
                      </div>
                      <div className="text-xs text-zinc-500 truncate">
                        @{p.username || "member"}
                      </div>
                    </div>
                    {p.id === room.hostId && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-zinc-200">
                        Host
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Invite Controls */}
            <div className="space-y-4">
              <div className="rounded-2xl bg-white/[0.02] border border-white/[0.08] p-5">
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-[0.14em] mb-3">
                  Invite by Link
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={inviteLink}
                    className="flex-1 min-w-0 bg-zinc-900/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 focus:outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`px-4 py-2.5 text-xs font-semibold rounded-xl border transition shrink-0 cursor-pointer ${
                      copiedLink
                        ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                        : "bg-white/[0.07] hover:bg-white hover:text-black border-white/10 text-zinc-200"
                    }`}
                  >
                    {copiedLink ? "Copied ✓" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.02] border border-white/[0.08] p-5">
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-[0.14em] mb-3">
                  Invite by Username
                </h3>
                <form onSubmit={handleInvite} className="flex flex-col gap-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inviteUsername}
                      onChange={(e) => setInviteUsername(e.target.value)}
                      placeholder="Enter Jamphy username"
                      className="flex-1 min-w-0 bg-zinc-900/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 transition"
                    />
                    <button
                      type="submit"
                      disabled={isInviting || !inviteUsername.trim()}
                      className="px-4 py-2.5 bg-white text-black text-xs font-semibold rounded-xl hover:bg-zinc-200 transition disabled:opacity-40 shrink-0 cursor-pointer"
                    >
                      {isInviting ? "..." : "Invite"}
                    </button>
                  </div>
                  {inviteStatus.text && (
                    <div
                      className={`text-xs font-medium px-3 py-1.5 rounded-lg border ${
                        inviteStatus.type === "success"
                          ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                          : "bg-rose-500/10 border-rose-500/25 text-rose-300"
                      }`}
                    >
                      {inviteStatus.text}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>

          {/* Host Launch Controls */}
          <div className="border-t border-white/10 pt-7 flex flex-col items-center">
            {isHost ? (
              <button
                type="button"
                onClick={handleStart}
                disabled={isStarting}
                className="w-full sm:w-auto px-10 py-3.5 bg-white text-black font-semibold text-sm sm:text-base tracking-wide rounded-xl hover:bg-zinc-200 transition shadow-xl disabled:opacity-50 cursor-pointer"
              >
                {isStarting ? "Starting Session..." : "Start Live Session →"}
              </button>
            ) : (
              <div className="text-zinc-400 text-sm font-medium flex items-center justify-center gap-2.5 py-2">
                <div className="w-4 h-4 border border-white/20 border-t-white rounded-full animate-spin" />
                <span>Waiting for host to start the session...</span>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
