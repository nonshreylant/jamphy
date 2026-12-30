"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSession, signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import RelationshipButton from "@/components/social/RelationshipButton";
import UserSearchPanel from "@/components/social/UserSearchPanel";
import { LEAGUE_COLORS } from "@/lib/constants";
import { useTransitionContext } from "@/components/TransitionProvider";

const TABS = [
  { id: "friends", label: "Friends" },
  { id: "following", label: "Following" },
  { id: "followers", label: "Followers" },
  { id: "find", label: "Find Friends" },
];

function FriendsContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { navigateWithTransition } = useTransitionContext();

  const rawTab = searchParams.get("tab") || "friends";
  const activeTab = TABS.some((t) => t.id === rawTab) ? rawTab : "friends";

  const [friends, setFriends] = useState([]);
  const [counts, setCounts] = useState({ friends: 0, following: 0, followers: 0 });
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  const fetchList = useCallback(async (tabName, nextOffset = 0, append = false) => {
    const apiTab = tabName === "find" ? "friends" : tabName;
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
      setError("");
    }

    try {
      const params = new URLSearchParams({
        tab: apiTab,
        limit: "20",
        offset: String(nextOffset),
      });
      const res = await fetch(`/api/friends/list?${params.toString()}`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Could not load your study circle right now.");
        if (!append) setFriends([]);
        return;
      }

      if (data.counts) {
        setCounts(data.counts);
      }

      if (tabName !== "find") {
        const incoming = Array.isArray(data.friends) ? data.friends : [];
        setFriends((prev) => (append ? [...prev, ...incoming] : incoming));
        setHasMore(Boolean(data.hasMore));
        setOffset(nextOffset + incoming.length);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
      if (!append) setFriends([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    const timer = setTimeout(() => {
      fetchList(activeTab, 0, false);
    }, 0);
    return () => clearTimeout(timer);
  }, [status, activeTab, fetchList]);

  const handleSelectTab = (tabId) => {
    router.replace(`/friends?tab=${tabId}`, { scroll: false });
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
            Friends
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            href="/profile"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/profile");
            }}
            className="text-xs font-light tracking-wider uppercase text-zinc-400 hover:text-white transition hidden md:inline"
          >
            Profile
          </Link>
          <InlineLofiPlayer />
          <UserMenu session={session} />
        </div>
      </div>
    </nav>
  );

  if (status === "loading") {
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
              <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">Study Circle</p>
              <h1 className="text-2xl font-light tracking-wide text-white">Friends</h1>
              <p className="text-sm font-light text-zinc-400">
                Sign in with Google to find aspirants, follow friends, and track daily study streaks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/friends" })}
              className="w-full py-3 rounded-xl bg-white text-black font-medium text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      {backdrop}
      {navbar}

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-8">
        <header className="border-b border-white/10 pb-6 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500">
            Study Circle
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">Friends</h1>
          <p className="text-sm font-light text-zinc-400">
            Connect with IIT JAM Physics aspirants and stay consistent together.
          </p>
        </header>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Friends navigation"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar border-b border-white/10"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const count = tab.id !== "find" ? counts[tab.id] : null;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.id)}
                className={`pb-3 text-xs tracking-[0.12em] uppercase whitespace-nowrap border-b-2 transition cursor-pointer shrink-0 ${
                  isActive
                    ? "text-white border-white font-medium"
                    : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
                }`}
              >
                {tab.label}
                {typeof count === "number" && (
                  <span className="ml-1.5 text-[11px] text-zinc-500 tabular-nums">
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Find Friends Tab */}
        {activeTab === "find" ? (
          <UserSearchPanel
            onRelationshipChanged={() => fetchList("find", 0, false)}
            onToast={showToast}
          />
        ) : isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-black/45 border border-white/[0.08] p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 rounded-full bg-white/10 shrink-0" />
                  <div className="space-y-2 flex-1 max-w-[180px]">
                    <div className="h-4 rounded bg-white/10 w-3/4" />
                    <div className="h-3 rounded bg-white/10 w-1/2" />
                  </div>
                </div>
                <div className="h-9 w-28 rounded-xl bg-white/10" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 px-6 bg-black/45 border border-rose-500/20 rounded-2xl text-sm font-light text-rose-300 space-y-3">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => fetchList(activeTab, 0, false)}
              className="px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs uppercase tracking-[0.14em] text-zinc-200 hover:bg-white/[0.12] transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : friends.length === 0 ? (
          <div className="text-center py-16 px-6 bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl space-y-4">
            <h3 className="text-xl font-light tracking-wide text-white">
              {activeTab === "friends"
                ? "No mutual friends yet"
                : activeTab === "following"
                ? "Not following anyone yet"
                : "No followers yet"}
            </h3>
            <p className="text-sm font-light text-zinc-400 max-w-sm mx-auto">
              {activeTab === "friends"
                ? "When you and another aspirant follow each other, they appear here with live streaks."
                : activeTab === "following"
                ? "Search for aspirants to follow their daily progress and streaks."
                : "Share your profile link with study partners so they can follow you."}
            </p>
            <button
              type="button"
              onClick={() => handleSelectTab("find")}
              className="px-6 py-2.5 rounded-xl bg-white text-black text-xs uppercase tracking-[0.15em] font-medium hover:bg-zinc-200 transition cursor-pointer"
            >
              Find Friends
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {friends.map((friend, index) => (
              <div
                key={friend.id}
                className="bg-black/45 backdrop-blur-xl border border-white/[0.08] hover:border-white/20 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 transition"
              >
                <div className="flex items-center justify-between gap-3">
                  <Link
                    href={`/profile/${friend.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateWithTransition(`/profile/${friend.id}`);
                    }}
                    className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 group"
                  >
                    <div className="text-xs font-light text-zinc-500 w-5 text-center tabular-nums hidden sm:block">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-zinc-900 border border-white/10 relative shrink-0">
                      {friend.image ? (
                        <Image
                          src={friend.image}
                          alt={friend.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg font-light text-zinc-300">
                          {friend.name?.[0]?.toUpperCase() || "U"}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-normal text-sm sm:text-base text-white group-hover:text-zinc-300 transition truncate">
                        {friend.name}
                      </div>
                      <div className="flex items-center gap-2 text-xs font-light mt-0.5 truncate">
                        {friend.username && (
                          <span className="text-zinc-500 truncate">@{friend.username}</span>
                        )}
                        <span
                          className="shrink-0"
                          style={{ color: LEAGUE_COLORS[friend.league] || "#a1a1aa" }}
                        >
                          {friend.league} League
                        </span>
                      </div>
                    </div>
                  </Link>

                  <RelationshipButton
                    targetUserId={friend.id}
                    initialState={friend.relationshipState}
                    size="sm"
                    confirmUnfollow={activeTab !== "followers"}
                    onError={(msg) => showToast(msg, "error")}
                    onStateChange={({ confirmed }) => {
                      if (confirmed) {
                        fetchList(activeTab, 0, false);
                      }
                    }}
                  />
                </div>

                {/* Stats strip (respects privacy flags) */}
                <div className="flex items-center justify-between gap-4 sm:gap-8 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] tabular-nums">
                  <div className="text-center flex-1">
                    <div className="text-base sm:text-lg font-light text-white">
                      {friend.streak === null ? "—" : `${friend.streak} d`}
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-[0.16em] mt-0.5">
                      Streak
                    </div>
                  </div>

                  <div className="w-px h-7 bg-white/10" />

                  <div className="text-center flex-1">
                    <div className="text-base sm:text-lg font-light text-white">
                      {friend.todayTotal === null ? "—" : friend.todayTotal}
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-[0.16em] mt-0.5">
                      Today
                    </div>
                  </div>

                  <div className="w-px h-7 bg-white/10" />

                  <div className="text-center flex-1">
                    <div
                      className={`text-base sm:text-lg font-light ${
                        friend.accuracy === null
                          ? "text-zinc-500"
                          : friend.accuracy >= 80
                          ? "text-emerald-400"
                          : friend.accuracy >= 50
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {friend.accuracy === null ? "—" : `${friend.accuracy}%`}
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-[0.16em] mt-0.5">
                      Accuracy
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => fetchList(activeTab, offset, true)}
                  disabled={isLoadingMore}
                  className="px-6 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs uppercase tracking-[0.15em] text-zinc-200 transition cursor-pointer disabled:opacity-50"
                >
                  {isLoadingMore ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
          </div>
        )}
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

export default function FriendsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      }
    >
      <FriendsContent />
    </Suspense>
  );
}
