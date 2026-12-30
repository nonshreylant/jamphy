import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

const PROFILE_SELECT = {
  id: true,
  name: true,
  username: true,
  email: true,
  image: true,
  dob: true,
  college: true,
  year: true,
  course: true,
  showStreakPublicly: true,
  showStatsPublicly: true,
  showHeatmapPublicly: true,
  showActivityPublicly: true,
  showSubjectsPublicly: true,
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: PROFILE_SELECT,
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("GET /api/user/profile error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json().catch(() => ({}));
    const {
      username,
      name,
      image,
      dob,
      college,
      year,
      course,
      showStreakPublicly,
      showStatsPublicly,
      showHeatmapPublicly,
      showActivityPublicly,
      showSubjectsPublicly,
    } = data;

    const cleanName = typeof name === "string" ? name.trim().slice(0, 80) : undefined;
    const cleanUsername =
      typeof username === "string" && username.trim()
        ? username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 30)
        : undefined;

    if (cleanUsername) {
      if (cleanUsername.length < 3) {
        return NextResponse.json(
          { error: "Username must be at least 3 characters" },
          { status: 400 }
        );
      }
      const existing = await prisma.user.findFirst({
        where: {
          username: cleanUsername,
          id: { not: session.user.id },
        },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json({ error: "Username is already taken" }, { status: 400 });
      }
    }

    const updateData = {};
    if (cleanName !== undefined) updateData.name = cleanName;
    if (cleanUsername !== undefined) updateData.username = cleanUsername;
    if (typeof image === "string") updateData.image = image;
    if (typeof dob === "string") updateData.dob = dob.slice(0, 20);
    if (typeof college === "string") updateData.college = college.trim().slice(0, 120);
    if (typeof year === "string") updateData.year = year.trim().slice(0, 30);
    if (typeof course === "string") updateData.course = course.trim().slice(0, 80);
    if (typeof showStreakPublicly === "boolean") updateData.showStreakPublicly = showStreakPublicly;
    if (typeof showStatsPublicly === "boolean") updateData.showStatsPublicly = showStatsPublicly;
    if (typeof showHeatmapPublicly === "boolean") updateData.showHeatmapPublicly = showHeatmapPublicly;
    if (typeof showActivityPublicly === "boolean") updateData.showActivityPublicly = showActivityPublicly;
    if (typeof showSubjectsPublicly === "boolean") updateData.showSubjectsPublicly = showSubjectsPublicly;

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: PROFILE_SELECT,
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error("PUT /api/user/profile error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
