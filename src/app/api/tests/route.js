import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tests = await prisma.testHistory.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ tests });
  } catch (error) {
    console.error("Error fetching test history:", error);
    return NextResponse.json({ error: "Failed to load test history" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      mode = "CUSTOM",
      config = null,
      questionKeys,
      answers,
      totalQs,
      correct,
      wrong,
      unattempted,
      rawMarks,
      maxMarks,
      accuracy,
      durationMins = 30,
    } = body;

    if (!Array.isArray(questionKeys) || questionKeys.length === 0) {
      return NextResponse.json({ error: "Invalid test payload" }, { status: 400 });
    }

    const safeMode = ["CUSTOM", "FULL_PAPER", "LIVE_ROOM", "PRACTICE"].includes(mode)
      ? mode
      : "CUSTOM";

    const parsedDuration = Number(durationMins);
    const safeDuration = Number.isFinite(parsedDuration) ? parsedDuration : 30;

    const created = await prisma.testHistory.create({
      data: {
        userId: session.user.id,
        title: String(title || "Custom Mock Test").slice(0, 140),
        mode: safeMode,
        config: config || undefined,
        questionKeys,
        answers: answers || {},
        totalQs: Number(totalQs) || questionKeys.length,
        correct: Number(correct) || 0,
        wrong: Number(wrong) || 0,
        unattempted: Number(unattempted) || 0,
        rawMarks: Number(rawMarks) || 0,
        maxMarks: Number(maxMarks) || 0,
        accuracy: Number(accuracy) || 0,
        durationMins: safeDuration,
      },
    });

    return NextResponse.json({ test: created }, { status: 201 });
  } catch (error) {
    console.error("Error saving test history:", error);
    return NextResponse.json({ error: "Failed to save test history" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing test id" }, { status: 400 });
    }

    const deleted = await prisma.testHistory.deleteMany({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting test history:", error);
    return NextResponse.json({ error: "Failed to delete test" }, { status: 500 });
  }
}
