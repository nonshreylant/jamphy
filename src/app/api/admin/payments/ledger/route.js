import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/requireAdmin";
import { FREE_PRO_EMAILS } from "@/lib/razorpay";
import { REAL_PAYMENT, readLedgerFilters, readPage } from "@/lib/adminPayments";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

export async function GET(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = new URL(req.url).searchParams;
    const { range, where } = readLedgerFilters(params);
    const page = readPage(params);
    const anyPro = { OR: [{ isPro: true }, { email: { in: [...FREE_PRO_EMAILS] } }] };

    const [received, refunds, olderRefunds, failed, unfinished, proMembers, freeProMembers, rows] = await Promise.all([
      // A refunded payment was still money in first.
      prisma.payment.aggregate({
        where: { ...REAL_PAYMENT, status: { in: ["PAID", "REFUNDED"] }, createdAt: range },
        _sum: { amount: true },
        _count: true,
      }),
      // Refunds count on the day they happened.
      prisma.refund.aggregate({
        where: { status: { not: "FAILED" }, razorpayRefundId: { not: null }, createdAt: range },
        _sum: { amount: true },
        _count: true,
      }),
      // Full refunds from before refunds had their own table.
      prisma.payment.aggregate({
        where: { ...REAL_PAYMENT, status: "REFUNDED", refunds: { none: {} }, updatedAt: range },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payment.count({ where: { ...REAL_PAYMENT, status: "FAILED", createdAt: range } }),
      prisma.payment.count({ where: { ...REAL_PAYMENT, status: "CREATED", createdAt: range } }),
      prisma.user.count({ where: anyPro }),
      prisma.user.count({ where: { ...anyPro, payments: { none: { ...REAL_PAYMENT, status: "PAID" } } } }),
      prisma.payment.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: page * PAGE_SIZE,
        take: PAGE_SIZE + 1,
        select: {
          id: true,
          razorpayOrderId: true,
          razorpayPaymentId: true,
          amount: true,
          status: true,
          createdAt: true,
          refunds: { where: { status: { not: "FAILED" } }, select: { amount: true } },
          user: { select: { name: true, email: true } },
        },
      }),
    ]);

    const moneyIn = received._sum.amount || 0;
    const moneyOut = (refunds._sum.amount || 0) + (olderRefunds._sum.amount || 0);

    return NextResponse.json({
      totals: {
        moneyIn,
        moneyOut,
        net: moneyIn - moneyOut,
        paidCount: received._count,
        refundCount: refunds._count + olderRefunds._count,
        failed,
        unfinished,
        proMembers,
        freeProMembers,
      },
      payments: rows.slice(0, PAGE_SIZE).map(({ refunds: returned, ...row }) => ({
        ...row,
        refunded: row.status === "REFUNDED" ? row.amount : returned.reduce((sum, item) => sum + item.amount, 0),
      })),
      hasMore: rows.length > PAGE_SIZE,
      page,
    });
  } catch (error) {
    console.error("Error loading payment ledger:", error);
    return NextResponse.json({ error: "Failed to load payments" }, { status: 500 });
  }
}
