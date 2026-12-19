"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function TermsOfServicePage() {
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
              Terms of Service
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
            Terms &amp; Conditions
          </h1>
          <p className="text-sm font-light text-zinc-400 max-w-2xl leading-relaxed">
            The rules and terms governing your access to Jamphy&apos;s IIT JAM Physics practice bank, custom mock tests, live study rooms, analytics, and Jamphy Pro Pass.
          </p>
        </header>

        <article className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-10 space-y-10 text-zinc-300 text-sm sm:text-base font-light leading-relaxed">
          <p>
            Welcome to <span className="text-white font-normal">Jamphy</span>. These Terms &amp; Conditions (&quot;Terms&quot;) govern your access to and use of the Jamphy website, question bank, solutions, mock tests, analytics, and related services (collectively, the &quot;Services&quot;). By accessing or using Jamphy, you agree to be bound by these Terms.
          </p>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              1. Educational Purpose
            </h2>
            <p>
              Jamphy provides past IIT JAM Physics questions, worked solutions, analytics, and practice tools solely for personal, non-commercial educational preparation. While we carefully cross-check answers against official IIT JAM answer keys, Jamphy is an independent study platform and is not affiliated with or endorsed by any IIT or JAM organizing institute.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              2. Eligibility &amp; User Accounts
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
              <li>You must be legally capable of agreeing to these Terms, or use the platform with parent/guardian permission.</li>
              <li>You are responsible for maintaining the security of your signed-in account and all activity under it.</li>
              <li>Account sharing, credential resale, or automated scraping of platform content is strictly prohibited.</li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              3. Jamphy Pro Pass &amp; Payments
            </h2>
            <p>
              Jamphy offers an optional one-time <span className="text-white font-normal">Jamphy Pro Pass (₹499)</span> that unlocks lifetime access on your account to Custom Tests, Live Study Rooms, JAM &amp; Personal Analytics, the Year-wise PYQ Section, and advanced filters.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
              <li>All payments are processed securely in INR via Razorpay.</li>
              <li>Pro access is activated immediately upon cryptographic payment verification and is tied to your Jamphy account.</li>
              <li>Because Jamphy Pro provides instant digital access to all features, payments are generally non-refundable once unlocked. If you experience a duplicate charge or a verified payment fails to activate Pro access, contact us within 7 days with your Razorpay Payment ID for prompt resolution or refund review.</li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              4. Acceptable Use
            </h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
              <li>Attempt to bypass access controls, payment verification, or platform security</li>
              <li>Scrape, mirror, redistribute, or commercially exploit solutions, code, or design assets</li>
              <li>Post abusive, spam, or harmful content in comments or live study rooms</li>
              <li>Disrupt service availability or impersonate other users or administrators</li>
            </ul>
            <p>We reserve the right to warn, suspend, or terminate accounts that violate these rules.</p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              5. Intellectual Property
            </h2>
            <p>
              Original step-by-step solutions, syllabus taxonomy, interface design, branding, graphics, and source code on Jamphy are owned by Jamphy and protected under applicable intellectual property laws. Past examination question statements are included strictly for educational practice and reference.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              6. Service Availability &amp; Disclaimers
            </h2>
            <p>
              The Services are provided on an &quot;as is&quot; and &quot;as available&quot; basis. We strive for high uptime and solution accuracy, but do not warrant uninterrupted operation or guarantee specific examination outcomes. To the fullest extent permitted by law, Jamphy shall not be liable for indirect, incidental, or consequential damages arising from use of the platform.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              7. Governing Law &amp; Changes
            </h2>
            <p>
              These Terms are governed by the laws of India, with disputes subject to the jurisdiction of the courts in Delhi, India. We may update these Terms periodically; continued use after updates are posted constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              8. Contact
            </h2>
            <p>
              For questions about these Terms, billing, or account support, contact:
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
            <Link href="/privacy" onClick={(e) => { e.preventDefault(); navigateWithTransition("/privacy"); }} className="hover:text-white transition">
              Privacy Policy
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
