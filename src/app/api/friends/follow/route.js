import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { validateFollowAction, getRelationshipState } from "@/lib/socialStatus";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    const actorId = session?.user?.id;
    if (!actorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const targetUserId = typeof body.targetUserId === "string" ? body.targetUserId.trim() : "";
    const action = typeof body.action === "string" ? body.action.trim() : "";

    // Basic validation before DB lookup
    const initialCheck = validateFollowAction({ actorId, targetUserId, action });
    if (!initialCheck.ok) {
      return NextResponse.json({ error: initialCheck.error }, { status: initialCheck.status });
    }

    if (action === "follow") {
      const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { id: true, isBlocked: true, name: true },
      });

      const targetCheck = validateFollowAction({
        actorId,
        targetUserId,
        action,
        targetExists: Boolean(targetUser),
        targetIsBlocked: Boolean(targetUser?.isBlocked),
      });
      if (!targetCheck.ok) {
        return NextResponse.json({ error: targetCheck.error }, { status: targetCheck.status });
      }

      // Check if already following (idempotent)
      const existing = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: actorId,
            followingId: targetUserId,
          },
        },
        select: { id: true },
      });

      if (!existing) {
        await prisma.follow.create({
          data: {
            followerId: actorId,
            followingId: targetUserId,
          },
        });

        // Send lightweight notification (best effort, never fails follow action)
        try {
          const actorName = session.user.name || "A Jamphy aspirant";
          const mutualCheck = await prisma.follow.findUnique({
            where: {
              followerId_followingId: {
                followerId: targetUserId,
                followingId: actorId,
              },
            },
            select: { id: true },
          });

          await prisma.notification.create({
            data: {
              userId: targetUserId,
              type: "INFO",
              message: mutualCheck
                ? `${actorName} followed you back — you are now study friends.`
                : `${actorName} started following you.`,
            },
          });
        } catch (notifErr) {
          console.error("Follow notification warning:", notifErr);
        }
      }
    } else if (action === "unfollow") {
      await prisma.follow.deleteMany({
        where: {
          followerId: actorId,
          followingId: targetUserId,
        },
      });
    } else if (action === "remove_follower") {
      await prisma.follow.deleteMany({
        where: {
          followerId: targetUserId,
          followingId: actorId,
        },
      });
    }

    // Return updated relationship state + target follower count
    const [followingEdge, followedByEdge, followersCount] = await Promise.all([
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: actorId,
            followingId: targetUserId,
          },
        },
        select: { id: true },
      }),
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: targetUserId,
            followingId: actorId,
          },
        },
        select: { id: true },
      }),
      prisma.follow.count({ where: { followingId: targetUserId } }),
    ]);

    const isFollowing = Boolean(followingEdge);
    const isFollowedBy = Boolean(followedByEdge);

    return NextResponse.json({
      success: true,
      isFollowing,
      isFollowedBy,
      isMutual: isFollowing && isFollowedBy,
      relationshipState: getRelationshipState({ isFollowing, isFollowedBy }),
      followersCount,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json({ success: true, alreadyFollowing: true });
    }
    console.error("POST /api/friends/follow error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
