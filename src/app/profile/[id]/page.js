"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";

import { LEAGUE_COLORS } from "@/lib/constants";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function PublicProfilePage() {
  const { id } = useParams();
  const { data: session, status } = useSession();
  const router = useRouter();
  const { navigateWithTransition } = useTransitionContext();

  const [profileData, setProfileData] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    
    fetch(`/api/user/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setProfileData(data);
          setIsFollowing(data.isFollowing);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
      });
  }, [id, status]);

  const toggleFollow = async () => {
    if (status !== "authenticated") {
      alert("Please sign in to follow users.");
      return;
    }
    
    // Optimistic update
    setIsFollowing(!isFollowing);
    setProfileData(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        followersCount: prev.stats.followersCount + (isFollowing ? -1 : 1)
      }
    }));
    
    try {
      const res = await fetch("/api/friends/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: id, action: isFollowing ? "unfollow" : "follow" })
      });
      
      if (!res.ok) {
        // Revert on error
        setIsFollowing(isFollowing);
        setProfileData(prev => ({
          ...prev,
          stats: {
            ...prev.stats,
            followersCount: prev.stats.followersCount + (isFollowing ? 1 : -1)
          }
        }));
      }
    } catch (e) {
      console.error(e);
      // Revert on error
      setIsFollowing(isFollowing);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
        <div className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')" }} />
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!profileData?.user) {
    return (
      <div className="min-h-screen bg-transparent text-white flex flex-col items-center justify-center relative z-0 p-6">
        <div className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')" }} />
        <h1 className="text-2xl font-light tracking-wide mb-4">User not found</h1>
        <Link href="/" onClick={(e) => { e.preventDefault(); navigateWithTransition("/"); }} className="px-6 py-2.5 bg-white text-black rounded-xl text-xs uppercase tracking-[0.15em] font-medium hover:bg-zinc-200 transition">Back to Jamphy</Link>
      </div>
    );
  }

  const { user, stats, heatmap, breakdown, recentActivity } = profileData;

  // Don't show public profile if viewing own profile, redirect to /profile
  if (session?.user?.id === user.id) {
    router.replace("/profile");
    return null;
  }

  const hasStats = stats.totalQuestions !== undefined;
  const hasStreak = stats.currentStreak !== undefined;

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      <div className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')" }} />
      {/* Navbar */}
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
              <Image src="/jamphy2sized.png" alt="Jamphy" width={148} height={40} className="h-auto w-24 sm:w-32 object-contain shrink-0" priority />
            </Link>
            <span className="h-4 w-px bg-white/15 hidden sm:block" />
            <span className="font-light tracking-[0.2em] text-xs uppercase text-zinc-400 hidden sm:block">
              Profile
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <InlineLofiPlayer />
            <UserMenu session={session} />
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* HERO SECTION — Matches /profile minimalist hairline aesthetic */}
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-10 border-b border-white/10 pb-12 break-words">
          <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border border-white/15 bg-black/40 backdrop-blur-md flex items-center justify-center text-4xl font-light shrink-0">
            {user.image ? (
              <Image src={user.image} alt={user.name} fill className="object-cover" sizes="128px" />
            ) : (
              <span className="text-zinc-200">{user.name?.[0]?.toUpperCase() || "U"}</span>
            )}
          </div>

          <div className="relative z-10 flex-1 flex flex-col items-center md:items-start text-center md:text-left gap-2 w-full min-w-0">
            <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white truncate max-w-full">
              {user.name}
            </h1>
            <div
              className="text-xs font-medium uppercase tracking-[0.2em]"
              style={{ color: LEAGUE_COLORS[user.currentLeague] || "#a1a1aa" }}
            >
              {user.currentLeague} League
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

          <div className="relative z-10 shrink-0">
            <button
              type="button"
              onClick={toggleFollow}
              className={`px-7 py-2.5 rounded-xl text-xs uppercase tracking-[0.16em] font-medium transition cursor-pointer ${
                isFollowing
                  ? "bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] text-zinc-200"
                  : "bg-white text-black hover:bg-zinc-200"
              }`}
            >
              {isFollowing ? "Following ✓" : "Follow"}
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
              <h3 className="text-xl font-light tracking-wide mb-6 text-white">
                Activity Calendar
              </h3>
              {user.showHeatmapPublicly ? (
                <>
                  <div className="overflow-x-auto max-w-full pb-2">
                    <div className="grid grid-rows-7 grid-flow-col gap-1.5 w-fit">
                      {Array.from({ length: 91 }).map((_, i) => {
                        const d = new Date();
                        d.setDate(d.getDate() - (90 - i));
                        const dStr = d.toISOString().split("T")[0];
                        const entry = heatmap?.find((h) => h.date === dStr);
                        const count = entry ? entry.count : 0;

                        let bgClass = "bg-white/[0.04] border border-white/[0.06]";
                        if (count > 0 && count <= 5) bgClass = "bg-white/25 border border-white/25";
                        else if (count > 5 && count <= 15) bgClass = "bg-white/55 border border-white/55";
                        else if (count > 15) bgClass = "bg-white border border-white shadow-[0_0_8px_rgba(255,255,255,0.3)]";

                        return (
                          <div
                            key={i}
                            title={`${dStr}: ${count} questions`}
                            className={`w-[11px] h-[11px] rounded-[2px] ${bgClass}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-5 text-xs text-zinc-500 font-light tracking-widest uppercase justify-end">
                    <span>Less</span>
                    <div className="w-[11px] h-[11px] rounded-[2px] bg-white/[0.04] border border-white/[0.06]" />
                    <div className="w-[11px] h-[11px] rounded-[2px] bg-white/25 border border-white/25" />
                    <div className="w-[11px] h-[11px] rounded-[2px] bg-white/55 border border-white/55" />
                    <div className="w-[11px] h-[11px] rounded-[2px] bg-white border border-white" />
                    <span>More</span>
                  </div>
                </>
              ) : (
                <p className="text-zinc-500 text-sm font-light">Activity calendar is private.</p>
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
    </div>
  );
}
