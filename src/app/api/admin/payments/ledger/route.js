import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/requireAdmin";
import { FREE_PRO_EMAILS } from "@/lib/razorpay";
import { MANUAL_PLAN_CODE } from "@/lib/proAccess";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;
const PERIOD_DAYS = { today: 0, "7d": 6, "30d": 29 };
const STATUS_FILTERS = {
  all: undefined,
  paid: ["PAID"],
  refunded: ["REFUNDED"],
  unfinished: ["CREATED", "FAILED"],
};

// Start of the day in India, a number of days ago.
function periodStart(period) {
  if (!Object.hasOwn(PERIOD_DAYS, period)) return null;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const start = new Date(`${today}T00:00:00+05:30`);
  start.setUTCDate(start.getUTCDate() - PERIOD_DAYS[period]);
  return start;
}

export async function GET(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = new URL(req.url).searchParams;
    const since = periodStart(params.get("period"));
    const status = Object.hasOwn(STATUS_FILTERS, params.get("status")) ? params.get("status") : "all";
    const page = Math.min(Math.max(Number.parseInt(params.get("page") || "0", 10) || 0, 0), 10000);

    const inPeriod = since ? { gte: since } : undefined;
    const realPayment = { plan: { not: MANUAL_PLAN_CODE } };
    const listWhere = {
      ...realPayment,
      ...(STATUS_FILTERS[status] ? { status: { in: STATUS_FILTERS[status] } } : {}),
      // Refunds count on the day they happened, everything else on the day it was started.
      ...(status === "refunded" ? { updatedAt: inPeriod } : { createdAt: inPeriod }),
    };

    const [received, refunded, unfinished, proMembers, freeProMembers, rows] = await Promise.all([
      // A refunded payment was still money in first.
      prisma.payment.aggregate({
        where: { ...realPayment, status: { in: ["PAID", "REFUNDED"] }, createdAt: inPeriod },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payment.aggregate({
        where: { ...realPayment, status: "REFUNDED", updatedAt: inPeriod },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payment.count({
        where: { ...realPayment, status: { in: ["CREATED", "FAILED"] }, createdAt: inPeriod },
      }),
      prisma.user.count({
        where: { OR: [{ isPro: true }, { email: { in: [...FREE_PRO_EMAILS] } }] },
      }),
      prisma.user.count({
        where: {
          OR: [{ isPro: true }, { email: { in: [...FREE_PRO_EMAILS] } }],
          payments: { none: { ...realPayment, status: "PAID" } },
        },
      }),
      prisma.payment.findMany({
        where: listWhere,
        orderBy: [status === "refunded" ? { updatedAt: "desc" } : { createdAt: "desc" }, { id: "desc" }],
        skip: page * PAGE_SIZE,
        take: PAGE_SIZE + 1,
        select: {
          id: true,
          razorpayOrderId: true,
          razorpayPaymentId: true,
          amount: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          user: { select: { name: true, email: true, isPro: true } },
        },
      }),
    ]);

    const moneyIn = received._sum.amount || 0;
    const moneyOut = refunded._sum.amount || 0;

    return NextResponse.json({
      totals: {
        moneyIn,
        moneyOut,
        net: moneyIn - moneyOut,
        paidCount: received._count,
        refundCount: refunded._count,
        unfinished,
        proMembers,
        freeProMembers,
      },
      payments: rows.slice(0, PAGE_SIZE),
      hasMore: rows.length > PAGE_SIZE,
      page,
    });
  } catch (error) {
    console.error("Error loading payment ledger:", error);
    return NextResponse.json({ error: "Failed to load payments" }, { status: 500 });
  }
}
