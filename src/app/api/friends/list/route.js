import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { buildHeatmapMap, computeCurrentStreak, getISTDateStr } from "@/lib/streak";
import { getRelationshipState } from "@/lib/socialStatus";

export const dynamic = "force-dynamic";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Must be logged in" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(req.url);
    const rawTab = (searchParams.get("tab") || "friends").toLowerCase();
    const tab = ["friends", "following", "followers"].includes(rawTab) ? rawTab : "following";
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT));
    const offset = Math.max(0, Number(searchParams.get("offset")) || 0);

    // Fetch both directions of follow edges for accurate mutual/follow-back state & counts
    const [myFollowingEdges, myFollowerEdges] = await Promise.all([
      prisma.follow.findMany({
        where: { followerId: userId, following: { isBlocked: false } },
        select: { followingId: true },
      }),
      prisma.follow.findMany({
        where: { followingId: userId, follower: { isBlocked: false } },
        select: { followerId: true },
      }),
    ]);

    const followingSet = new Set(myFollowingEdges.map((e) => e.followingId));
    const followersSet = new Set(myFollowerEdges.map((e) => e.followerId));
    const mutualIds = Array.from(followingSet).filter((id) => followersSet.has(id));

    const counts = {
      friends: mutualIds.length,
      following: followingSet.size,
      followers: followersSet.size,
    };

    let targetIds = [];
    if (tab === "friends") {
      targetIds = mutualIds;
    } else if (tab === "following") {
      targetIds = Array.from(followingSet);
    } else {
      targetIds = Array.from(followersSet);
    }

    const total = targetIds.length;
    const pageIds = targetIds.slice(offset, offset + limit);

    if (pageIds.length === 0) {
      return NextResponse.json({
        friends: [],
        counts,
        tab,
        total,
        hasMore: false,
      });
    }

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    const todayStr = getISTDateStr(new Date());

    const users = await prisma.user.findMany({
      where: {
        id: { in: pageIds },
        isBlocked: false,
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        showStreakPublicly: true,
        showStatsPublicly: true,
        userScore: {
          select: {
            currentLeague: true,
          },
        },
        attempts: {
          where: { createdAt: { gte: ninetyDaysAgo } },
          select: {
            createdAt: true,
            isCorrect: true,
          },
        },
      },
    });

    const items = users.map((u) => {
      const heatmapMap = buildHeatmapMap(u.attempts);
      const streak = u.showStreakPublicly ? computeCurrentStreak(heatmapMap) : null;

      let todayTotal = 0;
      let todayCorrect = 0;
      for (const a of u.attempts) {
        if (getISTDateStr(a.createdAt) === todayStr) {
          todayTotal += 1;
          if (a.isCorrect) todayCorrect += 1;
        }
      }
      const accuracy = u.showStatsPublicly
        ? todayTotal > 0
          ? Math.round((todayCorrect / todayTotal) * 100)
          : 0
        : null;

      const isFollowing = followingSet.has(u.id);
      const isFollowedBy = followersSet.has(u.id);

      return {
        id: u.id,
        name: u.name || "Jamphy Aspirant",
        username: u.username || null,
        image: u.image || null,
        league: u.userScore?.currentLeague || "Bronze",
        streak,
        todayTotal: u.showStatsPublicly ? todayTotal : null,
        accuracy,
        isFollowing,
        isFollowedBy,
        isMutual: isFollowing && isFollowedBy,
        relationshipState: getRelationshipState({ isFollowing, isFollowedBy }),
      };
    });

    // Sort by most active today, then by streak
    items.sort((a, b) => {
      const activeDiff = (b.todayTotal ?? -1) - (a.todayTotal ?? -1);
      if (activeDiff !== 0) return activeDiff;
      return (b.streak ?? -1) - (a.streak ?? -1);
    });

    return NextResponse.json({
      friends: items,
      counts,
      tab,
      total,
      hasMore: offset + limit < total,
    });
  } catch (error) {
    console.error("Friends API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
