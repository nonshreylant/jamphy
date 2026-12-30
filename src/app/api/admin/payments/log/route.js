import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/requireAdmin";
import { readPage } from "@/lib/adminPayments";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

// Read only on purpose: nothing in the app can change or delete these.
export async function GET(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const page = readPage(new URL(req.url).searchParams);
    const actions = await prisma.adminAction.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: page * PAGE_SIZE,
      take: PAGE_SIZE + 1,
    });
    return NextResponse.json({ actions: actions.slice(0, PAGE_SIZE), hasMore: actions.length > PAGE_SIZE });
  } catch (error) {
    console.error("Error loading admin log:", error);
    return NextResponse.json({ error: "Failed to load the admin log" }, { status: 500 });
  }
}
