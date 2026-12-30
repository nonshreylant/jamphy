"use client";

import { useState } from "react";
import {
  RELATIONSHIP_STATES,
  getRelationshipLabel,
  applyOptimisticFollowState,
} from "@/lib/socialStatus";

export default function RelationshipButton({
  targetUserId,
  initialState = RELATIONSHIP_STATES.NONE,
  isAuthenticated = true,
  confirmUnfollow = false,
  size = "md",
  onStateChange = null,
  onUnauthenticated = null,
  onError = null,
}) {
  const [prevInitial, setPrevInitial] = useState(initialState);
  const [state, setState] = useState(initialState);
  const [isPending, setIsPending] = useState(false);

  if (initialState !== prevInitial) {
    setPrevInitial(initialState);
    setState(initialState);
  }

  if (state === RELATIONSHIP_STATES.SELF) return null;

  const isFollowing =
    state === RELATIONSHIP_STATES.FOLLOWING ||
    state === RELATIONSHIP_STATES.MUTUAL;

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      onUnauthenticated?.();
      return;
    }

    if (isPending) return;

    const action = isFollowing ? "unfollow" : "follow";

    if (action === "unfollow" && confirmUnfollow) {
      const ok = window.confirm(
        state === RELATIONSHIP_STATES.MUTUAL
          ? "Remove from friends? You will stop following each other's mutual status."
          : "Unfollow this user?"
      );
      if (!ok) return;
    }

    const prevState = state;
    const optimisticState = applyOptimisticFollowState(prevState, action);

    setState(optimisticState);
    setIsPending(true);
    onStateChange?.({ state: optimisticState, action, optimistic: true });

    try {
      const res = await fetch("/api/friends/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId, action }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setState(prevState);
        onStateChange?.({ state: prevState, action, reverted: true });
        onError?.(data.error || "Could not update relationship. Please try again.");
        return;
      }

      if (data.relationshipState) {
        setState(data.relationshipState);
        onStateChange?.({
          state: data.relationshipState,
          followersCount: data.followersCount,
          action,
          confirmed: true,
        });
      }
    } catch {
      setState(prevState);
      onStateChange?.({ state: prevState, action, reverted: true });
      onError?.("Network error. Please check your connection and try again.");
    } finally {
      setIsPending(false);
    }
  };

  const label = getRelationshipLabel(state);
  const sizeClass =
    size === "sm"
      ? "px-3.5 py-1.5 text-[11px] tracking-[0.14em]"
      : "px-6 py-2.5 text-xs tracking-[0.16em]";

  let styleClass = "bg-white text-black hover:bg-zinc-200 border border-transparent";
  if (state === RELATIONSHIP_STATES.MUTUAL) {
    styleClass =
      "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20";
  } else if (state === RELATIONSHIP_STATES.FOLLOWING) {
    styleClass =
      "bg-white/[0.06] border border-white/15 text-zinc-200 hover:bg-white/[0.12]";
  } else if (state === RELATIONSHIP_STATES.FOLLOWS_YOU) {
    styleClass =
      "bg-white text-black hover:bg-zinc-200 border border-white";
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={isFollowing}
      aria-label={isFollowing ? `Unfollow (${label})` : label}
      className={`rounded-xl uppercase font-medium transition cursor-pointer shrink-0 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-white/40 ${sizeClass} ${styleClass}`}
    >
      {label}
      {isFollowing && " ✓"}
    </button>
  );
}
