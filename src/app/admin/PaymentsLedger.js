"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetchJson, rupees, when } from "./paymentFormat";

const PERIODS = [
  ["today", "Today"],
  ["7d", "7 days"],
  ["30d", "30 days"],
  ["all", "All time"],
  ["dates", "Choose dates"],
];
const FILTERS = [
  ["all", "Everything"],
  ["paid", "Paid"],
  ["refunded", "Refunded"],
  ["failed", "Failed"],
  ["unfinished", "Not completed"],
];
const STATUS_LABEL = { PAID: "Paid", REFUNDED: "Refunded", CREATED: "Not completed", FAILED: "Failed" };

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
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);

  const filters = new URLSearchParams({ period, status, ...(period === "dates" ? { from, to } : {}) });
  const { data, error } = useSWR(
    `/api/admin/payments/ledger?${filters}&page=${page}`,
    fetchJson,
    { keepPreviousData: true, refreshInterval: 60000 }
  );
  const totals = data?.totals;

  const change = (setter) => (value) => {
    setter(value);
    setPage(0);
  };

  const figures = totals && [
    ["Money in", rupees(totals.moneyIn), `${totals.paidCount} ${totals.paidCount === 1 ? "payment" : "payments"}`],
    ["Refunded", rupees(totals.moneyOut), `${totals.refundCount} ${totals.refundCount === 1 ? "refund" : "refunds"}`],
    ["Kept", rupees(totals.net), "Before Razorpay fees"],
    ["Pro members now", totals.proMembers, `${totals.freeProMembers} without a payment`],
  ];

  return (
    <div className="space-y-6">
      <Choices label="Period" options={PERIODS} value={period} onChange={change(setPeriod)} />

      {period === "dates" && (
        <div className="flex flex-wrap gap-4 text-sm text-zinc-400">
          {[["From", from, setFrom], ["To", to, setTo]].map(([label, value, setter]) => (
            <label key={label} className="flex items-center gap-2">
              {label}
              <input
                type="date"
                value={value}
                onChange={(e) => change(setter)(e.target.value)}
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-zinc-500 [color-scheme:dark]"
              />
            </label>
          ))}
        </div>
      )}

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

      {totals && (totals.failed > 0 || totals.unfinished > 0) && (
        <p className="text-sm text-zinc-400">
          {totals.failed} failed and {totals.unfinished} not completed in this period. If someone says they paid, find
          them below and press Check Razorpay.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Choices label="Status" options={FILTERS} value={status} onChange={change(setStatus)} />
        <a
          href={`/api/admin/payments/export?${filters}`}
          download
          className="py-2 text-sm text-zinc-300 underline decoration-zinc-600 underline-offset-4 hover:text-white"
        >
          Download CSV
        </a>
      </div>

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
                {when(p.createdAt)}, {p.razorpayPaymentId || p.razorpayOrderId}
              </span>
              <span className="text-xs text-zinc-400 text-right">
                {p.status === "PAID" && p.refunded > 0
                  ? `${rupees(p.refunded)} refunded`
                  : STATUS_LABEL[p.status] || p.status}
              </span>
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
