import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import MathText from "@/components/MathText";
import { questions } from "@/data/questions";
import { advancedQuestions } from "@/data/advancedQuestions";
import { syllabus } from "@/data/syllabus";
import { getSiteUrl } from "@/lib/seo";
import {
  PYQ_YEARS,
  SUBJECT_SLUGS,
  getAllPyqSlugs,
  getSubjectMetaBySlug,
} from "@/lib/pyqPages";

export function generateStaticParams() {
  return getAllPyqSlugs().map((slug) => ({ slug }));
}

function getPageData(slug) {
  const yearNum = Number(slug);
  if (PYQ_YEARS.includes(yearNum)) {
    const list = questions
      .filter((q) => Number(q.year) === yearNum)
      .sort((a, b) => Number(a.id) - Number(b.id));
    return {
      kind: "year",
      slug,
      year: yearNum,
      title: `IIT JAM ${yearNum} Physics Question Paper with Solutions`,
      h1: `IIT JAM ${yearNum} Physics Question Paper`,
      description: `Practice all ${list.length} official IIT JAM ${yearNum} Physics previous year questions (Section A MCQ, Section B MSQ, Section C NAT) with verified answer keys, chapter breakdown, and step-by-step solutions on Jamphy.`,
      items: list,
    };
  }

  if (slug === "tifr-jest") {
    return {
      kind: "advanced",
      slug,
      title: "TIFR GS (2026, 2025) & JEST 2024 Physics Solved Questions",
      h1: "TIFR GS & JEST Physics Question Bank",
      description: `Solve ${advancedQuestions.length} curated IIT JAM-syllabus-aligned advanced physics questions from TIFR GS 2027 & 2026 Int-PhD, TIFR GS 2025 Section A, and JEST 2024 with official answer keys and solutions.`,
      items: advancedQuestions,
    };
  }

  const subjectMeta = getSubjectMetaBySlug(slug);
  if (subjectMeta) {
    const syl = subjectMeta.syllabus;
    const list = questions
      .filter(
        (q) =>
          q.subjectId === subjectMeta.subjectId ||
          syl?.subtopics?.includes(q.subject)
      )
      .sort((a, b) => Number(b.year) - Number(a.year) || Number(a.id) - Number(b.id));
    return {
      kind: "subject",
      slug,
      subjectMeta,
      title: subjectMeta.seoTitle,
      h1: `${subjectMeta.shortName} — IIT JAM Physics PYQs`,
      description: `Practice ${list.length} chapter-wise IIT JAM Physics previous year questions (2015–2026) in ${subjectMeta.shortName}: ${subjectMeta.blurb}`,
      items: list,
    };
  }

  return null;
}

export async function generateMetadata({ params }) {
  const resolved = await params;
  const data = getPageData(resolved.slug);
  if (!data) return { title: "PYQ Archive Not Found" };
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: `/pyq/${data.slug}` },
    openGraph: {
      title: `${data.title} | Jamphy`,
      description: data.description,
    },
  };
}

export default async function PyqSlugPage({ params }) {
  const resolved = await params;
  const data = getPageData(resolved.slug);
  if (!data) notFound();

  const siteUrl = getSiteUrl();
  const mcqCount = data.items.filter((q) => q.type === "MCQ").length;
  const msqCount = data.items.filter((q) => q.type === "MSQ").length;
  const natCount = data.items.filter((q) => q.type === "NAT").length;

  // Topic breakdown summary
  const topicCounts = {};
  for (const q of data.items) {
    const label = q.subject || "Physics";
    topicCounts[label] = (topicCounts[label] || 0) + 1;
  }
  const topTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  // Show first 25 questions publicly as rich crawlable preview, and drive interactive solving + full 3-Hr CBT mock to /questions
  const previewItems = data.items.slice(0, 25);

  const practiceHref =
    data.kind === "year"
      ? `/questions/year/${data.year}`
      : data.kind === "subject"
        ? `/questions/subject/${data.subjectMeta.slug}`
        : "/questions/advanced";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: data.title,
    description: data.description,
    url: `${siteUrl}/pyq/${data.slug}`,
    educationalLevel: "Undergraduate Physics (B.Sc.)",
    learningResourceType: "Practice Problems",
    provider: {
      "@type": "EducationalOrganization",
      name: "Jamphy",
      url: siteUrl,
    },
  };

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
            <Link href="/pyq" className="hover:text-white transition hidden sm:inline">
              All Papers
            </Link>
            <Link href="/formulas" className="hover:text-white transition hidden sm:inline">
              Formula Sheet
            </Link>
            <Link
              href={practiceHref}
              className="whitespace-nowrap px-4 py-3 sm:py-2 rounded-full bg-white text-black font-semibold hover:bg-zinc-200 transition"
            >
              Practice Interactively →
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10">
        <header className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Link href="/pyq" className="hover:text-zinc-300 transition">
              PYQ Archive
            </Link>
            <span>/</span>
            <span className="text-zinc-300">{data.slug}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
            {data.h1}
          </h1>
          <p className="text-sm text-zinc-400 font-light leading-relaxed max-w-2xl">
            {data.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-300">
            <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10">
              {data.items.length} Questions
            </span>
            {mcqCount > 0 && (
              <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10">
                {mcqCount} MCQ
              </span>
            )}
            {msqCount > 0 && (
              <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10">
                {msqCount} MSQ
              </span>
            )}
            {natCount > 0 && (
              <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10">
                {natCount} NAT
              </span>
            )}
          </div>
        </header>

        {/* Topic Breakdown */}
        <section className="space-y-3">
          <h2 className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-light">
            Topic Breakdown
          </h2>
          <div className="flex flex-wrap gap-2">
            {topTopics.map(([topic, count]) => (
              <span
                key={topic}
                className="px-3 py-1.5 rounded-full bg-black/45 border border-white/[0.08] text-xs text-zinc-300 font-light"
              >
                {topic} ({count})
              </span>
            ))}
          </div>
        </section>

        {/* Questions Preview List */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-light">
              Questions ({previewItems.length} of {data.items.length} shown)
            </h2>
            <Link
              href={practiceHref}
              className="text-xs text-zinc-300 hover:text-white underline underline-offset-4 transition"
            >
              Solve all {data.items.length} with full solutions →
            </Link>
          </div>

          <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl divide-y divide-white/[0.07]">
            {previewItems.map((q, idx) => {
              const figureSrc = q.imageUrl || q.questionImage || q.image;
              const options = Array.isArray(q.options) ? q.options : [];
              const optionImages = Array.isArray(q.optionImages) ? q.optionImages : [];
              const optionCount = Math.max(options.length, optionImages.length);
              const hasOptions =
                options.some((o) => o && o.trim()) ||
                optionImages.some(Boolean);

              return (
              <article key={`${q.year}-${q.id}-${idx}`} className="p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                  <span className="text-zinc-200 font-medium">
                    Q{idx + 1} · {q.examTag ? `${q.examTag} (${q.sourceId})` : `IIT JAM ${q.year}`}
                  </span>
                  <span>·</span>
                  <span>{q.subject}</span>
                  {q.subSubtopic && (
                    <>
                      <span className="hidden sm:inline">·</span>
                      <span className="hidden sm:inline text-zinc-500">{q.subSubtopic}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{q.type}</span>
                  {q.marks && (
                    <>
                      <span>·</span>
                      <span>{q.marks}M</span>
                    </>
                  )}
                </div>

                <div className="text-sm sm:text-[15px] text-zinc-100 leading-relaxed overflow-x-auto">
                  <MathText>{q.question}</MathText>
                </div>

                {figureSrc && (
                  <div className="flex justify-center pt-1">
                    <div className="bg-white rounded-xl border border-white/10 p-2 sm:p-3 max-w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={figureSrc}
                        alt={`Figure for ${q.examTag ? `${q.examTag} (${q.sourceId})` : `IIT JAM ${q.year} Q${q.id}`}`}
                        loading="lazy"
                        className="block h-auto max-h-96 max-w-full w-auto object-contain mx-auto"
                      />
                    </div>
                  </div>
                )}

                {hasOptions && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs sm:text-sm text-zinc-300">
                    {Array.from({ length: optionCount }).map((_, oi) => {
                      const opt = options[oi];
                      const optImg = optionImages[oi];
                      if ((!opt || !opt.trim()) && !optImg) return null;
                      return (
                        <div
                          key={oi}
                          className="rounded-xl bg-white/[0.02] border border-white/[0.06] px-3.5 py-2.5 flex items-start gap-2 min-w-0"
                        >
                          <span className="text-zinc-500 font-medium shrink-0">
                            ({String.fromCharCode(65 + oi)})
                          </span>
                          <div className="min-w-0 flex-1 space-y-2 overflow-x-auto">
                            {optImg && (
                              <div className="bg-white rounded-lg border border-white/10 p-1.5 inline-block max-w-full">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={optImg}
                                  alt={`Option ${String.fromCharCode(65 + oi)} for ${q.examTag ? `${q.examTag} (${q.sourceId})` : `IIT JAM ${q.year} Q${q.id}`}`}
                                  loading="lazy"
                                  className="block h-auto max-h-48 max-w-full w-auto object-contain"
                                />
                              </div>
                            )}
                            {opt && opt.trim() && (
                              <MathText>{opt}</MathText>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
              );
            })}
          </div>
        </section>

        {/* Interactive CTA */}
        <section className="rounded-2xl border border-white/10 bg-black/55 backdrop-blur-xl p-7 sm:p-9 text-center space-y-4">
          <h2 className="text-xl sm:text-2xl font-light text-white">
            Practice {data.h1} Interactively
          </h2>
          <p className="text-sm text-zinc-400 font-light max-w-lg mx-auto">
            Attempt every question with official IIT JAM negative marking, step-by-step LaTeX solutions, built-in scientific calculator, and saved score tracking on Jamphy.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={practiceHref}
              className="px-7 py-3 rounded-xl bg-white text-black text-xs font-semibold uppercase tracking-[0.14em] hover:bg-zinc-200 transition"
            >
              Start Solving on Jamphy →
            </Link>
            <Link
              href="/formulas"
              className="px-6 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-zinc-200 text-xs font-medium uppercase tracking-[0.14em] transition"
            >
              Open Formula Sheet
            </Link>
          </div>
        </section>

        {/* Internal Cross-Links for Crawlers & Navigation */}
        <footer className="pt-6 border-t border-white/10 space-y-4 text-xs text-zinc-500">
          <div className="flex flex-wrap gap-x-5 gap-y-4 sm:gap-x-4 sm:gap-y-2">
            {PYQ_YEARS.map((y) => (
              <Link
                key={y}
                href={`/pyq/${y}`}
                className="hover:text-zinc-200 transition"
              >
                IIT JAM {y}
              </Link>
            ))}
            <Link href="/pyq/tifr-jest" className="hover:text-zinc-200 transition">
              TIFR &amp; JEST
            </Link>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-4 sm:gap-x-4 sm:gap-y-2">
            {SUBJECT_SLUGS.map((s) => (
              <Link
                key={s.slug}
                href={`/pyq/${s.slug}`}
                className="hover:text-zinc-200 transition"
              >
                {s.shortName}
              </Link>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}
