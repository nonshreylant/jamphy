"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import PaymentsLedger from "./PaymentsLedger";
import ReasonDialog from "./ReasonDialog";
import { AdminLog, BankPayouts } from "./PaymentRecords";
import { rupees, when } from "./paymentFormat";

const leftToRefund = (payment) =>
  payment.status === "PAID" && payment.razorpayPaymentId
    ? payment.amount -
      payment.refunds.filter((item) => item.status !== "FAILED").reduce((sum, item) => sum + item.amount, 0)
    : 0;

const REFUND_STATUS = { PENDING: "on its way", PROCESSED: "done", FAILED: "failed" };

export default function PaymentsPanel() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState(null);
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [request, setRequest] = useState(null);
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

  // Returns the problem as text, or nothing if it worked.
  const act = async (user, action, details = {}) => {
    setBusyId(user.id);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, action, ...details }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
      setMessage(`${user.email}: ${data.message}`);
      setRequest(null);
      return "";
    } catch (err) {
      return err.message || "Something went wrong";
    } finally {
      setBusyId(null);
      mutate((key) => typeof key === "string" && /^\/api\/admin\/payments\/(ledger|log)/.test(key));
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
          Find anyone to see their payments, refund them, or grant and remove Pro.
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
                  <button disabled={busyId === user.id} onClick={async () => {
                      const problem = await act(user, "sync");
                      if (problem) setMessage(`${user.email}: ${problem}`);
                    }} className={button}>
                    Check Razorpay
                  </button>
                  {!user.alwaysPro && (
                    <button
                      disabled={busyId === user.id}
                      onClick={() => setRequest({ user, action: user.isPro ? "remove" : "grant" })}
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
                    <li key={p.id} className="py-3 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="font-bold text-zinc-200">{p.status}</span>
                        <span>{p.plan === "PRO_MANUAL" ? "Granted by admin" : rupees(p.amount)}</span>
                        <span>{when(p.createdAt)}</span>
                        <span className="break-all">{p.razorpayPaymentId || p.razorpayOrderId}</span>
                        {leftToRefund(p) > 0 && (
                          <button
                            disabled={busyId === user.id}
                            onClick={() => setRequest({ user, action: "refund", payment: p, refundable: leftToRefund(p) })}
                            className={`${button} sm:ml-auto`}
                          >
                            Refund
                          </button>
                        )}
                      </div>
                      {p.refunds.map((item) => (
                        <p key={item.id} className="text-red-300">
                          {rupees(item.amount)} refund {REFUND_STATUS[item.status] || item.status}, {when(item.createdAt)}
                        </p>
                      ))}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>

      <BankPayouts />
      <AdminLog />

      {request && (
        <ReasonDialog
          request={request}
          onCancel={() => setRequest(null)}
          onConfirm={(details) => act(request.user, request.action, details)}
        />
      )}
    </div>
  );
}
