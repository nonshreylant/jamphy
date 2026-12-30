import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/razorpay";
import {
  markPaymentPaid,
  markPaymentRefunded,
  recordRefund,
  undoPaymentRefund,
} from "@/lib/proAccess";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!verifyWebhookSignature({ rawBody, signature })) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event?.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const orderEntity = event?.payload?.order?.entity;

    const refundEntity = event?.payload?.refund?.entity;
    const orderId = paymentEntity?.order_id || orderEntity?.id;
    const paymentId = paymentEntity?.id || refundEntity?.payment_id || null;

    const paymentRecord = orderId
      ? await prisma.payment.findUnique({ where: { razorpayOrderId: orderId } })
      : paymentId
        ? await prisma.payment.findUnique({ where: { razorpayPaymentId: paymentId } })
        : null;

    if (!paymentRecord) {
      return NextResponse.json({ received: true });
    }

    if (eventType === "payment.captured" || eventType === "order.paid") {
      await markPaymentPaid(paymentRecord, { paymentId });
    } else if (eventType === "payment.failed") {
      // A later attempt on the same order can still succeed, so never overwrite PAID.
      await prisma.payment.updateMany({
        where: { id: paymentRecord.id, status: "CREATED" },
        data: { status: "FAILED" },
      });
    } else if (eventType === "refund.created" || eventType === "refund.processed") {
      // Partial refunds keep Pro.
      const refunded = paymentEntity?.amount_refunded ?? refundEntity?.amount ?? 0;
      if (refundEntity?.id) {
        const status = eventType === "refund.processed" ? "processed" : "pending";
        await recordRefund(paymentRecord, { ...refundEntity, status }, refunded);
      } else if (refunded >= paymentRecord.amount) {
        await markPaymentRefunded(paymentRecord);
      }
    } else if (eventType === "refund.failed") {
      if (refundEntity?.id) await recordRefund(paymentRecord, { ...refundEntity, status: "failed" });
      else await undoPaymentRefund(paymentRecord);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

