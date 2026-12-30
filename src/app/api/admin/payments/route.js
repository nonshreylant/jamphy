import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/requireAdmin";
import { isFreeProEmail } from "@/lib/razorpay";
import { grantManualPro, removePro, syncUnpaidOrders } from "@/lib/proAccess";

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

    const { userId, action } = await req.json();
    if (typeof userId !== "string" || !["grant", "remove", "sync"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId }, select: USER_FIELDS });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    let message;
    if (action === "grant") {
      if (user.isPro) {
        return NextResponse.json({ error: "This user already has Pro." }, { status: 400 });
      }
      await grantManualPro(userId);
      message = "Pro granted.";
    } else if (action === "remove") {
      if (isFreeProEmail(user.email)) {
        return NextResponse.json(
          { error: "This email always has Pro. Remove it from the free list in the code." },
          { status: 400 }
        );
      }
      await removePro(userId);
      message = "Pro removed. No money was refunded.";
    } else {
      message = (await syncUnpaidOrders(userId))
        ? "Found a completed payment. Pro granted."
        : "No unrecorded payments found in this user's latest unfinished orders.";
    }

    const updated = await prisma.user.findUnique({ where: { id: userId }, select: USER_FIELDS });
    return NextResponse.json({ message, user: toResponseUser(updated) });
  } catch (error) {
    console.error("Error updating Pro access:", error);
    return NextResponse.json({ error: "Failed to update Pro access" }, { status: 500 });
  }
}
