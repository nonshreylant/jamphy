import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { isUserPro } from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";
import { questions as staticQuestions } from "../../../../data/questions";
import { advancedQuestions } from "../../../../data/advancedQuestions";
import { syllabus } from "../../../../data/syllabus";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const rawCount = Number.parseInt(searchParams.get("count") || "10", 10);
    const count = Number.isInteger(rawCount) ? Math.min(Math.max(rawCount, 5), 30) : 10;
    const subjectId = searchParams.get("subjectId") || "all";
    let includeAdvanced = searchParams.get("includeAdvanced") === "true";
    if (includeAdvanced) {
      const session = await getServerSession(authOptions);
      includeAdvanced = await isUserPro(session?.user?.id);
    }

    let dbQuestions = [];
    try {
      dbQuestions = await prisma.question.findMany({
        where: { status: "APPROVED", type: "MCQ" },
      });
    } catch {
      dbQuestions = [];
    }

    const staticMCQs = staticQuestions.filter((q) => q.type === "MCQ");
    const advMCQs = includeAdvanced
      ? advancedQuestions.filter((q) => q.type === "MCQ")
      : [];

    let pool = [...staticMCQs, ...advMCQs, ...dbQuestions];

    if (subjectId && subjectId !== "all") {
      const targetSubject = syllabus.find((s) => s.id === subjectId);
      if (targetSubject) {
        pool = pool.filter(
          (q) =>
            q.subjectId === targetSubject.id ||
            targetSubject.subtopics.includes(q.subject) ||
            q.tags?.includes(targetSubject.name)
        );
      }
    }

    if (pool.length === 0) {
      return NextResponse.json({ questions: [] });
    }

    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return NextResponse.json({ questions: pool.slice(0, count) });
  } catch (error) {
    console.error("Error generating sprint questions:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
