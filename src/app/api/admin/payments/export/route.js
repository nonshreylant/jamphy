import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/requireAdmin";
import { readLedgerFilters } from "@/lib/adminPayments";

export const dynamic = "force-dynamic";

const MAX_ROWS = 20000;

// Names are typed by users, so stop a spreadsheet from running one as a formula.
function cell(value) {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(req) {
  try {
    if (!(await isAdminRequest())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { where } = readLedgerFilters(new URL(req.url).searchParams);
    const payments = await prisma.payment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: MAX_ROWS,
      select: {
        razorpayOrderId: true,
        razorpayPaymentId: true,
        amount: true,
        currency: true,
        status: true,
        createdAt: true,
        refunds: { where: { status: { not: "FAILED" } }, select: { amount: true } },
        user: { select: { name: true, email: true } },
      },
    });

    const rows = payments.map((p) => {
      const refunded = p.status === "REFUNDED" ? p.amount : p.refunds.reduce((sum, item) => sum + item.amount, 0);
      return [
        p.createdAt.toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }),
        p.user.name,
        p.user.email,
        p.status,
        (p.amount / 100).toFixed(2),
        (refunded / 100).toFixed(2),
        p.currency,
        p.razorpayPaymentId,
        p.razorpayOrderId,
      ];
    });
    const header = ["Date (India)", "Name", "Email", "Status", "Amount", "Refunded", "Currency", "Payment ID", "Order ID"];
    const csv = [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");

    return new NextResponse(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="jamphy-payments.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Error exporting payments:", error);
    return NextResponse.json({ error: "Failed to export payments" }, { status: 500 });
  }
}
