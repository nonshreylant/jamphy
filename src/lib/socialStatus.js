/**
 * Pure relationship state helpers for Jamphy's follow/friends layer.
 * Uses the existing one-way Follow model where mutual follow === Friends.
 */

export const RELATIONSHIP_STATES = Object.freeze({
  SELF: "SELF",
  NONE: "NONE",
  FOLLOWING: "FOLLOWING",
  FOLLOWS_YOU: "FOLLOWS_YOU",
  MUTUAL: "MUTUAL",
});

export function getRelationshipState({
  isSelf = false,
  isFollowing = false,
  isFollowedBy = false,
} = {}) {
  if (isSelf) return RELATIONSHIP_STATES.SELF;
  if (isFollowing && isFollowedBy) return RELATIONSHIP_STATES.MUTUAL;
  if (isFollowing) return RELATIONSHIP_STATES.FOLLOWING;
  if (isFollowedBy) return RELATIONSHIP_STATES.FOLLOWS_YOU;
  return RELATIONSHIP_STATES.NONE;
}

export function getRelationshipLabel(state) {
  switch (state) {
    case RELATIONSHIP_STATES.MUTUAL:
      return "Friends";
    case RELATIONSHIP_STATES.FOLLOWING:
      return "Following";
    case RELATIONSHIP_STATES.FOLLOWS_YOU:
      return "Follow Back";
    case RELATIONSHIP_STATES.NONE:
      return "Follow";
    default:
      return "";
  }
}

export function validateFollowAction({
  actorId,
  targetUserId,
  action,
  targetExists = true,
  targetIsBlocked = false,
}) {
  if (!actorId) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  if (!targetUserId || typeof targetUserId !== "string") {
    return { ok: false, status: 400, error: "Missing targetUserId" };
  }
  if (!["follow", "unfollow", "remove_follower"].includes(action)) {
    return { ok: false, status: 400, error: "Invalid action" };
  }
  if (actorId === targetUserId) {
    return { ok: false, status: 400, error: "Cannot perform this action on yourself" };
  }
  if (action === "follow" && (!targetExists || targetIsBlocked)) {
    return { ok: false, status: 404, error: "User not found" };
  }
  return { ok: true };
}

export function applyOptimisticFollowState(currentState, action) {
  if (action === "follow") {
    if (currentState === RELATIONSHIP_STATES.FOLLOWS_YOU) {
      return RELATIONSHIP_STATES.MUTUAL;
    }
    if (currentState === RELATIONSHIP_STATES.NONE) {
      return RELATIONSHIP_STATES.FOLLOWING;
    }
    return currentState;
  }

  if (action === "unfollow") {
    if (currentState === RELATIONSHIP_STATES.MUTUAL) {
      return RELATIONSHIP_STATES.FOLLOWS_YOU;
    }
    if (currentState === RELATIONSHIP_STATES.FOLLOWING) {
      return RELATIONSHIP_STATES.NONE;
    }
    return currentState;
  }

  if (action === "remove_follower") {
    if (currentState === RELATIONSHIP_STATES.MUTUAL) {
      return RELATIONSHIP_STATES.FOLLOWING;
    }
    if (currentState === RELATIONSHIP_STATES.FOLLOWS_YOU) {
      return RELATIONSHIP_STATES.NONE;
    }
    return currentState;
  }

  return currentState;
}
