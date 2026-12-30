import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import {
  buildHeatmapMap,
  computeCurrentStreak,
  heatmapMapToSortedArray,
} from "@/lib/streak";
import { getRelationshipState } from "@/lib/socialStatus";

export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    const viewerId = session?.user?.id || null;
    const resolvedParams = await params;
    const targetUserId = resolvedParams.id;

    if (!targetUserId) {
      return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
    }

    const userRecord = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        isBlocked: true,
        showStreakPublicly: true,
        showStatsPublicly: true,
        showHeatmapPublicly: true,
        showActivityPublicly: true,
        showSubjectsPublicly: true,
        userScore: {
          select: {
            currentLeague: true,
            totalPoints: true,
            questionsAttempted: true,
            correctAnswers: true,
          },
        },
        _count: {
          select: {
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!userRecord || userRecord.isBlocked) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name || "Jamphy Aspirant",
      username: userRecord.username || null,
      image: userRecord.image || null,
      currentLeague: userRecord.userScore?.currentLeague || "Bronze",
      showStreakPublicly: userRecord.showStreakPublicly,
      showStatsPublicly: userRecord.showStatsPublicly,
      showHeatmapPublicly: userRecord.showHeatmapPublicly,
      showActivityPublicly: userRecord.showActivityPublicly,
      showSubjectsPublicly: userRecord.showSubjectsPublicly,
    };

    const isSelf = viewerId === targetUserId;
    let isFollowing = false;
    let isFollowedBy = false;

    if (viewerId && !isSelf) {
      const [followingEdge, followedByEdge] = await Promise.all([
        prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: viewerId,
              followingId: targetUserId,
            },
          },
          select: { id: true },
        }),
        prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: targetUserId,
              followingId: viewerId,
            },
          },
          select: { id: true },
        }),
      ]);
      isFollowing = Boolean(followingEdge);
      isFollowedBy = Boolean(followedByEdge);
    }

    const stats = {
      totalPoints: userRecord.userScore?.totalPoints || 0,
      followersCount: userRecord._count.followers,
      followingCount: userRecord._count.following,
    };

    // 1. Stats row
    if (user.showStatsPublicly) {
      const totalQuestions = userRecord.userScore?.questionsAttempted || 0;
      const totalCorrect = userRecord.userScore?.correctAnswers || 0;
      const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

      stats.totalQuestions = totalQuestions;
      stats.totalCorrect = totalCorrect;
      stats.accuracy = accuracy;
    }

    // 2. Heatmap & Streak (shared IST helper)
    let heatmap = [];
    if (user.showHeatmapPublicly || user.showStreakPublicly) {
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

      const attemptsLast90Days = await prisma.attempt.findMany({
        where: {
          userId: targetUserId,
          createdAt: { gte: ninetyDaysAgo },
        },
        select: { createdAt: true },
      });

      const heatmapMap = buildHeatmapMap(attemptsLast90Days);

      if (user.showHeatmapPublicly) {
        heatmap = heatmapMapToSortedArray(heatmapMap);
      }

      if (user.showStreakPublicly) {
        stats.currentStreak = computeCurrentStreak(heatmapMap);
      }
    }

    // 3. Subject accuracy breakdown
    let breakdown = [];
    if (user.showSubjectsPublicly) {
      const subjectGroups = await prisma.attempt.groupBy({
        by: ["subject", "isCorrect"],
        where: { userId: targetUserId },
        _count: { _all: true },
      });

      const subjectMap = new Map();
      for (const row of subjectGroups) {
        const key = row.subject || "Unknown";
        const cur = subjectMap.get(key) || { subject: key, total: 0, correct: 0 };
        const cnt = row._count._all || 0;
        cur.total += cnt;
        if (row.isCorrect) cur.correct += cnt;
        subjectMap.set(key, cur);
      }

      breakdown = Array.from(subjectMap.values()).map((s) => ({
        ...s,
        accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
      }));
    }

    // 4. Recent activity (explicit select)
    let recentActivity = [];
    if (user.showActivityPublicly) {
      recentActivity = await prisma.attempt.findMany({
        where: { userId: targetUserId },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          subject: true,
          isCorrect: true,
          timeTaken: true,
          createdAt: true,
        },
      });
    }

    return NextResponse.json({
      user,
      isSelf,
      isFollowing,
      isFollowedBy,
      isMutual: isFollowing && isFollowedBy,
      relationshipState: getRelationshipState({ isSelf, isFollowing, isFollowedBy }),
      stats,
      heatmap,
      breakdown,
      recentActivity,
    });
  } catch (error) {
    console.error("Public Profile API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
