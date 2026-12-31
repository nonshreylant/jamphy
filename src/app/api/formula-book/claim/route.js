import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

const PRODUCT_SLUG = "iit-jam-physics-formula-book";
const DOWNLOAD_URL = "/downloads/jamphy-iit-jam-physics-formula-book.pdf";
// Price is decided on the server, never trusted from the browser.
const ORIGINAL_PRICE_INR = 99;
const SALE_PRICE_INR = 0;

const ALLOWED_YEARS = new Set(["2027", "2028", "2029+", "Just exploring"]);
const ALLOWED_STAGES = new Set([
  "B.Sc. 1st / 2nd Year",
  "B.Sc. Final Year",
  "Graduate / Dropper",
  "M.Sc. / Working",
]);
const ALLOWED_CHALLENGES = new Set([
  "Remembering formulas",
  "Numerical speed (NAT)",
  "Multi-select accuracy (MSQ)",
  "Conceptual theory",
  "Mock test consistency",
]);

function isMissingTableError(error) {
  const msg = String(error?.message || "");
  return msg.includes("42P01") || msg.toLowerCase().includes('relation "formulabookorder" does not exist');
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions).catch(() => null);
    const body = await req.json().catch(() => ({}));

    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 160) : "";
    const ageNum = Number.parseInt(String(body.age ?? ""), 10);
    const targetYear = typeof body.targetYear === "string" ? body.targetYear.trim() : "";
    const currentStage = typeof body.currentStage === "string" ? body.currentStage.trim() : "";
    const biggestChallenge = typeof body.biggestChallenge === "string" ? body.biggestChallenge.trim() : "";
    const wishlistNote =
      typeof body.wishlistNote === "string" && body.wishlistNote.trim()
        ? body.wishlistNote.trim().slice(0, 400)
        : null;

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!Number.isInteger(ageNum) || ageNum < 14 || ageNum > 70) {
      return NextResponse.json({ error: "Please enter a valid age (14–70)." }, { status: 400 });
    }
    if (!ALLOWED_YEARS.has(targetYear)) {
      return NextResponse.json({ error: "Please select your target IIT JAM year." }, { status: 400 });
    }
    if (!ALLOWED_STAGES.has(currentStage)) {
      return NextResponse.json({ error: "Please select your current academic stage." }, { status: 400 });
    }
    if (!ALLOWED_CHALLENGES.has(biggestChallenge)) {
      return NextResponse.json({ error: "Please choose your biggest JAM Physics challenge." }, { status: 400 });
    }

    const orderId = `fb_${crypto.randomBytes(8).toString("hex")}`;
    const userId = session?.user?.id || null;

    let recorded = false;
    try {
      await prisma.$executeRaw`
        INSERT INTO "FormulaBookOrder" (
          "id", "userId", "name", "email", "age",
          "targetYear", "currentStage", "biggestChallenge", "wishlistNote",
          "originalPrice", "pricePaid", "currency", "productSlug", "status", "createdAt"
        ) VALUES (
          ${orderId}, ${userId}, ${name}, ${email}, ${ageNum},
          ${targetYear}, ${currentStage}, ${biggestChallenge}, ${wishlistNote},
          ${ORIGINAL_PRICE_INR}, ${SALE_PRICE_INR}, 'INR', ${PRODUCT_SLUG}, 'COMPLETED', NOW()
        )
      `;
      recorded = true;
    } catch (dbErr) {
      if (isMissingTableError(dbErr)) {
        console.warn("FormulaBookOrder table not migrated yet — run prisma/sql/formula-book-orders.sql");
      } else {
        throw dbErr;
      }
    }

    return NextResponse.json({
      success: true,
      recorded,
      order: {
        id: orderId,
        name,
        email,
        originalPrice: ORIGINAL_PRICE_INR,
        pricePaid: SALE_PRICE_INR,
        currency: "INR",
        status: "COMPLETED",
        downloadUrl: DOWNLOAD_URL,
      },
    });
  } catch (error) {
    console.error("POST /api/formula-book/claim error:", error);
    return NextResponse.json({ error: "Could not complete your order. Please try again." }, { status: 500 });
  }
}
