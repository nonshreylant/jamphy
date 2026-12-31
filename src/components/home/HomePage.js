"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signIn, signOut } from "next-auth/react";
import UserMenu from "@/components/UserMenu";
import InvitesMenu from "@/components/InvitesMenu";
import ActivityRing from "@/components/ActivityRing";
import GoalSettingsModal from "@/components/GoalSettingsModal";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";
import { motion, AnimatePresence } from "framer-motion";
import { PYQ_YEARS, SUBJECT_SLUGS } from "@/lib/pyqPages";

let hasLoadedSplash = false;

export default function HomePage({ children }) {
  const { data: session, status } = useSession();
  const { navigateWithTransition } = useTransitionContext();
  const cursorRef = useRef(null);
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const [showSplash, setShowSplash] = useState(!hasLoadedSplash);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }).toLowerCase());
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!hasLoadedSplash) {
      const timer = setTimeout(() => {
        setShowSplash(false);
        hasLoadedSplash = true;
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updatePointerType = () => setHasFinePointer(mediaQuery.matches);
    updatePointerType();
    mediaQuery.addEventListener?.("change", updatePointerType);
    return () => mediaQuery.removeEventListener?.("change", updatePointerType);
  }, []);

  useEffect(() => {
    if (!hasFinePointer) return;

    let mouseX = -100;
    let mouseY = -100;

    let currentX = -100;
    let currentY = -100;

    const moveCursor = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener("mousemove", moveCursor, { passive: true });

    let animationFrameId;

    const animate = () => {
      currentX += (mouseX - currentX) * 0.35;
      currentY += (mouseY - currentY) * 0.35;

      if (cursorRef.current) {
        cursorRef.current.style.transform =
          `translate3d(${currentX}px, ${currentY}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      cancelAnimationFrame(animationFrameId);
    };
  }, [hasFinePointer]);

  return (
    <>
      <div 
        className="relative w-full h-[100dvh] min-h-[100dvh] overflow-hidden flex flex-col bg-zinc-950 font-sans"
        style={{
          backgroundImage: "url('/jamphybg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat"
        }}
      >
        {/* SMOOTH CURSOR — Desktop mouse/trackpad only, hidden on mobile/touch */}
        {hasFinePointer && (
          <div
            ref={cursorRef}
            className="hidden md:block fixed top-0 left-0 w-6 h-6 rounded-full border border-white pointer-events-none z-[9999] mix-blend-difference -translate-x-1/2 -translate-y-1/2"
          />
        )}

        {/* Minimalist Top Navbar */}
        <nav className="absolute top-0 w-full px-4 sm:px-8 pt-[max(1rem,env(safe-area-inset-top))] pb-4 sm:py-6 flex items-center justify-between gap-2 z-50 text-xs font-medium tracking-wide text-white/90">
          <div className="flex-1 flex items-center gap-2 sm:gap-4 min-w-0">
            <span className="opacity-80 truncate">{currentTime || "..."}</span>
          </div>
          
          <div className="flex items-center justify-center gap-2 shrink-0">
            <InlineLofiPlayer />
          </div>

          <div className="flex-1 flex justify-end gap-3 sm:gap-6 items-center min-w-0">
            {session?.user && <InvitesMenu />}
            <UserMenu session={session} />
          </div>
        </nav>

        {/* HUGE Centered Logo */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[58%] z-10 flex flex-col items-center justify-center w-full px-6"
        >
          <Image
            src="/jamphybetter.png"
            alt="Jamphy — IIT JAM Physics PYQs, Mock Tests and TIFR JEST Preparation"
            width={700}
            height={200}
            className="w-full max-w-[300px] sm:max-w-[520px] md:max-w-[700px] h-auto object-contain drop-shadow-2xl opacity-90"
            priority
          />
        </motion.div>

        {/* Seamless bottom melt into the StarStory section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 sm:h-60 z-[5]"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,1) 100%)",
          }}
        />

        {/* Apple-style Blurry Glass Pill */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
          className="absolute bottom-[max(3.75rem,calc(env(safe-area-inset-bottom)+2rem))] sm:bottom-16 left-1/2 -translate-x-1/2 z-10 flex items-center justify-center px-7 sm:px-10 py-3.5 sm:py-4 rounded-[2rem] bg-white/[0.06] sm:bg-white/[0.04] backdrop-blur-[40px] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] transition-all hover:bg-white/[0.08] active:scale-95 whitespace-nowrap"
        >
          <Link
            href="/questions"
            onClick={(e) => {
              e.preventDefault();
              if (status === "unauthenticated") {
                signIn("google", { callbackUrl: "/questions" });
              } else {
                navigateWithTransition("/questions");
              }
            }}
            className="flex items-center gap-2 text-white/90 text-sm font-medium tracking-wide"
          >
            Explore Questions
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </Link>
        </motion.div>

        {/* Subtle Scroll Cue */}
        <motion.button
          type="button"
          aria-label="Scroll down to explore"
          onClick={() => {
            document.getElementById("story")?.scrollIntoView({ behavior: "smooth" });
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="absolute bottom-[max(0.85rem,env(safe-area-inset-bottom))] sm:bottom-5 left-1/2 -translate-x-1/2 z-10 p-2 text-white/70 hover:text-white transition-colors cursor-pointer"
        >
          <motion.svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <polyline points="6 9 12 15 18 9" />
          </motion.svg>
        </motion.button>
      </div>

      {children}

      {/* Quiet Below-the-Fold Archive & Index Footer (Preserves 100dvh Hero Above the Fold) */}
      <footer className="relative z-10 w-full bg-zinc-950 border-t border-white/[0.07] text-zinc-400 font-sans">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-14 sm:py-20 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">
              IIT JAM Physics · TIFR GS · JEST
            </p>
            <h1 className="text-xl sm:text-2xl font-light tracking-tight text-white/95">
              Jamphy — IIT JAM Physics PYQs (2015–2026), CBT Mock Tests &amp; Formula Sheet
            </h1>
            <p className="text-sm font-light leading-relaxed text-zinc-400">
              Practice 720 solved IIT JAM Physics previous year questions across all 7 syllabus
              subjects with official MCQ, MSQ &amp; NAT marking, 146 curated TIFR GS &amp; JEST
              advanced physics problems, 3-hour timed mock papers, a built-in scientific
              calculator, and a complete revision formula sheet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 pt-8 border-t border-white/[0.06] text-sm font-light">
            <div className="space-y-3">
              <h2 className="whitespace-nowrap text-[11px] uppercase tracking-[0.18em] text-zinc-500 font-normal">
                Year-wise PYQ Papers
              </h2>
              <div className="grid w-fit grid-cols-3 gap-x-6 gap-y-1.5 tabular-nums">
                {PYQ_YEARS.map((year) => (
                  <Link
                    key={year}
                    href={`/questions?year=${year}`}
                    className="text-zinc-400 hover:text-white transition-colors"
                  >
                    JAM {year}
                  </Link>
                ))}
                <Link href="/questions?tab=year" className="text-zinc-200 hover:text-white transition-colors">
                  All Papers
                </Link>
                <Link
                  href="/questions?advanced=1"
                  className="col-span-2 text-zinc-200 hover:text-white transition-colors"
                >
                  TIFR &amp; JEST
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="whitespace-nowrap text-[11px] uppercase tracking-[0.18em] text-zinc-500 font-normal">
                Subject-wise PYQ Bank
              </h2>
              <ul className="space-y-1.5">
                {SUBJECT_SLUGS.map((sub) => (
                  <li key={sub.slug}>
                    <Link
                      href={`/questions?subject=${sub.subjectId}`}
                      className="text-zinc-400 hover:text-white transition-colors"
                    >
                      {sub.shortName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="whitespace-nowrap text-[11px] uppercase tracking-[0.18em] text-zinc-500 font-normal">
                Study Tools &amp; Info
              </h2>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/formulas" className="text-zinc-400 hover:text-white transition-colors">
                    IIT JAM Physics Formula Sheet
                  </Link>
                </li>
                <li>
                  <Link href="/analytics" className="text-zinc-400 hover:text-white transition-colors">
                    Exam Weightage &amp; Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/sprint" className="text-zinc-400 hover:text-white transition-colors">
                    Sprint Mode
                  </Link>
                </li>
                <li>
                  <Link href="/tests" className="text-zinc-400 hover:text-white transition-colors">
                    Mock Test History
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-zinc-400 hover:text-white transition-colors">
                    About Jamphy
                  </Link>
                </li>
                <li className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                  <Link href="/contact" className="hover:text-zinc-300 transition-colors">
                    Contact
                  </Link>
                  <Link href="/privacy" className="hover:text-zinc-300 transition-colors">
                    Privacy
                  </Link>
                  <Link href="/terms" className="hover:text-zinc-300 transition-colors">
                    Terms
                  </Link>
                  <Link href="/admin" className="hover:text-zinc-300 transition-colors">
                    Admin
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-zinc-600">
            <span>© {new Date().getFullYear()} Jamphy. Built for IIT JAM, TIFR GS &amp; JEST Physics aspirants.</span>
            <span>jamphy.com</span>
          </div>
        </div>
      </footer>
    </>
  );
}