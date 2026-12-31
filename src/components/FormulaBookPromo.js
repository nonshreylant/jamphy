"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";

const TARGET_YEARS = ["2027", "2028", "2029+", "Just exploring"];
const STAGES = [
  "B.Sc. 1st / 2nd Year",
  "B.Sc. Final Year",
  "Graduate / Dropper",
  "M.Sc. / Working",
];
const CHALLENGES = [
  "Remembering formulas",
  "Numerical speed (NAT)",
  "Multi-select accuracy (MSQ)",
  "Conceptual theory",
  "Mock test consistency",
];

const DOWNLOAD_URL = "/downloads/jamphy-iit-jam-physics-formula-book.pdf";
const DOWNLOAD_NAME = "Jamphy-IIT-JAM-Physics-Formula-Book.pdf";

export default function FormulaBookPromo() {
  const { data: session } = useSession();

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [targetYear, setTargetYear] = useState("2027");
  const [currentStage, setCurrentStage] = useState("");
  const [biggestChallenge, setBiggestChallenge] = useState("");
  const [wishlistNote, setWishlistNote] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  const openModal = () => {
    if (!name && session?.user?.name) setName(session.user.name);
    if (!email && session?.user?.email) setEmail(session.user.email);
    setError("");
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/formula-book/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          age,
          targetYear,
          currentStage,
          biggestChallenge,
          wishlistNote,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order) {
        setError(data.error || "Could not complete your order. Please try again.");
        return;
      }
      setCompletedOrder(data.order);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Editorial Product Spotlight Card */}
      <section className="relative overflow-hidden rounded-2xl border border-[#f4c275]/25 bg-gradient-to-br from-[#0b132b]/90 via-black/75 to-black/85 backdrop-blur-xl p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#f4c275]/10 blur-3xl"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-7">
          {/* Amazon-style 3D Book Cover Mockup */}
          <div className="shrink-0 self-center sm:self-auto" style={{ perspective: "900px" }}>
            <div
              className="relative w-28 sm:w-32 aspect-[3/4.2] rounded-[4px] overflow-hidden shadow-[14px_16px_34px_rgba(0,0,0,0.8)] ring-1 ring-white/15 transition-transform duration-300 hover:scale-[1.03]"
              style={{ transform: "rotateY(-14deg) rotateX(2deg)" }}
            >
              <Image
                src="/images/formula-book-cover.png"
                alt="Jamphy IIT JAM Physics Formula Book cover"
                fill
                className="object-cover"
                sizes="128px"
                priority
              />
              {/* Subtle book spine groove & specular edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/65 via-white/20 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3.5 w-px bg-black/35"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.08]"
              />
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#f4c275]/15 border border-[#f4c275]/35 text-[#f4c275] text-[10px] font-medium uppercase tracking-[0.18em]">
                Best Formula Book
              </span>
              <span className="text-[11px] text-zinc-400 font-light tracking-wide">
                Digital PDF Edition
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-light tracking-wide text-white">
              Jamphy IIT JAM Physics Formula Book
            </h2>

            <p className="text-xs sm:text-sm font-light text-zinc-300 leading-relaxed max-w-lg mx-auto sm:mx-0">
              Every core formula for IIT JAM Physics in one clean, structured PDF — covering all seven syllabus subjects, validity conditions, and exam constants for rapid revision.
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10">
            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-sm text-zinc-500 line-through">₹99</span>
              <span className="text-3xl font-light text-white">₹0</span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-emerald-400 font-medium">
                Launch Offer
              </span>
            </div>

            {completedOrder ? (
              <a
                href={DOWNLOAD_URL}
                download={DOWNLOAD_NAME}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold uppercase tracking-[0.14em] transition whitespace-nowrap"
              >
                Download PDF ↓
              </a>
            ) : (
              <button
                type="button"
                onClick={openModal}
                className="px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-semibold uppercase tracking-[0.14em] transition cursor-pointer whitespace-nowrap"
              >
                Buy Now · ₹0
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ₹0 Checkout & Quick Student Survey Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[150] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="formula-book-modal-title"
            className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-[24px] bg-zinc-950/95 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10 bg-zinc-950/95 backdrop-blur-xl">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#f4c275]">
                  {completedOrder ? "Order Confirmed" : "Instant PDF Checkout"}
                </p>
                <h3
                  id="formula-book-modal-title"
                  className="text-base sm:text-lg font-medium text-white"
                >
                  IIT JAM Physics Formula Book
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close checkout"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full border border-white/10 text-zinc-400 hover:text-white hover:border-white/30 flex items-center justify-center transition cursor-pointer"
              >
                ×
              </button>
            </div>

            {completedOrder ? (
              <div className="p-6 sm:p-8 text-center space-y-5">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center text-xl">
                  ✓
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xl font-light text-white">Your formula book is ready</h4>
                  <p className="text-xs sm:text-sm text-zinc-400 font-light">
                    Order <span className="font-mono text-zinc-200">{completedOrder.id}</span> · Paid{" "}
                    <span className="text-emerald-400 font-medium">₹0</span>{" "}
                    <span className="line-through text-zinc-500">₹99</span>
                  </p>
                </div>

                <a
                  href={completedOrder.downloadUrl || DOWNLOAD_URL}
                  download={DOWNLOAD_NAME}
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-semibold uppercase tracking-[0.15em] transition"
                >
                  <span>Download Formula Book (PDF)</span>
                  <span>↓</span>
                </a>

                <Link
                  href="/purchases"
                  onClick={() => setIsOpen(false)}
                  className="inline-block text-xs text-zinc-300 hover:text-white underline underline-offset-4 transition"
                >
                  View in My Purchases →
                </Link>

                <p className="text-[11px] text-zinc-500 font-light">
                  Save it to your phone or laptop for offline revision. Thank you for helping us shape future Jamphy resources.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
                {/* Price Summary with Cover Thumbnail */}
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between gap-3 text-xs tabular-nums">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-10 aspect-[3/4.2] rounded-[2px] overflow-hidden shrink-0 ring-1 ring-white/15">
                      <Image
                        src="/images/formula-book-cover.png"
                        alt="Formula Book cover"
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white font-medium truncate">Formula Book PDF</div>
                      <div className="text-[11px] text-zinc-500">All 7 Subjects</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-zinc-500 line-through">₹99</span>
                    <span className="text-base font-medium text-emerald-400">₹0</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="fb-name" className="block text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                      Full Name *
                    </label>
                    <input
                      id="fb-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-white/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="fb-age" className="block text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                      Age *
                    </label>
                    <input
                      id="fb-age"
                      type="number"
                      min={14}
                      max={70}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 21"
                      className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-white/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition tabular-nums"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="fb-email" className="block text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    Email *
                  </label>
                  <input
                    id="fb-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-white/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition"
                  />
                </div>

                {/* Q1 */}
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    1. Which IIT JAM year are you targeting? *
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {TARGET_YEARS.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setTargetYear(yr)}
                        className={`px-3.5 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          targetYear === yr
                            ? "bg-white text-black border-white font-medium"
                            : "bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/30"
                        }`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Q2 */}
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    2. What is your current stage? *
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STAGES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCurrentStage(st)}
                        className={`px-3.5 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          currentStage === st
                            ? "bg-white text-black border-white font-medium"
                            : "bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/30"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Q3 */}
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    3. What is your biggest challenge in JAM Physics? *
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {CHALLENGES.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setBiggestChallenge(ch)}
                        className={`px-3.5 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          biggestChallenge === ch
                            ? "bg-white text-black border-white font-medium"
                            : "bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/30"
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional Product Feedback */}
                <div className="space-y-1.5">
                  <label htmlFor="fb-note" className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                    What should we build next? (optional)
                  </label>
                  <textarea
                    id="fb-note"
                    rows={2}
                    maxLength={400}
                    value={wishlistNote}
                    onChange={(e) => setWishlistNote(e.target.value)}
                    placeholder="e.g. Solved PYQ booklet, chapter-wise short notes, video solutions..."
                    className="w-full rounded-xl bg-black/50 border border-white/10 focus:border-white/30 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition resize-none"
                  />
                </div>

                {error && (
                  <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || !currentStage || !biggestChallenge}
                  className="w-full py-3.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-40 text-black text-xs font-semibold uppercase tracking-[0.15em] transition cursor-pointer"
                >
                  {isSubmitting ? "Processing..." : "Complete ₹0 Order & Unlock PDF"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
