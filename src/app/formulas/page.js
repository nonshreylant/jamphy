"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import MathText from "@/components/MathText";
import FormulaDiagram from "@/components/FormulaDiagram";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";
import { OFFICIAL_CONSTANTS, FORMULA_SHEETS } from "@/data/formulaSheet";

export default function FormulaSheetPage() {
  const { data: session } = useSession();
  const { navigateWithTransition } = useTransitionContext();

  const [activeTab, setActiveTab] = useState("mechanics"); // subject id | "constants"
  const [search, setSearch] = useState("");
  const [figuresOnly, setFiguresOnly] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [revealedCards, setRevealedCards] = useState(() => new Set());
  const [copiedKey, setCopiedKey] = useState(null);

  const totalFormulaCount = useMemo(
    () =>
      FORMULA_SHEETS.reduce(
        (sum, s) => sum + s.sections.reduce((acc, sec) => acc + sec.formulas.length, 0),
        0
      ),
    []
  );

  const totalDiagramCount = useMemo(
    () =>
      FORMULA_SHEETS.reduce(
        (sum, s) =>
          sum +
          s.sections.reduce(
            (acc, sec) => acc + sec.formulas.filter((f) => Boolean(f.diagram)).length,
            0
          ),
        0
      ),
    []
  );

  const toggleReveal = (key) => {
    setRevealedCards((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const copyValue = (key, raw) => {
    navigator.clipboard?.writeText(raw);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  const trimmedQuery = search.trim().toLowerCase();

  // Global search across all subjects when query is non-empty
  const searchResults = useMemo(() => {
    if (!trimmedQuery || activeTab === "constants") return [];
    const results = [];
    for (const sheet of FORMULA_SHEETS) {
      for (const sec of sheet.sections) {
        for (const f of sec.formulas) {
          if (figuresOnly && !f.diagram) continue;
          const haystack = `${sheet.title} ${sec.subtopic} ${f.name} ${f.condition || ""} ${f.eq}`.toLowerCase();
          if (haystack.includes(trimmedQuery)) {
            results.push({
              ...f,
              subjectTitle: sheet.short,
              subtopic: sec.subtopic,
              cardKey: `${sheet.id}-${sec.subtopic}-${f.name}`,
            });
          }
        }
      }
    }
    return results;
  }, [trimmedQuery, activeTab, figuresOnly]);

  const activeSheet = useMemo(() => {
    const found = FORMULA_SHEETS.find((s) => s.id === activeTab) || FORMULA_SHEETS[0];
    if (!figuresOnly) return found;
    return {
      ...found,
      sections: found.sections
        .map((sec) => ({
          ...sec,
          formulas: sec.formulas.filter((f) => Boolean(f.diagram)),
        }))
        .filter((sec) => sec.formulas.length > 0),
    };
  }, [activeTab, figuresOnly]);

  const filteredConstants = useMemo(() => {
    if (!trimmedQuery) return OFFICIAL_CONSTANTS;
    return OFFICIAL_CONSTANTS.map((g) => ({
      ...g,
      items: g.items.filter(
        (it) =>
          it.label.toLowerCase().includes(trimmedQuery) ||
          it.symbol.toLowerCase().includes(trimmedQuery) ||
          g.group.toLowerCase().includes(trimmedQuery)
      ),
    })).filter((g) => g.items.length > 0);
  }, [trimmedQuery]);

  const renderFormulaCard = (f, cardKey, metaBadge = null) => {
    const isHidden = recallMode && !revealedCards.has(cardKey);
    return (
      <div
        key={cardKey}
        className="rounded-2xl sm:rounded-[24px] border border-white/10 bg-zinc-950/80 backdrop-blur-xl p-5 sm:p-6 flex flex-col gap-4 hover:border-white/20 transition"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            {metaBadge && (
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-1">
                {metaBadge}
              </div>
            )}
            <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight">
              {f.name}
            </h3>
          </div>
          {f.diagram && (
            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-medium text-zinc-400 shrink-0">
              Figure
            </span>
          )}
        </div>

        {/* Diagram (visible even in Recall Mode so you can recall the formula from the visual!) */}
        {f.diagram && <FormulaDiagram type={f.diagram} />}

        {/* Equation Box */}
        {isHidden ? (
          <button
            type="button"
            onClick={() => toggleReveal(cardKey)}
            className="w-full py-5 px-4 rounded-xl border border-dashed border-white/20 bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Try recalling on paper, then click to reveal formula</span>
          </button>
        ) : (
          <div
            onClick={() => recallMode && toggleReveal(cardKey)}
            className={`rounded-xl bg-white/[0.03] border border-white/[0.07] px-4 py-3.5 text-sm sm:text-[15px] text-zinc-100 leading-relaxed overflow-x-auto ${
              recallMode ? "cursor-pointer hover:border-white/20" : ""
            }`}
            title={recallMode ? "Click to hide again" : undefined}
          >
            <MathText>{f.eq}</MathText>
          </div>
        )}

        {/* Explicit Conditions / Exam Traps */}
        {f.condition && (
          <div className="rounded-xl bg-amber-500/[0.06] border border-amber-500/20 px-3.5 py-2.5 text-xs text-amber-100/90 leading-relaxed">
            <span className="font-semibold uppercase tracking-wider text-[10px] text-amber-300 mr-1.5">
              Condition / Trap:
            </span>
            {f.condition}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen text-white relative z-0 flex flex-col font-sans pb-24">
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.72)), url('/bgpicdarker.png')",
        }}
      />

      {/* Navbar */}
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium tracking-wider uppercase text-zinc-300">
              Formula Sheet
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <Link
              href="/questions"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/questions");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-zinc-300 hover:text-white transition"
            >
              ← Practice Hub
            </Link>
            <InlineLofiPlayer />
            {session && <UserMenu session={session} />}
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Hero Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1.5">
              Complete IIT JAM Physics Reference
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Formula Sheet &amp; Conditions
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
              {totalFormulaCount} essential formula cards across all 7 subjects with explicit validity conditions, common exam traps, and {totalDiagramCount} visual diagrams.
            </p>
          </div>

          {/* Controls: Search + Recall Mode + Figures Only */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setRecallMode((prev) => !prev);
                setRevealedCards(new Set());
              }}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                recallMode
                  ? "bg-white text-black border-white font-semibold"
                  : "bg-white/[0.04] border-white/10 text-zinc-300 hover:bg-white/[0.08] hover:text-white"
              }`}
              title="Hide equations and test your memory before clicking to reveal"
            >
              {recallMode ? "Recall Mode: ON" : "Recall Mode (Self-Test)"}
            </button>
            <button
              type="button"
              onClick={() => setFiguresOnly((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                figuresOnly
                  ? "bg-white text-black border-white font-semibold"
                  : "bg-white/[0.04] border-white/10 text-zinc-300 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              Figures Only ({totalDiagramCount})
            </button>
          </div>
        </div>

        {/* Sticky Filter & Subject Bar */}
        <div className="rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl p-4 mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search any formula, condition, or trap (e.g. rolling, Maxwell, Bragg, Coriolis, Zener)..."
              className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-white/30 transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-zinc-200 transition cursor-pointer"
              >
                Clear Search
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FORMULA_SHEETS.map((sheet) => {
              const active = activeTab === sheet.id;
              return (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => setActiveTab(sheet.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? "bg-white text-black border-white font-semibold shadow"
                      : "bg-white/[0.04] border-white/10 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {sheet.short}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveTab("constants")}
              className={`px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                activeTab === "constants"
                  ? "bg-amber-400 text-black border-amber-400 font-semibold shadow"
                  : "bg-amber-500/[0.08] border-amber-500/25 text-amber-300 hover:bg-amber-500/15"
              }`}
            >
              JAM Constants
            </button>
          </div>
        </div>

        {/* CONTENT: CONSTANTS TAB */}
        {activeTab === "constants" ? (
          <div className="space-y-6">
            {filteredConstants.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-10 text-center text-sm text-zinc-400">
                No matching physical constants.
              </div>
            ) : (
              filteredConstants.map((group) => (
                <section key={group.group} className="space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                    {group.group}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {group.items.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl px-4 py-3.5 flex items-center justify-between gap-3 hover:border-white/20 transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-white font-medium">
                              <MathText>{item.symbol}</MathText>
                            </span>
                            <span className="text-xs text-zinc-500 truncate">{item.label}</span>
                          </div>
                          <div className="text-sm text-zinc-200 mt-1">
                            <MathText>{item.value}</MathText>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(item.label, item.raw)}
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white hover:text-black text-[10px] font-semibold uppercase tracking-wider text-zinc-300 transition shrink-0 cursor-pointer"
                        >
                          {copiedKey === item.label ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        ) : trimmedQuery ? (
          /* CONTENT: GLOBAL SEARCH RESULTS */
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Search Results ({searchResults.length})
            </div>
            {searchResults.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-10 text-center text-sm text-zinc-400">
                No formulas match &ldquo;{search}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {searchResults.map((f) =>
                  renderFormulaCard(f, f.cardKey, `${f.subjectTitle} · ${f.subtopic}`)
                )}
              </div>
            )}
          </div>
        ) : (
          /* CONTENT: SELECTED SUBJECT SECTIONS */
          <div className="space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {activeSheet.title}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {activeSheet.sections.map((sec) => (
                  <a
                    key={sec.subtopic}
                    href={`#${sec.subtopic.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    className="px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-[11px] text-zinc-300 transition"
                  >
                    {sec.subtopic}
                  </a>
                ))}
              </div>
            </div>

            {activeSheet.sections.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-10 text-center text-sm text-zinc-400">
                No figure-annotated formulas in this subject with the current filter.
              </div>
            ) : (
              activeSheet.sections.map((sec) => (
                <section
                  key={sec.subtopic}
                  id={sec.subtopic.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                  className="space-y-4 scroll-mt-24"
                >
                  <div className="flex items-center gap-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                      {sec.subtopic}
                    </h3>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {sec.formulas.map((f) =>
                      renderFormulaCard(f, `${activeSheet.id}-${sec.subtopic}-${f.name}`)
                    )}
                  </div>
                </section>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
