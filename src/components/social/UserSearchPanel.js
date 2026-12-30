"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import RelationshipButton from "./RelationshipButton";
import { LEAGUE_COLORS } from "@/lib/constants";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function UserSearchPanel({
  onRelationshipChanged = null,
  onToast = null,
}) {
  const { navigateWithTransition } = useTransitionContext();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const fetchUsers = useCallback(async (term, nextOffset = 0, append = false) => {
    const trimmed = term.trim();
    if (!trimmed) {
      setResults([]);
      setHasMore(false);
      setError("");
      setIsLoading(false);
      return;
    }

    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
      setError("");
    }

    try {
      const params = new URLSearchParams({
        q: trimmed,
        limit: "10",
        offset: String(nextOffset),
      });
      const res = await fetch(`/api/users/search?${params.toString()}`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Could not search users right now.");
        if (!append) setResults([]);
        return;
      }

      const incoming = Array.isArray(data.users) ? data.users : [];
      setResults((prev) => (append ? [...prev, ...incoming] : incoming));
      setHasMore(Boolean(data.hasMore));
      setOffset(nextOffset + incoming.length);
    } catch {
      setError("Network error while searching. Please try again.");
      if (!append) setResults([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  // Debounced search (250ms)
  useEffect(() => {
    if (!query.trim()) return;

    const timer = setTimeout(() => {
      fetchUsers(query, 0, false);
    }, 250);

    return () => clearTimeout(timer);
  }, [query, fetchUsers]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (!val.trim()) {
      setResults([]);
      setHasMore(false);
      setError("");
      setIsLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      fetchUsers(query, offset, true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="relative">
        <label htmlFor="social-user-search" className="sr-only">
          Search aspirants by name or username
        </label>
        <input
          id="social-user-search"
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search aspirants by name or @username..."
          autoComplete="off"
          className="w-full rounded-2xl bg-black/50 backdrop-blur-xl border border-white/10 focus:border-white/30 px-4 py-3.5 text-sm font-light text-white placeholder-zinc-500 outline-none transition"
        />
        {query && (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white transition cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {!query.trim() && (
        <div className="text-center py-12 px-6 bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl space-y-2">
          <p className="text-sm font-light text-zinc-300">
            Find study partners on Jamphy
          </p>
          <p className="text-xs font-light text-zinc-500">
            Type a name or @username above to follow aspirants and view their public profile.
          </p>
        </div>
      )}

      {isLoading && (
        <div className="space-y-3 animate-pulse">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl bg-black/45 border border-white/[0.08] p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 flex-1">
                <div className="w-11 h-11 rounded-full bg-white/10 shrink-0" />
                <div className="space-y-2 flex-1 max-w-[180px]">
                  <div className="h-3.5 rounded bg-white/10 w-3/4" />
                  <div className="h-2.5 rounded bg-white/10 w-1/2" />
                </div>
              </div>
              <div className="h-8 w-24 rounded-xl bg-white/10" />
            </div>
          ))}
        </div>
      )}

      {error && !isLoading && (
        <div className="text-center py-8 px-6 bg-black/45 border border-rose-500/20 rounded-2xl text-sm font-light text-rose-300">
          {error}
        </div>
      )}

      {!isLoading && !error && query.trim() && results.length === 0 && (
        <div className="text-center py-12 px-6 bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl space-y-1.5">
          <p className="text-sm font-light text-zinc-200">
            No aspirants found for &ldquo;{query.trim()}&rdquo;
          </p>
          <p className="text-xs font-light text-zinc-500">
            Try a shorter name or check the spelling of the username.
          </p>
        </div>
      )}

      {!isLoading && results.length > 0 && (
        <div className="space-y-3">
          {results.map((user) => (
            <div
              key={user.id}
              className="bg-black/45 backdrop-blur-xl border border-white/[0.08] hover:border-white/20 rounded-2xl p-4 flex items-center justify-between gap-3 transition"
            >
              <Link
                href={`/profile/${user.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition(user.isSelf ? "/profile" : `/profile/${user.id}`);
                }}
                className="flex items-center gap-3.5 min-w-0 flex-1 group"
              >
                <div className="w-11 h-11 rounded-full overflow-hidden bg-zinc-900 border border-white/10 relative shrink-0">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name}
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-base font-light text-zinc-300">
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-normal text-white group-hover:text-zinc-300 transition truncate">
                    {user.name}
                    {user.isSelf && (
                      <span className="ml-2 text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                        You
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-light truncate">
                    {user.username && (
                      <span className="text-zinc-400 truncate">@{user.username}</span>
                    )}
                    <span
                      className="shrink-0"
                      style={{ color: LEAGUE_COLORS[user.currentLeague] || "#a1a1aa" }}
                    >
                      {user.currentLeague}
                    </span>
                  </div>
                </div>
              </Link>

              <RelationshipButton
                targetUserId={user.id}
                initialState={user.relationshipState}
                size="sm"
                confirmUnfollow={false}
                onError={(msg) => onToast?.(msg, "error")}
                onStateChange={({ state, confirmed }) => {
                  if (confirmed) {
                    setResults((prev) =>
                      prev.map((u) =>
                        u.id === user.id ? { ...u, relationshipState: state } : u
                      )
                    );
                    onRelationshipChanged?.();
                  }
                }}
              />
            </div>
          ))}

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="px-6 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs uppercase tracking-[0.15em] text-zinc-200 transition cursor-pointer disabled:opacity-50"
              >
                {isLoadingMore ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
