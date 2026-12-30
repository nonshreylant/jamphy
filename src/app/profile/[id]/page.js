"use client";

import { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import ActivityCalendar from "@/components/ActivityCalendar";
import RelationshipButton from "@/components/social/RelationshipButton";
import { RELATIONSHIP_STATES } from "@/lib/socialStatus";
import { LEAGUE_COLORS } from "@/lib/constants";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function PublicProfilePage() {
  const { id } = useParams();
  const { data: session, status } = useSession();
  const router = useRouter();
  const { navigateWithTransition } = useTransitionContext();

  const [profileData, setProfileData] = useState(null);
  const [relationshipState, setRelationshipState] = useState(RELATIONSHIP_STATES.NONE);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    if (!id) return;
    let active = true;

    fetch(`/api/user/${id}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (ok && data.user) {
          setProfileData(data);
          setRelationshipState(
            data.relationshipState ||
              (data.isFollowing ? RELATIONSHIP_STATES.FOLLOWING : RELATIONSHIP_STATES.NONE)
          );
        } else {
          setProfileData(null);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, status]);

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast("Could not copy link automatically.", "error");
    }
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
            Profile
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            href="/friends"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/friends");
            }}
            className="text-xs font-light tracking-wider uppercase text-zinc-400 hover:text-white transition hidden sm:inline"
          >
            Friends
          </Link>
          <InlineLofiPlayer />
          <UserMenu session={session} />
        </div>
      </div>
    </nav>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
        {backdrop}
        {navbar}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12 animate-pulse">
          <div className="flex flex-col md:flex-row items-center gap-8 border-b border-white/10 pb-12">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white/10 shrink-0" />
            <div className="flex-1 space-y-3 w-full max-w-xs">
              <div className="h-8 bg-white/10 rounded w-3/4 mx-auto md:mx-0" />
              <div className="h-3 bg-white/10 rounded w-1/3 mx-auto md:mx-0" />
              <div className="h-4 bg-white/10 rounded w-2/3 mx-auto md:mx-0" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="border-b border-white/10 pb-4 space-y-2.5">
                <div className="h-3 w-20 bg-white/10 rounded" />
                <div className="h-8 w-14 bg-white/10 rounded" />
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (!profileData?.user) {
    return (
      <div className="min-h-screen bg-transparent text-white flex flex-col font-sans relative z-0">
        {backdrop}
        {navbar}
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="text-2xl font-light tracking-wide">User not found</h1>
          <p className="text-sm font-light text-zinc-400 max-w-sm">
            This account may have been removed or is currently unavailable.
          </p>
          <Link
            href="/friends"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/friends");
            }}
            className="px-6 py-2.5 bg-white text-black rounded-xl text-xs uppercase tracking-[0.15em] font-medium hover:bg-zinc-200 transition"
          >
            Browse Friends
          </Link>
        </div>
      </div>
    );
  }

  const { user, stats, heatmap, breakdown, recentActivity } = profileData;

  if (session?.user?.id === user.id) {
    router.replace("/profile");
    return null;
  }

  const hasStats = stats.totalQuestions !== undefined;
  const hasStreak = stats.currentStreak !== undefined;

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      {backdrop}
      {navbar}

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* HERO SECTION */}
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-10 border-b border-white/10 pb-12 break-words">
          <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border border-white/15 bg-black/40 backdrop-blur-md flex items-center justify-center text-4xl font-light shrink-0">
            {user.image ? (
              <Image src={user.image} alt={user.name} fill className="object-cover" sizes="128px" />
            ) : (
              <span className="text-zinc-200">{user.name?.[0]?.toUpperCase() || "U"}</span>
            )}
          </div>

          <div className="relative z-10 flex-1 flex flex-col items-center md:items-start text-center md:text-left gap-2 w-full min-w-0">
            <div className="flex items-center flex-wrap justify-center md:justify-start gap-2.5">
              <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white truncate max-w-full">
                {user.name}
              </h1>
              {relationshipState === RELATIONSHIP_STATES.MUTUAL && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] uppercase tracking-[0.16em] text-emerald-300 font-medium">
                  Mutual Friends
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5 flex-wrap justify-center md:justify-start">
              {user.username && (
                <span className="text-xs text-zinc-400 font-light">@{user.username}</span>
              )}
              <span
                className="text-xs font-medium uppercase tracking-[0.2em]"
                style={{ color: LEAGUE_COLORS[user.currentLeague] || "#a1a1aa" }}
              >
                {user.currentLeague} League
              </span>
            </div>

            <div className="flex items-center justify-center md:justify-start gap-6 text-sm font-light mt-2 tabular-nums">
              <span className="text-zinc-400">
                <span className="text-white font-normal text-base">{stats.followersCount}</span> Followers
              </span>
              <span className="text-zinc-400">
                <span className="text-white font-normal text-base">{stats.followingCount}</span> Following
              </span>
              <span className="text-zinc-400">
                <span className="text-white font-normal text-base">{stats.totalPoints}</span> XP
              </span>
            </div>
          </div>

          <div className="relative z-10 shrink-0 flex items-center gap-2">
            <RelationshipButton
              targetUserId={user.id}
              initialState={relationshipState}
              isAuthenticated={status === "authenticated"}
              confirmUnfollow
              onUnauthenticated={() => {
                showToast("Sign in with Google to follow aspirants.", "info");
                signIn("google", { callbackUrl: `/profile/${user.id}` });
              }}
              onError={(msg) => showToast(msg, "error")}
              onStateChange={({ state, followersCount, confirmed, action, reverted }) => {
                setRelationshipState(state);
                if (typeof followersCount === "number") {
                  setProfileData((prev) =>
                    prev
                      ? { ...prev, stats: { ...prev.stats, followersCount } }
                      : prev
                  );
                } else if (!reverted) {
                  setProfileData((prev) =>
                    prev
                      ? {
                          ...prev,
                          stats: {
                            ...prev.stats,
                            followersCount: Math.max(
                              0,
                              prev.stats.followersCount + (action === "follow" ? 1 : -1)
                            ),
                          },
                        }
                      : prev
                  );
                }
                if (confirmed) {
                  showToast(
                    action === "follow"
                      ? state === RELATIONSHIP_STATES.MUTUAL
                        ? "You are now study friends."
                        : `Now following ${user.name}.`
                      : `Unfollowed ${user.name}.`,
                    "info"
                  );
                }
              }}
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] text-zinc-200 text-xs uppercase tracking-[0.14em] font-medium transition cursor-pointer"
            >
              {copiedLink ? "Copied ✓" : "Share"}
            </button>
          </div>
        </div>

        {/* STATS ROW */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 tabular-nums">
          {hasStats ? (
            <>
              <div className="flex flex-col items-start border-b border-white/10 pb-4">
                <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                  Total Questions
                </div>
                <div className="text-3xl font-light text-white">{stats.totalQuestions}</div>
              </div>
              <div className="flex flex-col items-start border-b border-white/10 pb-4">
                <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                  Correct
                </div>
                <div className="text-3xl font-light text-emerald-400">{stats.totalCorrect}</div>
              </div>
              <div className="flex flex-col items-start border-b border-white/10 pb-4">
                <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                  Accuracy
                </div>
                <div className="text-3xl font-light text-white">{stats.accuracy}%</div>
              </div>
            </>
          ) : (
            <div className="col-span-2 md:col-span-3 border-b border-white/10 pb-4 flex items-center text-zinc-500 text-sm font-light">
              Stats are private.
            </div>
          )}

          {hasStreak ? (
            <div className="flex flex-col items-start border-b border-white/10 pb-4">
              <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                Streak
              </div>
              <div className="text-3xl font-light text-white">{stats.currentStreak} d</div>
            </div>
          ) : (
            <div className="border-b border-white/10 pb-4 flex items-center text-zinc-500 text-sm font-light">
              Streak is private.
            </div>
          )}
        </div>

        {/* TWO COLUMNS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-12">
            {/* HEATMAP */}
            <div className="border-b border-white/10 pb-10">
              {user.showHeatmapPublicly ? (
                <ActivityCalendar heatmap={heatmap} />
              ) : (
                <>
                  <h3 className="text-xl font-light tracking-wide mb-4 text-white">
                    Activity Calendar
                  </h3>
                  <p className="text-zinc-500 text-sm font-light">Activity calendar is private.</p>
                </>
              )}
            </div>

            {/* SUBJECTS ACCURACY */}
            <div className="border-b border-white/10 pb-10">
              <h3 className="text-xl font-light tracking-wide mb-8 text-white">
                Subject Accuracy
              </h3>
              {user.showSubjectsPublicly ? (
                <div className="space-y-4">
                  {!breakdown || breakdown.length === 0 ? (
                    <p className="text-zinc-500 font-light text-sm">No subject data yet.</p>
                  ) : (
                    breakdown.map((subject, idx) => (
                      <div key={idx} className="mb-4">
                        <div className="flex justify-between text-xs tracking-wider uppercase font-light text-zinc-400 mb-2">
                          <span>{subject.subject || "Mixed"}</span>
                          <span className="tabular-nums">
                            {subject.accuracy}% ({subject.correct}/{subject.total})
                          </span>
                        </div>
                        <div className="h-[2px] bg-white/10 overflow-hidden w-full">
                          <div
                            className="h-full bg-white transition-all"
                            style={{ width: `${subject.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <p className="text-zinc-500 text-sm font-light">Subject accuracy breakdown is private.</p>
              )}
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-light tracking-wide mb-8 text-white">Recent Activity</h3>
            {user.showActivityPublicly ? (
              <div className="space-y-1">
                {!recentActivity || recentActivity.length === 0 ? (
                  <p className="text-zinc-500 font-light text-sm">No recent activity.</p>
                ) : (
                  recentActivity.map((attempt) => (
                    <div
                      key={attempt.id}
                      className="flex items-start justify-between py-4 border-b border-white/[0.08]"
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="text-sm font-light text-zinc-200 truncate">
                          {attempt.subject || "Question Practice"}
                        </div>
                        <div className="text-xs font-light tracking-wider text-zinc-500 mt-1 uppercase">
                          {new Date(attempt.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <div
                          className={`text-xs tracking-widest uppercase font-light ${
                            attempt.isCorrect ? "text-white" : "text-zinc-500"
                          }`}
                        >
                          {attempt.isCorrect ? "Correct" : "Incorrect"}
                        </div>
                        <div className="text-xs font-light tracking-widest text-zinc-600 tabular-nums">
                          {attempt.timeTaken}s
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <p className="text-zinc-500 text-sm font-light">Recent activity is private.</p>
            )}
          </div>
        </div>
      </main>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-5 py-2.5 rounded-full backdrop-blur-xl border text-xs font-medium tracking-wide shadow-2xl ${
            toast.type === "error"
              ? "bg-rose-950/90 border-rose-500/30 text-rose-200"
              : "bg-zinc-900/95 border-white/15 text-zinc-100"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
