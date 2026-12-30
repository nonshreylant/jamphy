"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import PaymentsLedger from "./PaymentsLedger";

const CONFIRM = {
  grant: "Give this user Pro for free?",
  remove: "Remove Pro from this user? This does not refund any money.",
};

export default function PaymentsPanel() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState(null);
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);
  const membersRef = useRef(null);
  const { mutate } = useSWRConfig();

  const search = useCallback(async (text) => {
    try {
      const res = await fetch(`/api/admin/payments?q=${encodeURIComponent(text)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers(data.users);
      setMessage("");
    } catch (err) {
      setUsers([]);
      setMessage(err.message || "Search failed");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the request finishes
    search("");
  }, [search]);

  const act = async (user, action) => {
    if (CONFIRM[action] && !window.confirm(`${user.email}\n\n${CONFIRM[action]}`)) return;
    setBusyId(user.id);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
      setMessage(`${user.email}: ${data.message}`);
      mutate((key) => typeof key === "string" && key.startsWith("/api/admin/payments/ledger"));
    } catch (err) {
      setMessage(err.message || "Something went wrong");
    } finally {
      setBusyId(null);
    }
  };

  const openUser = (text) => {
    setQuery(text);
    search(text);
    membersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const button =
    "px-3 py-1.5 text-xs font-bold rounded-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition disabled:opacity-50";

  return (
    <div className="space-y-16">
      <section className="space-y-6">
        <h2 className="text-3xl font-black">Payments</h2>
        <PaymentsLedger onSelectUser={openUser} />
      </section>

    <section ref={membersRef} className="space-y-6 scroll-mt-24">
      <div>
        <h2 className="text-3xl font-black">Pro members</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Find anyone to see their full payment history, or to grant and remove Pro.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(query.trim());
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Email, payment ID (pay_...) or order ID (order_...)"
          aria-label="Search payments"
          className="flex-1 min-w-0 rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm text-white outline-none focus:border-zinc-500"
        />
        <button type="submit" className="px-6 py-3 rounded-xl bg-white text-black text-sm font-bold">
          Search
        </button>
      </form>

      {message && (
        <p role="status" className="text-sm text-zinc-300">
          {message}
        </p>
      )}

      {users === null ? (
        <p className="text-sm text-zinc-500">Loading...</p>
      ) : users.length === 0 ? (
        <p className="text-sm text-zinc-500">No users found.</p>
      ) : (
        <ul className="space-y-4">
          {users.map((user) => (
            <li key={user.id} className="border border-white/5 bg-black/20 backdrop-blur-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-white truncate">{user.name || "Unknown"}</p>
                  <p className="text-sm text-zinc-400 break-all">{user.email}</p>
                  <p className="text-xs text-zinc-500 mt-1">
                    {user.alwaysPro
                      ? "Pro (free list)"
                      : user.isPro
                        ? `Pro${user.proPurchasedAt ? ` since ${new Date(user.proPurchasedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}` : ""}`
                        : "Free"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button disabled={busyId === user.id} onClick={() => act(user, "sync")} className={button}>
                    Check Razorpay
                  </button>
                  {!user.alwaysPro && (
                    <button
                      disabled={busyId === user.id}
                      onClick={() => act(user, user.isPro ? "remove" : "grant")}
                      className={button}
                    >
                      {user.isPro ? "Remove Pro" : "Grant Pro"}
                    </button>
                  )}
                </div>
              </div>

              {user.payments.length > 0 && (
                <ul className="divide-y divide-white/5 text-xs text-zinc-400">
                  {user.payments.map((p) => (
                    <li key={p.id} className="py-2 flex flex-wrap gap-x-4 gap-y-1">
                      <span className="font-bold text-zinc-200">{p.status}</span>
                      <span>{p.plan === "PRO_MANUAL" ? "Granted by admin" : `₹${p.amount / 100}`}</span>
                      <span>{new Date(p.createdAt).toLocaleString("en-IN")}</span>
                      <span className="break-all">{p.razorpayPaymentId || p.razorpayOrderId}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
    </div>
  );
}
