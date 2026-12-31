"use client";

import { useState, useEffect, useCallback } from "react";

function formatIST(dateInput) {
  try {
    return new Date(dateInput).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function FormulaBookPanel() {
  const [data, setData] = useState({
    migrationNeeded: false,
    orders: [],
    summary: { totalOrders: 0, avgAge: null, byTargetYear: [], byStage: [], byChallenge: [] },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/formula-book-orders");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Failed to load orders.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(loadOrders, 0);
    return () => clearTimeout(t);
  }, [loadOrders]);

  const filteredOrders = data.orders.filter((o) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [o.name, o.email, o.targetYear, o.currentStage, o.biggestChallenge, o.wishlistNote]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  const exportCsv = () => {
    const headers = [
      "Order ID",
      "Date (IST)",
      "Name",
      "Email",
      "Age",
      "Target Year",
      "Current Stage",
      "Biggest Challenge",
      "Wishlist Note",
      "Original Price",
      "Price Paid",
    ];
    const escape = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const rows = filteredOrders.map((o) => [
      o.id,
      formatIST(o.createdAt),
      o.name,
      o.email,
      o.age,
      o.targetYear,
      o.currentStage,
      o.biggestChallenge,
      o.wishlistNote || "",
      o.originalPrice,
      o.pricePaid,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jamphy-formula-book-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-zinc-400">
        Loading formula book orders...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {data.migrationNeeded && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-200 space-y-1.5">
          <div className="font-medium">Database table not created yet</div>
          <p className="text-xs text-amber-200/80">
            Run <code className="px-1.5 py-0.5 rounded bg-black/40">prisma/sql/formula-book-orders.sql</code> once in Postgres/Neon so customer details from ₹0 formula book orders are saved here. PDF downloads already work for users.
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-2xl bg-black/45 border border-white/10 p-5">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Total Claims</div>
          <div className="text-3xl font-light text-white mt-1.5">{data.summary.totalOrders}</div>
        </div>
        <div className="rounded-2xl bg-black/45 border border-white/10 p-5">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Average Age</div>
          <div className="text-3xl font-light text-white mt-1.5">
            {data.summary.avgAge !== null ? data.summary.avgAge : "—"}
          </div>
        </div>
        <div className="rounded-2xl bg-black/45 border border-white/10 p-5">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Top Target Year</div>
          <div className="text-xl font-light text-white mt-2 truncate">
            {data.summary.byTargetYear[0]?.label || "—"}
          </div>
        </div>
        <div className="rounded-2xl bg-black/45 border border-white/10 p-5">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Top Challenge</div>
          <div className="text-base font-light text-white mt-2 truncate">
            {data.summary.byChallenge[0]?.label || "—"}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, stage, challenge..."
          className="w-full sm:max-w-sm rounded-xl bg-black/50 border border-white/10 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-white/30"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadOrders}
            className="px-4 py-2 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs uppercase tracking-wider text-zinc-200 cursor-pointer"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filteredOrders.length === 0}
            className="px-4 py-2 rounded-xl bg-white text-black hover:bg-zinc-200 disabled:opacity-40 text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 bg-black/45 overflow-x-auto">
        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center text-sm text-zinc-500">
            No formula book orders yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs min-w-[820px]">
            <thead className="border-b border-white/10 text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              <tr>
                <th className="py-3.5 px-4">Date (IST)</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Age</th>
                <th className="py-3.5 px-4">Target Year</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-4">Challenge</th>
                <th className="py-3.5 px-4">Next Request</th>
                <th className="py-3.5 px-4">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-zinc-200">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 text-zinc-400 whitespace-nowrap tabular-nums">
                    {formatIST(o.createdAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-white">{o.name}</div>
                    <div className="text-zinc-500">{o.email}</div>
                  </td>
                  <td className="py-3.5 px-4 tabular-nums">{o.age}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">{o.targetYear}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">{o.currentStage}</td>
                  <td className="py-3.5 px-4">{o.biggestChallenge}</td>
                  <td className="py-3.5 px-4 text-zinc-400 max-w-[200px] truncate" title={o.wishlistNote || ""}>
                    {o.wishlistNote || "—"}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                    <span className="text-zinc-500 line-through mr-1">₹{o.originalPrice}</span>
                    <span className="text-emerald-400 font-medium">₹{o.pricePaid}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
