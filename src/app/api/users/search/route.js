import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { getRelationshipState } from "@/lib/socialStatus";

export const dynamic = "force-dynamic";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const rawQuery = searchParams.get("q") || "";
    const searchTerm = rawQuery.trim().replace(/^@/, "").slice(0, 64);
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT));
    const offset = Math.max(0, Number(searchParams.get("offset")) || 0);

    if (searchTerm.length < 1) {
      return NextResponse.json({ users: [], hasMore: false });
    }

    // Search non-blocked users by name or username (case-insensitive)
    const users = await prisma.user.findMany({
      where: {
        isBlocked: false,
        OR: [
          { name: { contains: searchTerm, mode: "insensitive" } },
          { username: { contains: searchTerm, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        userScore: {
          select: {
            currentLeague: true,
          },
        },
      },
      orderBy: [{ name: "asc" }],
      skip: offset,
      take: limit + 1,
    });

    const hasMore = users.length > limit;
    const pageUsers = hasMore ? users.slice(0, limit) : users;
    const pageIds = pageUsers.map((u) => u.id);

    let followingSet = new Set();
    let followersSet = new Set();

    if (pageIds.length > 0) {
      const [followingEdges, followerEdges] = await Promise.all([
        prisma.follow.findMany({
          where: { followerId: userId, followingId: { in: pageIds } },
          select: { followingId: true },
        }),
        prisma.follow.findMany({
          where: { followingId: userId, followerId: { in: pageIds } },
          select: { followerId: true },
        }),
      ]);
      followingSet = new Set(followingEdges.map((e) => e.followingId));
      followersSet = new Set(followerEdges.map((e) => e.followerId));
    }

    const results = pageUsers.map((u) => {
      const isSelf = u.id === userId;
      const isFollowing = followingSet.has(u.id);
      const isFollowedBy = followersSet.has(u.id);
      return {
        id: u.id,
        name: u.name || "Jamphy Aspirant",
        username: u.username || null,
        image: u.image || null,
        currentLeague: u.userScore?.currentLeague || "Bronze",
        isSelf,
        isFollowing,
        isFollowedBy,
        isMutual: isFollowing && isFollowedBy,
        relationshipState: getRelationshipState({ isSelf, isFollowing, isFollowedBy }),
      };
    });

    return NextResponse.json({ users: results, hasMore });
  } catch (error) {
    console.error("Search API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
