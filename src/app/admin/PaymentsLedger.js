"use client";

import { useState } from "react";
import useSWR from "swr";

const PERIODS = [
  ["today", "Today"],
  ["7d", "7 days"],
  ["30d", "30 days"],
  ["all", "All time"],
];
const FILTERS = [
  ["all", "Everything"],
  ["paid", "Paid"],
  ["refunded", "Refunded"],
  ["unfinished", "Not completed"],
];
const STATUS_LABEL = { PAID: "Paid", REFUNDED: "Refunded", CREATED: "Not completed", FAILED: "Failed" };

const rupees = (paise) => `₹${(paise / 100).toLocaleString("en-IN")}`;
const when = (date) =>
  new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

const fetcher = async (url) => {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to load payments");
  return data;
};

function Choices({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-5 gap-y-1">
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`py-2 text-sm transition border-b ${
            value === key ? "text-white border-white" : "text-zinc-500 border-transparent hover:text-zinc-300"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function PaymentsLedger({ onSelectUser }) {
  const [period, setPeriod] = useState("30d");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);

  const { data, error } = useSWR(
    `/api/admin/payments/ledger?period=${period}&status=${status}&page=${page}`,
    fetcher,
    { keepPreviousData: true, refreshInterval: 60000 }
  );
  const totals = data?.totals;

  const change = (setter) => (value) => {
    setter(value);
    setPage(0);
  };

  const figures = totals && [
    ["Money in", rupees(totals.moneyIn), `${totals.paidCount} payments`],
    ["Refunded", rupees(totals.moneyOut), `${totals.refundCount} full refunds`],
    ["Kept", rupees(totals.net), "Before Razorpay fees"],
    ["Pro members now", totals.proMembers, `${totals.freeProMembers} without a payment`],
  ];

  return (
    <div className="space-y-6">
      <Choices label="Period" options={PERIODS} value={period} onChange={change(setPeriod)} />

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error.message}
        </p>
      )}

      {figures && (
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 border-y border-white/10 py-6">
          {figures.map(([label, value, note]) => (
            <div key={label}>
              <dt className="text-sm text-zinc-400">{label}</dt>
              <dd className="mt-1 text-2xl sm:text-3xl font-light text-white tabular-nums">{value}</dd>
              <dd className="mt-1 text-xs text-zinc-500">{note}</dd>
            </div>
          ))}
        </dl>
      )}

      <Choices label="Status" options={FILTERS} value={status} onChange={change(setStatus)} />

      {!data && !error && <p className="text-sm text-zinc-500">Loading...</p>}
      {data?.payments.length === 0 && <p className="text-sm text-zinc-500">No payments here.</p>}

      {data?.payments.length > 0 && (
        <ul className="divide-y divide-white/5">
          {data.payments.map((p) => (
            <li key={p.id} className="py-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 items-baseline">
              <button
                type="button"
                onClick={() => onSelectUser(p.user.email || p.razorpayOrderId)}
                className="min-w-0 text-left text-sm text-white hover:underline underline-offset-4 break-all"
              >
                {p.user.email || p.user.name || "Unknown user"}
              </button>
              <span
                className={`text-sm tabular-nums text-right ${
                  p.status === "PAID" ? "text-white" : p.status === "REFUNDED" ? "text-red-300" : "text-zinc-500"
                }`}
              >
                {p.status === "PAID" ? "+" : p.status === "REFUNDED" ? "−" : ""}
                {rupees(p.amount)}
              </span>
              <span className="min-w-0 text-xs text-zinc-500 break-all">
                {when(p.status === "REFUNDED" ? p.updatedAt : p.createdAt)}, {p.razorpayPaymentId || p.razorpayOrderId}
              </span>
              <span className="text-xs text-zinc-400 text-right">{STATUS_LABEL[p.status] || p.status}</span>
            </li>
          ))}
        </ul>
      )}

      {data && (page > 0 || data.hasMore) && (
        <div className="flex gap-6 text-sm">
          <button disabled={page === 0} onClick={() => setPage(page - 1)} className="py-2 text-zinc-300 disabled:text-zinc-700">
            Newer
          </button>
          <button disabled={!data.hasMore} onClick={() => setPage(page + 1)} className="py-2 text-zinc-300 disabled:text-zinc-700">
            Older
          </button>
        </div>
      )}
    </div>
  );
}
