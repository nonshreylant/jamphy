import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DEFAULT_DAILY_GOAL = 10;

function getISTDateStr(date = new Date()) {
  return new Date(date).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function dateStrToUTCDate(dateStr) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function shiftDateStr(dateStr, deltaDays) {
  const d = dateStrToUTCDate(dateStr);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

async function computeGoalSummary(userId, todayStr, todayTarget) {
  const oneYearAgo = new Date();
  oneYearAgo.setDate(oneYearAgo.getDate() - 365);

  const [attempts, goals] = await Promise.all([
    prisma.attempt.findMany({
      where: { userId, createdAt: { gte: oneYearAgo } },
      select: { createdAt: true },
    }),
    prisma.dailyGoal.findMany({
      where: { userId },
      orderBy: { date: "asc" },
      select: { date: true, targetQuestions: true },
    }),
  ]);

  const countsByDay = new Map();
  for (const a of attempts) {
    const day = getISTDateStr(a.createdAt);
    countsByDay.set(day, (countsByDay.get(day) || 0) + 1);
  }

  const goalsByDay = new Map();
  const sortedGoals = [];
  for (const g of goals) {
    const day = g.date.toISOString().slice(0, 10);
    goalsByDay.set(day, g.targetQuestions);
    sortedGoals.push({ day, target: g.targetQuestions });
  }
  goalsByDay.set(todayStr, todayTarget);

  const getTargetForDay = (dayStr) => {
    if (goalsByDay.has(dayStr)) return goalsByDay.get(dayStr);
    // Use the latest goal set on or before that day, else default 10
    let fallback = DEFAULT_DAILY_GOAL;
    for (let i = sortedGoals.length - 1; i >= 0; i--) {
      if (sortedGoals[i].day <= dayStr) {
        fallback = sortedGoals[i].target;
        break;
      }
    }
    return fallback;
  };

  const isDayCompleted = (dayStr) => {
    const count = countsByDay.get(dayStr) || 0;
    const target = Math.max(1, getTargetForDay(dayStr));
    return count >= target;
  };

  const completedToday = countsByDay.get(todayStr) || 0;
  const goalCompletedToday = completedToday >= todayTarget;
  const percentage = todayTarget > 0 ? Math.min((completedToday / todayTarget) * 100, 100) : 100;

  // Current streak: if today's goal is completed, count backward from today;
  // otherwise count backward from yesterday so an active streak stays alive until midnight IST.
  let streak = 0;
  let cursor = goalCompletedToday ? todayStr : shiftDateStr(todayStr, -1);
  for (let i = 0; i < 366; i++) {
    if (isDayCompleted(cursor)) {
      streak++;
      cursor = shiftDateStr(cursor, -1);
    } else {
      break;
    }
  }

  // Compute best streak across all active attempt days
  const completedDays = [...countsByDay.keys()]
    .filter((d) => isDayCompleted(d))
    .sort();

  let bestStreak = streak;
  let run = 0;
  let prevDay = null;
  for (const day of completedDays) {
    if (prevDay && shiftDateStr(prevDay, 1) === day) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prevDay = day;
  }

  return {
    target: todayTarget,
    completed: completedToday,
    percentage,
    streak,
    bestStreak,
    goalCompletedToday,
  };
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const todayStr = getISTDateStr(new Date());
    const todayDate = dateStrToUTCDate(todayStr);

    let goal = await prisma.dailyGoal.findUnique({
      where: {
        userId_date: {
          userId,
          date: todayDate,
        },
      },
    });

    if (!goal) {
      // Carry forward the user's most recent daily target if they customized one, else default to 10
      const lastGoal = await prisma.dailyGoal.findFirst({
        where: { userId },
        orderBy: { date: "desc" },
        select: { targetQuestions: true },
      });

      const initialTarget = lastGoal?.targetQuestions || DEFAULT_DAILY_GOAL;

      goal = await prisma.dailyGoal.create({
        data: {
          userId,
          date: todayDate,
          targetQuestions: initialTarget,
        },
      });
    }

    const summary = await computeGoalSummary(userId, todayStr, goal.targetQuestions);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error fetching daily goal:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { targetQuestions } = await req.json();
    const parsedTarget = Number(targetQuestions);
    if (!Number.isInteger(parsedTarget) || parsedTarget < 1 || parsedTarget > 200) {
      return NextResponse.json({ error: "Invalid target (must be 1–200)" }, { status: 400 });
    }

    const userId = session.user.id;
    const todayStr = getISTDateStr(new Date());
    const todayDate = dateStrToUTCDate(todayStr);

    const goal = await prisma.dailyGoal.upsert({
      where: {
        userId_date: {
          userId,
          date: todayDate,
        },
      },
      update: {
        targetQuestions: parsedTarget,
      },
      create: {
        userId,
        date: todayDate,
        targetQuestions: parsedTarget,
      },
    });

    const summary = await computeGoalSummary(userId, todayStr, goal.targetQuestions);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error updating daily goal:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
