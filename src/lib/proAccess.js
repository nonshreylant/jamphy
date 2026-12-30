import { prisma } from "@/lib/prisma";
import { getRazorpayClient } from "@/lib/razorpay";

// Pro is granted once, when a payment first becomes PAID, and removed when the last
// PAID payment is refunded. Manual grants are zero-amount PAID payments, so the same
// rules protect them. Every change to isPro goes through this file.
export const MANUAL_PLAN_CODE = "PRO_MANUAL";
const UNPAID = ["CREATED", "FAILED"];

// Payments for one user are handled one at a time, so repeat or simultaneous
// notifications cannot act on stale data.
function withUserLock(userId, work) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
    return work(tx);
  });
}

// Safe to call repeatedly. A refunded payment can never be turned back on here.
export function markPaymentPaid(payment, { paymentId, signature } = {}) {
  return withUserLock(payment.userId, async (tx) => {
    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: UNPAID } },
      data: {
        status: "PAID",
        ...(paymentId ? { razorpayPaymentId: paymentId } : {}),
        ...(signature ? { razorpaySignature: signature } : {}),
      },
    });
    if (count > 0) {
      await tx.user.update({
        where: { id: payment.userId },
        data: { isPro: true, proPurchasedAt: new Date() },
      });
    }
    return count > 0;
  });
}

export function markPaymentRefunded(payment) {
  return withUserLock(payment.userId, async (tx) => {
    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: { not: "REFUNDED" } },
      data: { status: "REFUNDED" },
    });
    if (count === 0) return false;

    const otherPaid = await tx.payment.count({
      where: { userId: payment.userId, status: "PAID" },
    });
    if (otherPaid === 0) {
      await tx.user.update({
        where: { id: payment.userId },
        data: { isPro: false, proPurchasedAt: null },
      });
    }
    return true;
  });
}

// The refund did not go through, so the customer has still paid.
export function undoPaymentRefund(payment) {
  return withUserLock(payment.userId, async (tx) => {
    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: "REFUNDED" },
      data: { status: "PAID" },
    });
    if (count > 0) {
      await tx.user.update({
        where: { id: payment.userId },
        data: { isPro: true, proPurchasedAt: payment.createdAt },
      });
    }
    return count > 0;
  });
}

export function grantManualPro(userId, audit) {
  return withUserLock(userId, async (tx) => {
    await tx.adminAction.create({ data: audit });
    await tx.payment.create({
      data: {
        userId,
        razorpayOrderId: `manual_${crypto.randomUUID()}`,
        amount: 0,
        status: "PAID",
        plan: MANUAL_PLAN_CODE,
      },
    });
    await tx.user.update({
      where: { id: userId },
      data: { isPro: true, proPurchasedAt: new Date() },
    });
  });
}

export function removePro(userId, audit) {
  return withUserLock(userId, async (tx) => {
    await tx.adminAction.create({ data: audit });
    await tx.payment.updateMany({
      where: { userId, plan: MANUAL_PLAN_CODE, status: "PAID" },
      data: { status: "REVOKED" },
    });
    await tx.user.update({
      where: { id: userId },
      data: { isPro: false, proPurchasedAt: null },
    });
  });
}

// Asks Razorpay about a user's unfinished orders. Covers a closed tab plus a missed webhook.
export async function syncUnpaidOrders(userId) {
  const pending = await prisma.payment.findMany({
    where: { userId, status: { in: UNPAID } },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  if (pending.length === 0) return false;

  const razorpay = getRazorpayClient();
  const results = await Promise.all(
    pending.map(async (payment) => {
      const { items = [] } = await razorpay.orders.fetchPayments(payment.razorpayOrderId);
      const captured = items.find((item) => item.status === "captured");
      return captured ? markPaymentPaid(payment, { paymentId: captured.id }) : false;
    })
  );
  return results.some(Boolean);
}

// Saves one Razorpay refund, then removes Pro if the whole payment has now been returned.
// "totalRefunded" is Razorpay's own running total, when the caller has it.
export async function recordRefund(payment, refund, totalRefunded = 0) {
  const failed = refund.status === "failed";
  const status = failed ? "FAILED" : refund.status === "processed" ? "PROCESSED" : "PENDING";
  const ownRowId = refund.notes?.jamphy_refund;

  const { ignored, sum } = await withUserLock(payment.userId, async (tx) => {
    const existing = await tx.refund.findFirst({
      where: {
        paymentId: payment.id,
        OR: [{ razorpayRefundId: refund.id }, ...(ownRowId ? [{ id: String(ownRowId) }] : [])],
      },
    });
    if (!existing) {
      await tx.refund.create({
        data: {
          paymentId: payment.id,
          razorpayRefundId: refund.id,
          amount: refund.amount,
          status,
          ...(refund.created_at ? { createdAt: new Date(refund.created_at * 1000) } : {}),
        },
      });
    } else if (existing.status === "FAILED" && existing.razorpayRefundId && !failed) {
      return { ignored: true, sum: 0 }; // A late copy of an older notification.
    } else {
      await tx.refund.update({
        where: { id: existing.id },
        data: {
          razorpayRefundId: refund.id,
          status: existing.status === "PROCESSED" && !failed ? "PROCESSED" : status,
        },
      });
    }
    const returned = await tx.refund.aggregate({
      where: { paymentId: payment.id, status: { not: "FAILED" }, razorpayRefundId: { not: null } },
      _sum: { amount: true },
    });
    return { ignored: false, sum: returned._sum.amount || 0 };
  });

  if (ignored) return false;
  if (failed) return sum < payment.amount ? undoPaymentRefund(payment) : false;
  return Math.max(sum, totalRefunded) >= payment.amount ? markPaymentRefunded(payment) : false;
}

export class RefundError extends Error {}

// Sends money back through Razorpay. The amount is reserved first, so two admins or a
// double click can never return more than was paid.
export async function refundPayment({ payment, amount, requestId, audit }) {
  const row = await withUserLock(payment.userId, async (tx) => {
    const current = await tx.payment.findUnique({ where: { id: payment.id }, include: { refunds: true } });
    if (current.refunds.some((item) => item.requestId === requestId)) {
      throw new RefundError("This refund was already sent.");
    }
    const returned = current.refunds
      .filter((item) => item.status !== "FAILED")
      .reduce((sum, item) => sum + item.amount, 0);
    if (current.status !== "PAID" || amount > current.amount - returned) {
      throw new RefundError(`Only ₹${Math.max(current.status === "PAID" ? current.amount - returned : 0, 0) / 100} can still be refunded.`);
    }
    await tx.adminAction.create({
      data: { ...audit, before: { refunded: returned }, after: { refunded: returned + amount } },
    });
    return tx.refund.create({ data: { paymentId: payment.id, amount, requestId } });
  });

  let refund;
  try {
    refund = await getRazorpayClient().payments.refund(payment.razorpayPaymentId, {
      amount,
      notes: { jamphy_refund: row.id },
    });
  } catch (error) {
    console.error("Razorpay refund error:", error);
    // Razorpay said no, so nothing moved. Any other error could mean the refund still went through.
    if (error?.statusCode >= 400 && error.statusCode < 500) {
      await prisma.refund.update({ where: { id: row.id }, data: { status: "FAILED" } });
      throw new RefundError(`Razorpay refused the refund: ${error.error?.description || "no reason given"}`);
    }
    throw new RefundError("Razorpay didn't answer. Press Check Razorpay before trying again.");
  }
  await recordRefund(payment, refund);
}

// Catches refunds made in the Razorpay dashboard, or whose notification was missed.
export async function syncRefunds(userId) {
  const payments = await prisma.payment.findMany({
    where: { userId, status: { in: ["PAID", "REFUNDED"] }, razorpayPaymentId: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const razorpay = payments.length > 0 ? getRazorpayClient() : null;
  let found = 0;
  for (const payment of payments) {
    const { items = [] } = await razorpay.payments.fetchMultipleRefund(payment.razorpayPaymentId, {});
    for (const refund of items) await recordRefund(payment, refund);
    found += items.length;
  }
  return found;
}
