import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    // Run all profile queries in parallel (1 roundtrip instead of 7 serial roundtrips)
    const [
      userScore,
      followersCount,
      followingCount,
      recentActivity,
      subjectCorrectGroups,
      attemptsLast90Days,
    ] = await Promise.all([
      prisma.userScore.findUnique({ where: { userId } }),
      prisma.follow.count({ where: { followingId: userId } }),
      prisma.follow.count({ where: { followerId: userId } }),
      prisma.attempt.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, subject: true, isCorrect: true, timeTaken: true, createdAt: true },
      }),
      prisma.attempt.groupBy({
        by: ['subject', 'isCorrect'],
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

    const getISTDateStr = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

    const heatmapMap = {};
    attemptsLast90Days.forEach(a => {
      const d = getISTDateStr(a.createdAt);
      heatmapMap[d] = (heatmapMap[d] || 0) + 1;
    });

    const heatmap = Object.keys(heatmapMap).map(date => ({
      date,
      count: heatmapMap[date]
    })).sort((a,b) => a.date.localeCompare(b.date));

    // Calculate current streak (days)
    let currentStreak = 0;
    const todayStr = getISTDateStr(new Date());
    
    const getPrevDateStr = (dateStr) => {
      const d = new Date(dateStr + "T12:00:00Z");
      d.setUTCDate(d.getUTCDate() - 1);
      return d.toISOString().split('T')[0];
    };

    let checkDateStr = todayStr;
    if (heatmapMap[checkDateStr]) {
      currentStreak = 1;
      checkDateStr = getPrevDateStr(checkDateStr);
    } else {
      checkDateStr = getPrevDateStr(todayStr);
      if (heatmapMap[checkDateStr]) {
        currentStreak = 1;
        checkDateStr = getPrevDateStr(checkDateStr);
      }
    }

    while (currentStreak > 0 && heatmapMap[checkDateStr]) {
      currentStreak++;
      checkDateStr = getPrevDateStr(checkDateStr);
    }

    return NextResponse.json({
      stats: {
        totalQuestions,
        totalCorrect,
        accuracy,
        currentStreak,
        followersCount,
        followingCount
      },
      breakdown,
      heatmap,
      recentActivity
    });

  } catch (error) {
    console.error("Error fetching profile stats:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
