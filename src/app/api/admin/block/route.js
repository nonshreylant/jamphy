import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/requireAdmin";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId, block } = await req.json();

    if (!userId || typeof block !== 'boolean') {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isBlocked: block }
    });

    return NextResponse.json({ success: true, isBlocked: updatedUser.isBlocked });
  } catch (error) {
    console.error("Error toggling user block status:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
