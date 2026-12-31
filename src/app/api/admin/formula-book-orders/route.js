import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/requireAdmin";

export const dynamic = "force-dynamic";

function isMissingTableError(error) {
  const msg = String(error?.message || "");
  return msg.includes("42P01") || msg.toLowerCase().includes('relation "formulabookorder" does not exist');
}

function tally(rows, field) {
  const map = new Map();
  for (const r of rows) {
    const k = r[field] || "Unknown";
    map.set(k, (map.get(k) || 0) + 1);
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orders = await prisma.$queryRaw`
      SELECT
        "id",
        "userId",
        "name",
        "email",
        "age",
        "targetYear",
        "currentStage",
        "biggestChallenge",
        "wishlistNote",
        "originalPrice",
        "pricePaid",
        "currency",
        "status",
        "createdAt"
      FROM "FormulaBookOrder"
      ORDER BY "createdAt" DESC
      LIMIT 500
    `;

    const safeOrders = Array.isArray(orders) ? orders : [];
    const avgAge =
      safeOrders.length > 0
        ? Math.round(
            (safeOrders.reduce((acc, o) => acc + (Number(o.age) || 0), 0) / safeOrders.length) * 10
          ) / 10
        : null;

    return NextResponse.json({
      migrationNeeded: false,
      orders: safeOrders,
      summary: {
        totalOrders: safeOrders.length,
        avgAge,
        byTargetYear: tally(safeOrders, "targetYear"),
        byStage: tally(safeOrders, "currentStage"),
        byChallenge: tally(safeOrders, "biggestChallenge"),
      },
    });
  } catch (error) {
    if (isMissingTableError(error)) {
      return NextResponse.json({
        migrationNeeded: true,
        orders: [],
        summary: {
          totalOrders: 0,
          avgAge: null,
          byTargetYear: [],
          byStage: [],
          byChallenge: [],
        },
      });
    }
    console.error("GET /api/admin/formula-book-orders error:", error);
    return NextResponse.json({ error: "Failed to load formula book orders" }, { status: 500 });
  }
}
