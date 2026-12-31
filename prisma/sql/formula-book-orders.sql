-- Additive migration for Jamphy IIT JAM Physics Formula Book (₹0 launch orders).
-- Safe to run once against Postgres. Does not alter or drop any existing table.

CREATE TABLE IF NOT EXISTS "FormulaBookOrder" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "targetYear" TEXT NOT NULL,
    "currentStage" TEXT NOT NULL,
    "biggestChallenge" TEXT NOT NULL,
    "wishlistNote" TEXT,
    "originalPrice" INTEGER NOT NULL DEFAULT 99,
    "pricePaid" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "productSlug" TEXT NOT NULL DEFAULT 'iit-jam-physics-formula-book',
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormulaBookOrder_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "FormulaBookOrder_createdAt_idx" ON "FormulaBookOrder"("createdAt");
CREATE INDEX IF NOT EXISTS "FormulaBookOrder_email_idx" ON "FormulaBookOrder"("email");
CREATE INDEX IF NOT EXISTS "FormulaBookOrder_userId_idx" ON "FormulaBookOrder"("userId");
