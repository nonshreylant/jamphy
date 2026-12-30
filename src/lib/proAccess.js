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

export function grantManualPro(userId) {
  return withUserLock(userId, async (tx) => {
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

export function removePro(userId) {
  return withUserLock(userId, async (tx) => {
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
