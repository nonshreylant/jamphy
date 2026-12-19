"use client";

import { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { LEAGUE_COLORS } from "@/lib/constants";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function FriendsPage() {
  const { data: session, status } = useSession();
  const { navigateWithTransition } = useTransitionContext();
  const [friends, setFriends] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/friends/list")
        .then((res) => res.json())
        .then((data) => {
          setFriends(data.friends || []);
          setIsLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setIsLoading(false);
        });
    } else if (status === "unauthenticated") {
      setIsLoading(false);
    }
  }, [status]);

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

  if (status === "loading" || isLoading) {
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
                Sign in with Google to follow other aspirants and track daily study streaks.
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10">
        <header className="border-b border-white/10 pb-8 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500">
            Study Circle
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">Friends</h1>
          <p className="text-sm font-light text-zinc-400">
            Follow other IIT JAM Physics aspirants and stay consistent together.
          </p>
        </header>

        {friends.length === 0 ? (
          <div className="text-center py-16 px-6 bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl space-y-3">
            <h3 className="text-xl font-light tracking-wide text-white">No friends followed yet</h3>
            <p className="text-sm font-light text-zinc-400 max-w-sm mx-auto">
              Search and follow aspirants from the Questions page to compare daily progress and streaks.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {friends.map((friend, index) => (
              <div
                key={friend.id}
                className="bg-black/45 backdrop-blur-xl border border-white/[0.08] hover:border-white/20 rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-5 transition"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="text-xs font-light text-zinc-500 w-6 text-center tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-zinc-900 border border-white/10 relative shrink-0">
                    {friend.image ? (
                      <Image src={friend.image} alt={friend.name} fill className="object-cover" sizes="48px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-lg font-light text-zinc-300">
                        {friend.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/profile/${friend.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateWithTransition(`/profile/${friend.id}`);
                      }}
                      className="font-normal text-base text-white hover:text-zinc-300 transition truncate block"
                    >
                      {friend.name}
                    </Link>
                    <div
                      className="text-xs font-light mt-0.5"
                      style={{ color: LEAGUE_COLORS[friend.league] || "#a1a1aa" }}
                    >
                      {friend.league} League
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 sm:gap-8 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] tabular-nums">
                  <div className="text-center">
                    <div className="text-lg font-light text-white">{friend.streak} d</div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-[0.16em] mt-0.5">
                      Streak
                    </div>
                  </div>

                  <div className="w-px h-7 bg-white/10" />

                  <div className="text-center">
                    <div className="text-lg font-light text-white">{friend.todayTotal}</div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-[0.16em] mt-0.5">
                      Today
                    </div>
                  </div>

                  <div className="w-px h-7 bg-white/10" />

                  <div className="text-center">
                    <div
                      className={`text-lg font-light ${
                        friend.accuracy >= 80
                          ? "text-emerald-400"
                          : friend.accuracy >= 50
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {friend.accuracy}%
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-[0.16em] mt-0.5">
                      Accuracy
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
