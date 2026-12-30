"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";

import EditProfileModal from "@/components/EditProfileModal";
import ActivityCalendar from "@/components/ActivityCalendar";
import { useTransitionContext } from "@/components/TransitionProvider";
import { usePro } from "@/components/ProProvider";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const { isPro, isPaywallEnabled, openUpgradeModal } = usePro();
  const router = useRouter();
  const { navigateWithTransition } = useTransitionContext();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyProfileLink = async () => {
    if (!session?.user?.id || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/profile/${session.user.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt("Copy your profile link:", shareUrl);
    }
  };
  const fetcher = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load profile stats");
    return res.json();
  };
  const { data: profileData, error, isLoading } = useSWR(
    status === "authenticated" ? "/api/profile/stats" : null,
    fetcher,
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
        <div className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('/bgpicdarker.png')" }} />
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  if (status === "unauthenticated" || !session) return null;

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans">
      <div className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('/bgpicdarker.png')" }} />
      {/* Navbar */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/");
              }}
              className="shrink-0"
            >
              <Image src="/jamphy2sized.png" alt="Logo" width={148} height={40} className="h-auto w-32 object-contain shrink-0" priority />
            </Link>
            <span className="font-light tracking-widest text-sm uppercase text-zinc-500 hidden sm:block">
              Profile
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <InlineLofiPlayer />
            <UserMenu session={session} />
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-16">
        
        {/* HERO CARD */}
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-10 border-b border-zinc-800 pb-12 break-words">
          
          <div className="relative z-10 w-32 h-32 rounded-full overflow-hidden border border-zinc-700 bg-black/40 backdrop-blur-md flex items-center justify-center text-4xl font-light shrink-0">
            {session.user.image ? (
              <Image src={session.user.image} alt={session.user.name} fill className="object-cover" sizes="96px" />
            ) : (
              session.user.name ? session.user.name[0].toUpperCase() : "U"
            )}
          </div>
          
          <div className="relative z-10 flex-1 flex flex-col items-center md:items-start text-center md:text-left gap-2 w-full">
            <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
              <h1 className="text-4xl font-light tracking-wide truncate max-w-full">{session.user.name}</h1>
              {isPaywallEnabled && (
                isPro ? (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                    Pro Member
                  </span>
                ) : (
                  <button
                    onClick={() => openUpgradeModal()}
                    className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-amber-300 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    Upgrade to Pro · ₹499
                  </button>
                )
              )}
            </div>
            <p className="text-zinc-500 font-light tracking-wider truncate w-full max-w-full">{session.user.email}</p>
            {profileData?.stats && (
              <div className="flex items-center flex-wrap justify-center md:justify-start gap-4 sm:gap-5 text-sm font-light mt-2 tabular-nums">
                <Link
                  href="/friends?tab=friends"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/friends?tab=friends");
                  }}
                  className="text-zinc-400 hover:text-white transition"
                >
                  <span className="text-white font-normal text-lg">{profileData.stats.friendsCount ?? 0}</span> Friends
                </Link>
                <Link
                  href="/friends?tab=followers"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/friends?tab=followers");
                  }}
                  className="text-zinc-400 hover:text-white transition"
                >
                  <span className="text-white font-normal text-lg">{profileData.stats.followersCount}</span> Followers
                </Link>
                <Link
                  href="/friends?tab=following"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/friends?tab=following");
                  }}
                  className="text-zinc-400 hover:text-white transition"
                >
                  <span className="text-white font-normal text-lg">{profileData.stats.followingCount}</span> Following
                </Link>
              </div>
            )}
          </div>
          
          <div className="relative z-10 mt-6 md:mt-0 shrink-0 flex flex-col sm:flex-row md:flex-col items-center md:items-end gap-3">
            <div className="flex items-center gap-2">
              <Link
                href="/friends?tab=find"
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition("/friends?tab=find");
                }}
                className="px-4 py-2 rounded-xl bg-white text-black text-xs uppercase tracking-[0.14em] font-medium hover:bg-zinc-200 transition whitespace-nowrap"
              >
                Find Friends
              </Link>
              <button
                type="button"
                onClick={handleCopyProfileLink}
                className="px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] text-zinc-200 text-xs uppercase tracking-[0.14em] font-medium transition cursor-pointer whitespace-nowrap"
              >
                {copiedLink ? "Copied ✓" : "Share Link"}
              </button>
            </div>
            <button 
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="text-xs font-light tracking-widest text-zinc-400 uppercase hover:text-white transition border-b border-transparent hover:border-white pb-1 cursor-pointer"
            >
              Edit Profile
            </button>
          </div>
        </div>

        {isLoading && !profileData && (
          <div className="space-y-12 animate-pulse">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="border-b border-white/10 pb-4 space-y-2.5">
                  <div className="h-3 w-24 rounded bg-white/10" />
                  <div className="h-8 w-16 rounded bg-white/10" />
                </div>
              ))}
            </div>
            <div className="h-36 rounded-2xl bg-white/[0.04] border border-white/[0.07]" />
          </div>
        )}

        {error && !profileData && (
          <div className="py-10 text-center text-sm font-light text-zinc-400">
            Could not load stats right now. Please refresh in a moment.
          </div>
        )}

        {profileData?.stats && (
          <>
            {/* STATS ROW */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="flex flex-col items-start border-b border-zinc-800 pb-4">
                <div className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em] mb-2">Total Questions</div>
                <div className="text-3xl font-light text-white">{profileData.stats.totalQuestions}</div>
              </div>
              <div className="flex flex-col items-start border-b border-zinc-800 pb-4">
                <div className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em] mb-2">Correct</div>
                <div className="text-3xl font-light text-white">{profileData.stats.totalCorrect}</div>
              </div>
              <div className="flex flex-col items-start border-b border-zinc-800 pb-4">
                <div className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em] mb-2">Accuracy</div>
                <div className="text-3xl font-light text-white">{profileData.stats.accuracy}%</div>
              </div>
              <div className="flex flex-col items-start border-b border-zinc-800 pb-4">
                <div className="text-zinc-500 text-xs font-medium uppercase tracking-[0.2em] mb-2">Streak</div>
                <div className="text-3xl font-light text-white">{profileData.stats.currentStreak} d</div>
              </div>
            </div>

            {/* TWO COLUMNS: Heatmap + Subjects on Left, Recent Activity on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              <div className="lg:col-span-2 space-y-12">
                {/* CALENDAR HEATMAP */}
                <div className="border-b border-zinc-800 pb-10 sm:pb-12">
                  <ActivityCalendar heatmap={profileData.heatmap} />
                </div>

                {/* SUBJECT BREAKDOWN */}
                <div className="border-b border-zinc-800 pb-12">
                  <h3 className="text-xl font-light tracking-wide mb-8">Subject Accuracy</h3>
                  <div className="space-y-4">
                    {profileData.breakdown.length === 0 ? (
                      <p className="text-zinc-500 italic">No subject data yet.</p>
                    ) : (
                      profileData.breakdown.map((subject, idx) => (
                        <div key={idx} className="mb-4">
                          <div className="flex justify-between text-xs tracking-wider uppercase font-light text-zinc-400 mb-2">
                            <span>{subject.subject || "Mixed"}</span>
                            <span>{subject.accuracy}% ({subject.correct}/{subject.total})</span>
                          </div>
                          <div className="h-[2px] bg-zinc-900 overflow-hidden w-full">
                            <div 
                              className="h-full bg-white transition-all"
                              style={{ width: `${subject.accuracy}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* RECENT ACTIVITY */}
              <div className="lg:col-span-1">
                <div className="border-b lg:border-b-0 border-zinc-800 pb-12 h-full">
                  <h3 className="text-xl font-light tracking-wide mb-8">Recent Activity</h3>
                  <div className="space-y-4">
                    {profileData.recentActivity.length === 0 ? (
                      <p className="text-zinc-500 italic">No recent activity.</p>
                    ) : (
                      profileData.recentActivity.map((attempt) => (
                        <div key={attempt.id} className="flex items-start justify-between py-4 border-b border-zinc-800/50 group">
                          <div className="flex-1 min-w-0 pr-4">
                            <div className="text-sm font-light text-zinc-200 truncate group-hover:text-white transition">
                              {attempt.subject || "Question Practice"}
                            </div>
                            <div className="text-xs font-light tracking-wider text-zinc-500 mt-1 uppercase">
                              {new Date(attempt.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <div className={`text-xs tracking-widest uppercase font-light ${attempt.isCorrect ? "text-white" : "text-zinc-500"}`}>
                              {attempt.isCorrect ? "Correct" : "Incorrect"}
                            </div>
                            <div className="text-xs font-light tracking-widest text-zinc-600">
                              {attempt.timeTaken}s
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {isEditModalOpen && <EditProfileModal onClose={() => setIsEditModalOpen(false)} />}
    </div>
  );
}
