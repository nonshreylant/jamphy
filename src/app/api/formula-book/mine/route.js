import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DOWNLOAD_URL = "/downloads/jamphy-iit-jam-physics-formula-book.pdf";

function isMissingTableError(error) {
  const msg = String(error?.message || "");
  return msg.includes("42P01") || msg.toLowerCase().includes('relation "formulabookorder" does not exist');
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const email = (session.user.email || "").trim().toLowerCase();

    const [userRecord, paidPayments] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          isPro: true,
          proPurchasedAt: true,
        },
      }),
      prisma.payment.findMany({
        where: {
          userId,
          status: "PAID",
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          plan: true,
          amount: true,
          currency: true,
          status: true,
          createdAt: true,
        },
      }),
    ]);

    let formulaOrders = [];
    let migrationNeeded = false;

    try {
      const rows = await prisma.$queryRaw`
        SELECT
          "id",
          "name",
          "email",
          "originalPrice",
          "pricePaid",
          "currency",
          "productSlug",
          "status",
          "createdAt"
        FROM "FormulaBookOrder"
        WHERE "userId" = ${userId} OR LOWER("email") = ${email}
        ORDER BY "createdAt" DESC
        LIMIT 20
      `;
      formulaOrders = Array.isArray(rows)
        ? rows.map((r) => ({ ...r, downloadUrl: DOWNLOAD_URL }))
        : [];
    } catch (dbErr) {
      if (isMissingTableError(dbErr)) {
        migrationNeeded = true;
      } else {
        throw dbErr;
      }
    }

    return NextResponse.json({
      migrationNeeded,
      pro: {
        isPro: Boolean(userRecord?.isPro),
        proPurchasedAt: userRecord?.proPurchasedAt || null,
        payments: paidPayments,
      },
      formulaOrders,
    });
  } catch (error) {
    console.error("GET /api/formula-book/mine error:", error);
    return NextResponse.json({ error: "Failed to load purchases" }, { status: 500 });
  }
}
