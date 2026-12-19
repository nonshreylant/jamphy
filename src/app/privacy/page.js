"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function PrivacyPage() {
  const { data: session } = useSession();
  const { navigateWithTransition } = useTransitionContext();

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')",
        }}
      />

      {/* Sticky Jamphy Glass Navbar */}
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
              Privacy Policy
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              href="/questions"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/questions");
              }}
              className="text-xs font-light tracking-wider uppercase text-zinc-400 hover:text-white transition hidden md:inline-flex items-center gap-1.5"
            >
              <span>Questions</span>
              <span className="text-zinc-600">→</span>
            </Link>
            <InlineLofiPlayer />
            <UserMenu session={session} />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10">
        <header className="border-b border-white/10 pb-8 space-y-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500">
            Legal · Last Updated December 2026
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
            Privacy Policy
          </h1>
          <p className="text-sm font-light text-zinc-400 max-w-2xl leading-relaxed">
            How Jamphy collects, uses, stores, and safeguards your information when you practice IIT JAM Physics questions, track analytics, or unlock Jamphy Pro.
          </p>
        </header>

        <article className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-10 space-y-10 text-zinc-300 text-sm sm:text-base font-light leading-relaxed">
          <p>
            Welcome to <span className="text-white font-normal">Jamphy</span>. We value your privacy and are committed to protecting your personal information. This Privacy Policy explains how Jamphy collects, uses, stores, and safeguards information when you access or use our website, educational resources, and related services.
          </p>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              1. About Jamphy
            </h2>
            <p>
              Jamphy is an educational platform designed to help students prepare for the IIT JAM Physics examination through past year question papers, detailed solutions, custom mock tests, live study rooms, spaced-repetition review, and performance analytics.
            </p>
          </section>

          <section className="space-y-4 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              2. Information We Collect
            </h2>

            <div className="space-y-2">
              <h3 className="text-sm uppercase tracking-[0.16em] text-zinc-400 font-medium pt-1">
                Account &amp; Profile Information
              </h3>
              <p>When you sign in (such as via Google OAuth) or contact us, we may collect:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
                <li>Name and display profile image</li>
                <li>Email address</li>
                <li>Account preferences, study goals, and support inquiries</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm uppercase tracking-[0.16em] text-zinc-400 font-medium pt-2">
                Learning &amp; Performance Data
              </h3>
              <p>To power your analytics, streaks, and Mistakes Vault, Jamphy stores:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
                <li>Questions attempted, answers submitted, and time taken</li>
                <li>Saved bookmarks, custom test results, and accuracy metrics</li>
                <li>Study streaks, live room participation, and social follow relationships</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm uppercase tracking-[0.16em] text-zinc-400 font-medium pt-2">
                Payment Information
              </h3>
              <p>
                Purchases of the Jamphy Pro Pass are processed securely by <span className="text-white font-normal">Razorpay</span>. Jamphy does not store your card numbers, UPI PINs, or netbanking credentials. We only store payment reference IDs, order IDs, payment status, and purchase timestamps required to activate and verify your Pro access.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm uppercase tracking-[0.16em] text-zinc-400 font-medium pt-2">
                Technical &amp; Usage Information
              </h3>
              <p>Standard server and session logs may record browser type, device type, pages visited, and timestamps to maintain reliability and security.</p>
            </div>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
              <li>Operate, maintain, and personalize your Jamphy study experience</li>
              <li>Track your question attempts, accuracy trends, and study streaks</li>
              <li>Process and verify Jamphy Pro Pass entitlements</li>
              <li>Respond to support requests, question reports, and feedback</li>
              <li>Prevent misuse, unauthorized access, or fraudulent activity</li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              4. Cookies &amp; Session Storage
            </h2>
            <p>
              Jamphy uses essential authentication cookies and local browser storage to keep you signed in, remember your interface preferences, and deliver smooth navigation. Disabling essential cookies may prevent signing in or saving progress.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              5. Sharing of Information
            </h2>
            <p>
              Jamphy does not sell, rent, or trade your personal information. Data is shared only with trusted infrastructure and payment providers (such as Google authentication, hosting/database providers, and Razorpay for payments) strictly as needed to operate the platform, or when required by law.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              6. Data Security &amp; Retention
            </h2>
            <p>
              We apply reasonable technical and organizational safeguards—including encrypted HTTPS transport, server-side signature verification for payments, and scoped authentication tokens—to protect your data. We retain account and learning records while your account remains active or as required by applicable law.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              7. Your Rights
            </h2>
            <p>
              You may request access to, correction of, or deletion of your personal account data at any time by contacting us at the email address below.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              8. Updates &amp; Contact
            </h2>
            <p>
              We may revise this Privacy Policy from time to time. Changes take effect once posted on this page. For any privacy questions or data requests, reach out to:
            </p>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.18em] text-zinc-500">Jamphy Support</span>
              <a
                href="mailto:jamphy.admin@gmail.com"
                className="text-sm text-white hover:text-zinc-300 underline underline-offset-4 transition"
              >
                jamphy.admin@gmail.com
              </a>
            </div>
          </section>
        </article>

        {/* Cross-navigation Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs font-light text-zinc-500">
          <span>© {new Date().getFullYear()} Jamphy</span>
          <div className="flex items-center gap-6">
            <Link href="/terms" onClick={(e) => { e.preventDefault(); navigateWithTransition("/terms"); }} className="hover:text-white transition">
              Terms of Service
            </Link>
            <Link href="/about" onClick={(e) => { e.preventDefault(); navigateWithTransition("/about"); }} className="hover:text-white transition">
              About
            </Link>
            <Link href="/contact" onClick={(e) => { e.preventDefault(); navigateWithTransition("/contact"); }} className="hover:text-white transition">
              Contact
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
