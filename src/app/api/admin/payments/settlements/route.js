import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/requireAdmin";
import { getRazorpayClient } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

// Money Razorpay has paid into the bank account, straight from Razorpay.
export async function GET() {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { items = [] } = await getRazorpayClient().settlements.all({ count: 10 });
    return NextResponse.json({
      settlements: items.map(({ id, amount, status, fees, tax, utr, created_at }) => ({
        id,
        amount,
        status,
        fees,
        tax,
        utr,
        createdAt: new Date(created_at * 1000),
      })),
    });
  } catch (error) {
    console.error("Error loading settlements:", error);
    return NextResponse.json({ error: "Couldn't load bank payouts from Razorpay" }, { status: 502 });
  }
}
