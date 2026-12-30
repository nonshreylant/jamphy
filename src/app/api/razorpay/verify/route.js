import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { markPaymentPaid } from "@/lib/proAccess";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    const paymentRecord = await prisma.payment.findUnique({
      where: { razorpayOrderId: razorpay_order_id },
    });

    if (!paymentRecord) {
      return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
    }

    if (paymentRecord.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const isValid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid payment signature. Verification failed." },
        { status: 400 }
      );
    }

    await markPaymentPaid(paymentRecord, {
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    // Read the result back: an old, refunded payment is valid but no longer gives Pro.
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isPro: true, proPurchasedAt: true },
    });

    if (!user?.isPro) {
      return NextResponse.json(
        { error: "This payment no longer gives Pro access. Please contact support." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      isPro: true,
      proPurchasedAt: user.proPurchasedAt,
    });
  } catch (error) {
    console.error("Razorpay verify error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment. Please contact support if charged." },
      { status: 500 }
    );
  }
}

