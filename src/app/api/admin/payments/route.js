import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/requireAdmin";
import { isFreeProEmail } from "@/lib/razorpay";
import {
  RefundError,
  grantManualPro,
  refundPayment,
  removePro,
  syncRefunds,
  syncUnpaidOrders,
} from "@/lib/proAccess";

export const dynamic = "force-dynamic";

const USER_FIELDS = {
  id: true,
  name: true,
  email: true,
  isPro: true,
  proPurchasedAt: true,
  payments: {
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      razorpayOrderId: true,
      razorpayPaymentId: true,
      amount: true,
      status: true,
      plan: true,
      createdAt: true,
      refunds: {
        orderBy: { createdAt: "asc" },
        select: { id: true, amount: true, status: true, createdAt: true },
      },
    },
  },
};

function toResponseUser(user) {
  return { ...user, alwaysPro: isFreeProEmail(user.email) };
}

// Search by email, payment ID or order ID. With no search, shows the latest buyers.
export async function GET(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const query = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 100);
    const where = query
      ? {
          OR: [
            { email: { contains: query, mode: "insensitive" } },
            {
              payments: {
                some: { OR: [{ razorpayPaymentId: query }, { razorpayOrderId: query }] },
              },
            },
          ],
        }
      : { OR: [{ isPro: true }, { payments: { some: { status: { in: ["PAID", "REFUNDED"] } } } }] };

    const users = await prisma.user.findMany({
      where,
      select: USER_FIELDS,
      orderBy: { proPurchasedAt: { sort: "desc", nulls: "last" } },
      take: 50,
    });

    return NextResponse.json({ users: users.map(toResponseUser) });
  } catch (error) {
    console.error("Error searching payments:", error);
    return NextResponse.json({ error: "Failed to search payments" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { userId, action } = body;
    if (typeof userId !== "string" || !["grant", "remove", "refund", "sync"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 300) : "";
    if (action !== "sync" && reason.length < 3) {
      return NextResponse.json({ error: "Please give a reason." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId }, select: USER_FIELDS });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const audit = { action: action.toUpperCase(), userId, userEmail: user.email, reason };
    let message;
    if (action === "grant") {
      if (user.isPro) {
        return NextResponse.json({ error: "This user already has Pro." }, { status: 400 });
      }
      await grantManualPro(userId, { ...audit, before: { pro: false }, after: { pro: true } });
      message = "Pro granted.";
    } else if (action === "remove") {
      if (isFreeProEmail(user.email)) {
        return NextResponse.json(
          { error: "This email always has Pro. Remove it from the free list in the code." },
          { status: 400 }
        );
      }
      await removePro(userId, { ...audit, before: { pro: user.isPro }, after: { pro: false } });
      message = "Pro removed. No money was refunded.";
    } else if (action === "refund") {
      const { amount, requestId } = body;
      const payment = await prisma.payment.findFirst({ where: { id: String(body.paymentId), userId } });
      if (!payment?.razorpayPaymentId) {
        return NextResponse.json({ error: "This payment can't be refunded here." }, { status: 400 });
      }
      if (!Number.isInteger(amount) || amount < 100 || typeof requestId !== "string" || !requestId) {
        return NextResponse.json({ error: "Enter an amount of ₹1 or more." }, { status: 400 });
      }
      await refundPayment({ payment, amount, requestId, audit: { ...audit, paymentId: payment.id, amount } });
      message = `Refund of ₹${amount / 100} sent to Razorpay.`;
    } else {
      const paid = await syncUnpaidOrders(userId);
      const refunds = await syncRefunds(userId);
      message = paid
        ? "Found a completed payment. Pro granted."
        : `No missed payments. Razorpay shows ${refunds} ${refunds === 1 ? "refund" : "refunds"}, now up to date here.`;
      const after = await prisma.user.findUnique({ where: { id: userId }, select: { isPro: true } });
      if (after.isPro !== user.isPro) {
        await prisma.adminAction.create({
          data: { ...audit, reason: "Checked with Razorpay", before: { pro: user.isPro }, after: { pro: after.isPro } },
        });
      }
    }

    const updated = await prisma.user.findUnique({ where: { id: userId }, select: USER_FIELDS });
    return NextResponse.json({ message, user: toResponseUser(updated) });
  } catch (error) {
    if (error instanceof RefundError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Error updating Pro access:", error);
    return NextResponse.json({ error: "Failed to update Pro access" }, { status: 500 });
  }
}
