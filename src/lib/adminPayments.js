import { MANUAL_PLAN_CODE } from "@/lib/proAccess";

const PERIOD_DAYS = { today: 0, "7d": 6, "30d": 29 };
const STATUS = {
  paid: { status: "PAID" },
  refunded: { OR: [{ status: "REFUNDED" }, { refunds: { some: { status: { not: "FAILED" } } } }] },
  failed: { status: "FAILED" },
  unfinished: { status: "CREATED" },
};
export const REAL_PAYMENT = { plan: { not: MANUAL_PLAN_CODE } };

const DAY = 86400000;
const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text || "") && !Number.isNaN(Date.parse(text));
const indiaMidnight = (date) => new Date(`${date}T00:00:00+05:30`);

// Reads the period and status choices shared by the payment list and the CSV export.
// All days are days in India.
export function readLedgerFilters(params) {
  const period = params.get("period");
  let range;
  if (Object.hasOwn(PERIOD_DAYS, period)) {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    range = { gte: new Date(indiaMidnight(today).getTime() - PERIOD_DAYS[period] * DAY) };
  } else if (period === "dates") {
    const from = params.get("from");
    const to = params.get("to");
    range = {
      ...(isDate(from) ? { gte: indiaMidnight(from) } : {}),
      ...(isDate(to) ? { lt: new Date(indiaMidnight(to).getTime() + DAY) } : {}),
    };
  }

  const status = Object.hasOwn(STATUS, params.get("status")) ? params.get("status") : "all";
  const where = { ...REAL_PAYMENT, ...(STATUS[status] || {}), createdAt: range };
  return { range, where };
}

export const readPage = (params) =>
  Math.min(Math.max(Number.parseInt(params.get("page") || "0", 10) || 0, 0), 10000);
