"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";

const DOWNLOAD_URL = "/downloads/jamphy-iit-jam-physics-formula-book.pdf";
const DOWNLOAD_NAME = "Jamphy-IIT-JAM-Physics-Formula-Book.pdf";

function formatIST(dateInput) {
  try {
    return new Date(dateInput).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function PurchasesPage() {
  const { data: session, status } = useSession();
  const { navigateWithTransition } = useTransitionContext();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPurchases = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/formula-book/mine");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Could not load your purchases right now.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading purchases.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    const t = setTimeout(fetchPurchases, 0);
    return () => clearTimeout(t);
  }, [status, fetchPurchases]);

  const backdrop = (
    <div
      className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')",
      }}
    />
  );

  const navbar = (
    <nav className="border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Link
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/");
            }}
            className="shrink-0"
            aria-label="Jamphy Home"
          >
            <Image
              src="/jamphy2sized.png"
              alt="Jamphy"
              width={148}
              height={40}
              className="h-auto w-24 sm:w-32 object-contain shrink-0"
              priority
            />
          </Link>
          <span className="h-4 w-px bg-white/15 hidden sm:block" />
          <span className="font-light tracking-[0.2em] text-xs uppercase text-zinc-400 hidden sm:block">
            My Purchases
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            href="/formulas"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/formulas");
            }}
            className="text-xs font-light tracking-wider uppercase text-zinc-400 hover:text-white transition hidden sm:inline"
          >
            Formulas
          </Link>
          <InlineLofiPlayer />
          <UserMenu session={session} />
        </div>
      </div>
    </nav>
  );

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
        {backdrop}
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-transparent text-white flex flex-col font-sans relative z-0">
        {backdrop}
        {navbar}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-black/50 backdrop-blur-xl border border-white/10 rounded-2xl p-10 text-center max-w-md w-full space-y-6">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">Account</p>
              <h1 className="text-2xl font-light tracking-wide text-white">My Purchases</h1>
              <p className="text-sm font-light text-zinc-400">
                Sign in with Google to view your formula book downloads and Jamphy Pro status.
              </p>
            </div>
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/purchases" })}
              className="w-full py-3 rounded-xl bg-white text-black font-medium text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  const formulaOrders = data?.formulaOrders || [];
  const proPayments = data?.pro?.payments || [];
  const hasPro = Boolean(data?.pro?.isPro);
  const hasAnyPurchase = formulaOrders.length > 0 || hasPro || proPayments.length > 0;

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      {backdrop}
      {navbar}

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10">
        <header className="border-b border-white/10 pb-6 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500">
            Account Library
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
            My Purchases
          </h1>
          <p className="text-sm font-light text-zinc-400">
            Download your formula books and review your Jamphy orders anytime.
          </p>
        </header>

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-36 rounded-2xl bg-black/45 border border-white/[0.08]" />
            <div className="h-24 rounded-2xl bg-black/45 border border-white/[0.08]" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-6 text-center text-sm text-rose-200 space-y-3">
            <p>{error}</p>
            <button
              type="button"
              onClick={fetchPurchases}
              className="px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs uppercase tracking-[0.14em] text-zinc-200 hover:bg-white/[0.12] transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : !hasAnyPurchase ? (
          <div className="rounded-2xl border border-white/[0.08] bg-black/45 backdrop-blur-xl p-10 text-center space-y-4">
            <h2 className="text-xl font-light text-white">No purchases yet</h2>
            <p className="text-sm font-light text-zinc-400 max-w-sm mx-auto">
              Claim the IIT JAM Physics Formula Book for ₹0 on the Formulas page to add it to your library.
            </p>
            <Link
              href="/formulas"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/formulas");
              }}
              className="inline-flex px-6 py-2.5 rounded-xl bg-white text-black text-xs font-semibold uppercase tracking-[0.15em] hover:bg-zinc-200 transition"
            >
              Go to Formula Book →
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Formula Book Orders */}
            {formulaOrders.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-light">
                  Formula Books ({formulaOrders.length})
                </h2>
                <div className="space-y-3">
                  {formulaOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-xl p-5 flex flex-col sm:flex-row sm:items-center gap-5"
                    >
                      {/* Realistic Book Cover Thumbnail */}
                      <div className="shrink-0 self-center sm:self-auto">
                        <div className="relative w-20 aspect-[3/4.2] rounded-[3px] overflow-hidden shadow-[6px_8px_20px_rgba(0,0,0,0.7)] ring-1 ring-white/15">
                          <Image
                            src="/images/formula-book-cover.png"
                            alt="IIT JAM Physics Formula Book cover"
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/60 via-white/15 to-transparent"
                          />
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#f4c275]">
                          Digital PDF · Owned
                        </div>
                        <h3 className="text-lg font-light text-white">
                          IIT JAM Physics Formula Book
                        </h3>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs text-zinc-400 font-light tabular-nums">
                          <span>Order <span className="font-mono text-zinc-300">{order.id}</span></span>
                          <span>·</span>
                          <span>{formatIST(order.createdAt)}</span>
                          <span>·</span>
                          <span>
                            <span className="line-through text-zinc-500 mr-1">₹{order.originalPrice}</span>
                            <span className="text-emerald-400 font-medium">₹{order.pricePaid}</span>
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 flex justify-center sm:justify-end">
                        <a
                          href={order.downloadUrl || DOWNLOAD_URL}
                          download={DOWNLOAD_NAME}
                          className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-semibold uppercase tracking-[0.14em] transition whitespace-nowrap"
                        >
                          Download PDF ↓
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Jamphy Pro Membership */}
            {(hasPro || proPayments.length > 0) && (
              <section className="space-y-3">
                <h2 className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-light">
                  Memberships
                </h2>
                <div className="rounded-2xl border border-amber-500/25 bg-black/45 backdrop-blur-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                        Pro Member
                      </span>
                      <span className="text-xs text-zinc-500">Lifetime Access</span>
                    </div>
                    <h3 className="text-lg font-light text-white">Jamphy Pro Pass</h3>
                    <p className="text-xs text-zinc-400 font-light">
                      {data?.pro?.proPurchasedAt
                        ? `Activated on ${formatIST(data.pro.proPurchasedAt)}`
                        : "Active on your account"}
                    </p>
                  </div>
                  {proPayments[0] && (
                    <div className="text-xs text-zinc-400 tabular-nums sm:text-right">
                      <div className="text-emerald-400 font-medium">
                        ₹{Math.round((proPayments[0].amount || 0) / 100)} Paid
                      </div>
                      <div>{formatIST(proPayments[0].createdAt)}</div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
