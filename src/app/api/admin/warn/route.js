import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/requireAdmin";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId, message } = await req.json();

    if (!userId || !message || message.trim() === "") {
      return NextResponse.json({ error: "Missing userId or warning message" }, { status: 400 });
    }

    // Create a warning notification for the target user
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: "WARNING",
        message: message.trim()
      }
    });

    return NextResponse.json({ success: true, notification });
  } catch (error) {
    console.error("POST /api/admin/warn error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
