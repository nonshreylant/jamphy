"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";

export default function AboutPage() {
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
              About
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
            IIT JAM Physics Preparation
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
            About Jamphy
          </h1>
          <p className="text-sm font-light text-zinc-400 max-w-2xl leading-relaxed">
            A calm, focused, math-ready workspace built specifically for mastering IIT JAM Physics.
          </p>
        </header>

        <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-10 space-y-10 text-zinc-300 text-sm sm:text-base font-light leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              Our Mission
            </h2>
            <p>
              At Jamphy, our mission is to make rigorous undergraduate physics preparation clear, structured, and distraction-free. We replace scattered PDFs and messy answer sheets with cleanly typeset LaTeX equations, official answer keys, and step-by-step derivations.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              What We Offer
            </h2>
            <p>
              Browse 12 complete years of official IIT JAM Physics papers (2015–2026) filtered down to exact subtopics and sub-subtopics, simulate timed mock exams, study live with friends, revisit tricky problems in your Mistakes Vault, and track long-term exam and personal accuracy trends.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/[0.06] pt-8">
            <h2 className="text-lg sm:text-xl font-normal tracking-wide text-white">
              Who It&apos;s Built For
            </h2>
            <p>
              Jamphy is crafted for B.Sc. and undergraduate physics aspirants preparing for IIT JAM Physics who want depth, clarity, and speed without clutter.
            </p>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs font-light text-zinc-500">
          <span>© {new Date().getFullYear()} Jamphy</span>
          <div className="flex items-center gap-6">
            <Link href="/privacy" onClick={(e) => { e.preventDefault(); navigateWithTransition("/privacy"); }} className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link href="/terms" onClick={(e) => { e.preventDefault(); navigateWithTransition("/terms"); }} className="hover:text-white transition">
              Terms of Service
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
