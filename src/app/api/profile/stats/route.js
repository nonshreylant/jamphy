import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import {
  buildHeatmapMap,
  computeCurrentStreak,
  heatmapMapToSortedArray,
} from "@/lib/streak";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    // Run all profile queries in parallel (1 roundtrip instead of serial roundtrips)
    const [
      userScore,
      followerEdges,
      followingEdges,
      recentActivity,
      subjectCorrectGroups,
      attemptsLast90Days,
    ] = await Promise.all([
      prisma.userScore.findUnique({
        where: { userId },
        select: {
          questionsAttempted: true,
          correctAnswers: true,
          currentLeague: true,
          totalPoints: true,
        },
      }),
      prisma.follow.findMany({
        where: { followingId: userId, follower: { isBlocked: false } },
        select: { followerId: true },
      }),
      prisma.follow.findMany({
        where: { followerId: userId, following: { isBlocked: false } },
        select: { followingId: true },
      }),
      prisma.attempt.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, subject: true, isCorrect: true, timeTaken: true, createdAt: true },
      }),
      prisma.attempt.groupBy({
        by: ["subject", "isCorrect"],
        where: { userId },
        _count: { _all: true },
      }),
      prisma.attempt.findMany({
        where: {
          userId,
          createdAt: { gte: ninetyDaysAgo },
        },
        select: { createdAt: true },
      }),
    ]);

    const followerIds = new Set(followerEdges.map((e) => e.followerId));
    const followingIds = new Set(followingEdges.map((e) => e.followingId));
    const followersCount = followerIds.size;
    const followingCount = followingIds.size;
    const friendsCount = Array.from(followingIds).filter((id) => followerIds.has(id)).length;

    const totalQuestions = userScore?.questionsAttempted || 0;
    const totalCorrect = userScore?.correctAnswers || 0;
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    // Aggregate subject breakdown from single grouped query
    const subjectMap = new Map();
    for (const row of subjectCorrectGroups) {
      const key = row.subject || "Unknown";
      const cur = subjectMap.get(key) || { subject: key, total: 0, correct: 0 };
      const cnt = row._count._all || 0;
      cur.total += cnt;
      if (row.isCorrect) cur.correct += cnt;
      subjectMap.set(key, cur);
    }

    const breakdown = Array.from(subjectMap.values()).map((s) => ({
      ...s,
      accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
    }));

    const heatmapMap = buildHeatmapMap(attemptsLast90Days);
    const heatmap = heatmapMapToSortedArray(heatmapMap);
    const currentStreak = computeCurrentStreak(heatmapMap);

    return NextResponse.json({
      stats: {
        totalQuestions,
        totalCorrect,
        accuracy,
        currentStreak,
        followersCount,
        followingCount,
        friendsCount,
        totalPoints: userScore?.totalPoints || 0,
        currentLeague: userScore?.currentLeague || "Bronze",
      },
      breakdown,
      heatmap,
      recentActivity,
    });
  } catch (error) {
    console.error("Error fetching profile stats:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
