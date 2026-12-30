"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetchJson, rupees, when } from "./paymentFormat";

const ACTIONS = { GRANT: "Granted Pro", REMOVE: "Removed Pro", REFUND: "Refund requested", SYNC: "Updated from Razorpay" };

export function BankPayouts() {
  const { data, error } = useSWR("/api/admin/payments/settlements", fetchJson, { shouldRetryOnError: false });

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-black">Paid to your bank</h2>
        <p className="mt-2 text-sm text-zinc-400">The latest 10 payouts from Razorpay, after its fees.</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-400">{error.message}</p>}
      {!data && !error && <p className="text-sm text-zinc-500">Loading...</p>}
      {data?.settlements.length === 0 && <p className="text-sm text-zinc-500">No payouts yet.</p>}
      <ul className="divide-y divide-white/5">
        {data?.settlements.map((item) => (
          <li key={item.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-3">
            <span className="text-sm text-white">{when(item.createdAt)}</span>
            <span className="text-right text-sm tabular-nums text-white">{rupees(item.amount)}</span>
            <span className="min-w-0 break-all text-xs text-zinc-500">{item.utr ? `Bank reference ${item.utr}` : item.id}</span>
            <span className="text-right text-xs capitalize text-zinc-400">{item.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AdminLog() {
  const [page, setPage] = useState(0);
  const { data, error } = useSWR(`/api/admin/payments/log?page=${page}`, fetchJson, { keepPreviousData: true });

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-black">Admin log</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Every Pro change and refund made here. Entries can&apos;t be edited or deleted from this page.
        </p>
      </div>
      {error && <p role="alert" className="text-sm text-red-400">{error.message}</p>}
      {!data && !error && <p className="text-sm text-zinc-500">Loading...</p>}
      {data?.actions.length === 0 && <p className="text-sm text-zinc-500">Nothing yet.</p>}
      <ul className="divide-y divide-white/5">
        {data?.actions.map((item) => (
          <li key={item.id} className="space-y-1 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
              <span className="min-w-0 break-all text-white">
                {ACTIONS[item.action] || item.action}
                {item.amount ? ` ${rupees(item.amount)}` : ""}, {item.userEmail || item.userId}
              </span>
              <span className="text-xs text-zinc-500">{when(item.createdAt)}</span>
            </div>
            <p className="break-words text-sm text-zinc-400">{item.reason}</p>
          </li>
        ))}
      </ul>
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
    </section>
  );
}
