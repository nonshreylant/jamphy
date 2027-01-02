import Link from "next/link";
import Image from "next/image";
import { questions } from "@/data/questions";
import { advancedQuestions } from "@/data/advancedQuestions";
import { PYQ_YEARS, SUBJECT_SLUGS } from "@/lib/pyqPages";

export const metadata = {
  title: "IIT JAM Physics Previous Year Question Papers (2015–2026) & TIFR/JEST",
  description:
    "Browse all 12 official IIT JAM Physics previous year question papers (2015–2026), chapter-wise PYQs across all 7 subjects, and 146 curated TIFR GS & JEST Physics questions.",
  alternates: { canonical: "/pyq" },
};

export default function PyqArchiveHub() {
  const yearCounts = {};
  for (const q of questions) {
    yearCounts[q.year] = (yearCounts[q.year] || 0) + 1;
  }

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0">
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.75)), url('/bgpicdarker.png')",
        }}
      />

      <nav className="border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0" aria-label="Jamphy Home">
            <Image
              src="/jamphy2sized.png"
              alt="Jamphy"
              width={148}
              height={40}
              className="h-auto w-24 sm:w-32 object-contain"
              priority
            />
          </Link>
          <div className="flex items-center gap-4 text-xs text-zinc-400">
            <Link href="/formulas" className="hidden sm:inline hover:text-white transition">
              Formula Sheet
            </Link>
            <Link
              href="/questions/year"
              className="whitespace-nowrap px-4 py-3 sm:py-2 rounded-full bg-white text-black font-semibold hover:bg-zinc-200 transition"
            >
              Open Practice Hub →
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-10 sm:space-y-14">
        <header className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">
            Complete Archive · {questions.length + advancedQuestions.length} Verified Questions
          </p>
          <h1 className="text-3xl sm:text-5xl font-light tracking-wide text-white">
            IIT JAM Physics Previous Year Papers (2015–2026)
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 font-light max-w-2xl leading-relaxed">
            Explore all 12 years of official IIT JAM Physics question papers (MCQ, MSQ &amp; NAT), subject-wise chapter banks, and curated TIFR GS &amp; JEST advanced problems with interactive solutions on Jamphy.
          </p>
        </header>

        {/* Year-wise Papers */}
        <section className="space-y-4">
          <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-400 font-medium">
            Year-wise IIT JAM Physics Papers
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {PYQ_YEARS.map((year) => (
              <Link
                key={year}
                href={`/pyq/${year}`}
                className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-xl p-4 hover:bg-white/[0.06] hover:border-white/25 transition"
              >
                <div className="text-lg font-medium text-white">IIT JAM {year}</div>
                <div className="text-xs text-zinc-400 font-light mt-1">
                  {yearCounts[year] || 60} Questions · Solved
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Subject-wise PYQs */}
        <section className="space-y-4">
          <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-400 font-medium">
            Subject-wise IIT JAM Physics PYQs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SUBJECT_SLUGS.map((s) => (
              <Link
                key={s.slug}
                href={`/pyq/${s.slug}`}
                className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-xl p-5 hover:bg-white/[0.06] hover:border-white/25 transition space-y-1.5"
              >
                <div className="text-base font-medium text-white">{s.shortName}</div>
                <p className="text-xs text-zinc-400 font-light leading-relaxed">{s.blurb}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Advanced TIFR & JEST */}
        <section className="space-y-4">
          <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-400 font-medium">
            Advanced Entrance Archive
          </h2>
          <Link
            href="/pyq/tifr-jest"
            className="block rounded-2xl border border-white/15 bg-black/50 backdrop-blur-xl p-6 hover:bg-white/[0.06] hover:border-white/30 transition"
          >
            <div className="text-lg font-medium text-white mb-1">
              TIFR GS (2026, 2025) &amp; JEST 2024 Physics Questions
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
              {advancedQuestions.length} curated, IIT JAM-syllabus-aligned advanced physics problems from TIFR GS 2027 &amp; 2026 Integrated PhD, TIFR GS 2025 Section A, and JEST 2024 with official keys and step-by-step solutions.
            </p>
          </Link>
        </section>
      </main>
    </div>
  );
}
