"use client";

import { useEffect, useRef, useState } from "react";

const TEXT = {
  grant: { title: "Grant Pro", note: "This person gets Pro for free.", button: "Grant Pro" },
  remove: { title: "Remove Pro", note: "They lose Pro now. This does not refund any money.", button: "Remove Pro" },
  refund: {
    title: "Refund payment",
    note: "The money goes back through Razorpay and can't be undone. Refunding everything that's left also removes Pro.",
    button: "Send refund",
  },
};

// Confirms an admin action and collects the reason that goes in the log.
export default function ReasonDialog({ request, onCancel, onConfirm }) {
  const { action, user, payment, refundable } = request;
  const [reason, setReason] = useState("");
  const [rupees, setRupees] = useState(refundable ? String(refundable / 100) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requestId] = useState(() => crypto.randomUUID());
  const dialogRef = useRef(null);
  const text = TEXT[action];

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const amount = Math.round(Number(rupees) * 100);
    if (action === "refund" && !(amount >= 100 && amount <= refundable)) {
      setError(`Enter an amount from ₹1 to ₹${refundable / 100}.`);
      return;
    }
    setBusy(true);
    setError("");
    const problem = await onConfirm({
      reason: reason.trim(),
      ...(action === "refund" ? { paymentId: payment.id, amount, requestId } : {}),
    });
    if (problem) {
      setError(problem);
      setBusy(false);
    }
  };

  const field =
    "mt-2 w-full rounded-xl bg-black border border-zinc-700 px-4 py-3 text-sm text-white outline-none focus:border-zinc-400";

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      aria-labelledby="reason-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-6 text-white backdrop:bg-black/70"
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <h3 id="reason-title" className="text-xl font-bold">{text.title}</h3>
          <p className="mt-1 text-sm text-zinc-300 break-all">{user.email}</p>
          <p className="mt-3 text-sm text-zinc-400">{text.note}</p>
        </div>

        {action === "refund" && (
          <label className="block text-sm text-zinc-300">
            Amount in rupees
            <input
              type="number"
              inputMode="decimal"
              min="1"
              max={refundable / 100}
              step="0.01"
              required
              value={rupees}
              onChange={(e) => setRupees(e.target.value)}
              className={field}
            />
          </label>
        )}

        <label className="block text-sm text-zinc-300">
          Reason
          <textarea
            required
            minLength={3}
            maxLength={300}
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={field}
          />
        </label>

        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" disabled={busy} onClick={onCancel} className="px-4 py-3 text-sm text-zinc-300 disabled:opacity-50">
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || reason.trim().length < 3}
            className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-black disabled:opacity-40"
          >
            {busy ? "Working..." : text.button}
          </button>
        </div>
      </form>
    </dialog>
  );
}
