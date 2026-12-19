"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession, signIn } from "next-auth/react";
import { usePro } from "./ProProvider";
import { useTransitionContext } from "./TransitionProvider";
import UserMenu from "./UserMenu";
import InlineLofiPlayer from "./InlineLofiPlayer";

export default function ProPaywallCard({
  title = "Jamphy Pro Feature",
  featureName = "Jamphy Pro",
  description = "Upgrade to Jamphy Pro with a one-time payment of ₹499 to unlock full access.",
  backHref = "/questions",
  backLabel = "Back to Questions",
}) {
  const { data: session, status } = useSession();
  const { openUpgradeModal } = usePro();
  const { navigateWithTransition } = useTransitionContext();

  return (
    <div className="min-h-screen bg-transparent text-white flex flex-col font-sans relative z-0">
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')",
        }}
      />

      <nav className="border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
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
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <InlineLofiPlayer />
            <UserMenu session={session} />
          </div>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="relative w-full max-w-lg bg-black/55 backdrop-blur-xl border border-white/10 rounded-2xl p-8 sm:p-10 text-center shadow-2xl overflow-hidden">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-amber-300/90 mb-3">
            Jamphy Pro · ₹499 One-Time
          </p>

          <h1 className="text-2xl sm:text-3xl font-light tracking-wide text-white mb-3">
            {title}
          </h1>
          <p className="text-sm font-light text-zinc-400 leading-relaxed mb-8">{description}</p>

          <div className="space-y-3">
            {status === "unauthenticated" ? (
              <button
                type="button"
                onClick={() => signIn("google")}
                className="w-full py-3.5 rounded-xl bg-white text-black font-medium text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition cursor-pointer"
              >
                Sign in with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openUpgradeModal(featureName)}
                className="w-full py-3.5 rounded-xl bg-white text-black font-medium text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition cursor-pointer"
              >
                Unlock Pro for ₹499
              </button>
            )}

            <Link
              href={backHref}
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition(backHref);
              }}
              className="block w-full py-3 rounded-xl bg-white/[0.04] border border-white/10 text-zinc-300 hover:text-white hover:bg-white/[0.08] transition text-xs uppercase tracking-[0.15em] font-light"
            >
              {backLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
