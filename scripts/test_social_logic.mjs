import assert from "node:assert/strict";
import {
  RELATIONSHIP_STATES,
  getRelationshipState,
  getRelationshipLabel,
  validateFollowAction,
  applyOptimisticFollowState,
} from "../src/lib/socialStatus.js";
import {
  buildHeatmapMap,
  computeCurrentStreak,
  getPrevDateStr,
} from "../src/lib/streak.js";

// --- Relationship state derivation ---
assert.equal(getRelationshipState({ isSelf: true, isFollowing: true, isFollowedBy: true }), RELATIONSHIP_STATES.SELF);
assert.equal(getRelationshipState({ isFollowing: false, isFollowedBy: false }), RELATIONSHIP_STATES.NONE);
assert.equal(getRelationshipState({ isFollowing: true, isFollowedBy: false }), RELATIONSHIP_STATES.FOLLOWING);
assert.equal(getRelationshipState({ isFollowing: false, isFollowedBy: true }), RELATIONSHIP_STATES.FOLLOWS_YOU);
assert.equal(getRelationshipState({ isFollowing: true, isFollowedBy: true }), RELATIONSHIP_STATES.MUTUAL);

assert.equal(getRelationshipLabel(RELATIONSHIP_STATES.NONE), "Follow");
assert.equal(getRelationshipLabel(RELATIONSHIP_STATES.FOLLOWS_YOU), "Follow Back");
assert.equal(getRelationshipLabel(RELATIONSHIP_STATES.FOLLOWING), "Following");
assert.equal(getRelationshipLabel(RELATIONSHIP_STATES.MUTUAL), "Friends");
assert.equal(getRelationshipLabel(RELATIONSHIP_STATES.SELF), "");

// --- Authorization & validation rules ---
assert.equal(validateFollowAction({ actorId: null, targetUserId: "u2", action: "follow" }).status, 401);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "u1", action: "follow" }).status, 400);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "", action: "follow" }).status, 400);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "u2", action: "hack" }).status, 400);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "u2", action: "follow", targetExists: false }).status, 404);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "u2", action: "follow", targetIsBlocked: true }).status, 404);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "u2", action: "follow" }).ok, true);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "u2", action: "unfollow" }).ok, true);
assert.equal(validateFollowAction({ actorId: "u1", targetUserId: "u2", action: "remove_follower" }).ok, true);

// --- Optimistic state transitions ---
assert.equal(applyOptimisticFollowState(RELATIONSHIP_STATES.NONE, "follow"), RELATIONSHIP_STATES.FOLLOWING);
assert.equal(applyOptimisticFollowState(RELATIONSHIP_STATES.FOLLOWS_YOU, "follow"), RELATIONSHIP_STATES.MUTUAL);
assert.equal(applyOptimisticFollowState(RELATIONSHIP_STATES.FOLLOWING, "unfollow"), RELATIONSHIP_STATES.NONE);
assert.equal(applyOptimisticFollowState(RELATIONSHIP_STATES.MUTUAL, "unfollow"), RELATIONSHIP_STATES.FOLLOWS_YOU);
assert.equal(applyOptimisticFollowState(RELATIONSHIP_STATES.MUTUAL, "remove_follower"), RELATIONSHIP_STATES.FOLLOWING);
assert.equal(applyOptimisticFollowState(RELATIONSHIP_STATES.FOLLOWS_YOU, "remove_follower"), RELATIONSHIP_STATES.NONE);

// --- IST streak calculations ---
assert.equal(getPrevDateStr("2026-01-01"), "2025-12-31");

// Fixed reference: 2026-12-30 12:00 IST (06:30 UTC)
const now = new Date("2026-12-30T06:30:00Z");
const mapTodayAnd2Prev = buildHeatmapMap([
  { createdAt: "2026-12-30T01:00:00Z" }, // Dec 30 IST
  { createdAt: "2026-12-29T18:00:00Z" }, // Dec 29 23:30 IST
  { createdAt: "2026-12-28T05:00:00Z" }, // Dec 28 IST
]);
assert.equal(computeCurrentStreak(mapTodayAnd2Prev, now), 3);

// Streak ending yesterday still counts
const mapYesterday = buildHeatmapMap([
  { createdAt: "2026-12-29T10:00:00Z" },
  { createdAt: "2026-12-28T10:00:00Z" },
]);
assert.equal(computeCurrentStreak(mapYesterday, now), 2);

// Gap of 2 days breaks streak
const mapBroken = buildHeatmapMap([
  { createdAt: "2026-12-28T10:00:00Z" },
]);
assert.equal(computeCurrentStreak(mapBroken, now), 0);

console.log("All social logic and IST streak unit tests passed.");
