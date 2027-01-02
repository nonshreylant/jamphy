"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import MathText from "@/components/MathText";
import FormulaDiagram from "@/components/FormulaDiagram";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import FormulaBookPromo from "@/components/FormulaBookPromo";
import { useTransitionContext } from "@/components/TransitionProvider";
import { OFFICIAL_CONSTANTS, FORMULA_SHEETS } from "@/data/formulaSheet";

export default function FormulaSheetPage() {
  const { data: session } = useSession();
  const { navigateWithTransition } = useTransitionContext();

  const [activeTab, setActiveTab] = useState("mechanics");
  const [search, setSearch] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);

  const trimmedQuery = search.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery || activeTab === "constants") return [];
    const results = [];
    for (const sheet of FORMULA_SHEETS) {
      for (const sec of sheet.sections) {
        for (const f of sec.formulas) {
          const hay = `${sheet.title} ${sec.subtopic} ${f.name} ${f.condition || ""} ${(f.eqs || []).join(" ")}`.toLowerCase();
          if (hay.includes(trimmedQuery)) {
            results.push({
              ...f,
              meta: `${sheet.short} · ${sec.subtopic}`,
              key: `${sheet.id}-${sec.subtopic}-${f.name}`,
            });
          }
        }
      }
    }
    return results;
  }, [trimmedQuery, activeTab]);

  const activeSheet = useMemo(() => {
    return FORMULA_SHEETS.find((s) => s.id === activeTab) || FORMULA_SHEETS[0];
  }, [activeTab]);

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

  const copyValue = (key, raw) => {
    navigator.clipboard?.writeText(raw);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  const renderFormulaRow = (f, rowKey, meta = null) => (
    <div
      key={rowKey}
      className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-5"
    >
      <div className="flex-1 min-w-0 space-y-3">
        <div>
          {meta && (
            <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
              {meta}
            </p>
          )}
          <h3 className="text-sm font-medium text-white tracking-wide">
            <MathText>{f.name}</MathText>
          </h3>
        </div>

        <div className="space-y-2 text-[14px] sm:text-[15px] text-zinc-200 leading-relaxed overflow-x-auto">
          {(f.eqs || []).map((line, i) => (
            <div key={i} className="whitespace-nowrap sm:whitespace-normal">
              <MathText>{line}</MathText>
            </div>
          ))}
        </div>

        {f.condition && (
          <p className="text-xs text-zinc-400 font-light leading-relaxed pt-1">
            <span className="text-zinc-300 font-normal">Condition — </span>
            <MathText className="inline">{f.condition}</MathText>
          </p>
        )}
      </div>

      {f.diagram && <FormulaDiagram type={f.diagram} />}
    </div>
  );

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')",
        }}
      />

      {/* Sticky Jamphy Navbar */}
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
            <span className="font-light tracking-widest text-xs uppercase text-zinc-500 hidden sm:block">
              Formula Sheet
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/questions"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/questions");
              }}
              className="hidden md:inline text-xs text-zinc-400 hover:text-white transition font-light tracking-wide"
            >
              ← Practice Hub
            </Link>
            <InlineLofiPlayer />
            {session && <UserMenu session={session} />}
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-8">
        {/* Clean Editorial Header */}
        <header className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500 font-light">
            IIT JAM Physics Reference
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
            Formula Sheet
          </h1>
          <p className="text-sm font-light text-zinc-400 max-w-xl">
            Core equations, validity conditions, and reference constants across all seven subjects.
          </p>
        </header>

        {/* Formula Book Product & ₹0 Launch Offer */}
        <FormulaBookPromo />

        {/* Quiet Search + Underlined Subject Tabs */}
        <div className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search formulas, conditions, or constants..."
              className="w-full bg-black/40 backdrop-blur-xl border border-white/10 rounded-full px-5 py-2.5 text-sm font-light text-white placeholder-zinc-500 outline-none focus:border-white/25 transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white transition cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-5 overflow-x-auto border-b border-white/10 pb-0.5 no-scrollbar">
            {FORMULA_SHEETS.map((sheet) => {
              const active = activeTab === sheet.id;
              return (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => setActiveTab(sheet.id)}
                  className={`pt-3 pb-3.5 sm:pt-0 sm:pb-3 text-[13px] sm:text-xs tracking-wide whitespace-nowrap border-b-2 transition cursor-pointer ${
                    active
                      ? "text-white border-white font-medium"
                      : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
                  }`}
                >
                  {sheet.short}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveTab("constants")}
              className={`pt-3 pb-3.5 sm:pt-0 sm:pb-3 text-[13px] sm:text-xs tracking-wide whitespace-nowrap border-b-2 transition cursor-pointer ${
                activeTab === "constants"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              Constants
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === "constants" ? (
          <div className="space-y-8">
            {filteredConstants.length === 0 ? (
              <p className="text-center text-zinc-500 text-sm font-light py-12">
                No matching constants.
              </p>
            ) : (
              filteredConstants.map((group) => (
                <section key={group.group} className="space-y-3">
                  <h2 className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-light">
                    {group.group}
                  </h2>
                  <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl divide-y divide-white/[0.06]">
                    {group.items.map((item) => (
                      <div
                        key={item.label}
                        className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition"
                      >
                        <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                          <span className="text-sm text-white min-w-[60px]">
                            <MathText>{item.symbol}</MathText>
                          </span>
                          <span className="text-xs text-zinc-400 font-light">
                            {item.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs sm:text-sm text-zinc-200">
                            <MathText>{item.value}</MathText>
                          </span>
                          <button
                            type="button"
                            onClick={() => copyValue(item.label, item.raw)}
                            className="text-[11px] text-zinc-500 hover:text-white transition cursor-pointer"
                          >
                            {copiedKey === item.label ? "Copied" : "Copy"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        ) : trimmedQuery ? (
          <section className="space-y-3">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-light">
              Search Results ({searchResults.length})
            </h2>
            {searchResults.length === 0 ? (
              <p className="text-center text-zinc-500 text-sm font-light py-12">
                No formulas match &ldquo;{search}&rdquo;.
              </p>
            ) : (
              <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl divide-y divide-white/[0.07]">
                {searchResults.map((f) => renderFormulaRow(f, f.key, f.meta))}
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-10">
            {activeSheet.sections.map((sec) => (
              <section key={sec.subtopic} className="space-y-3">
                <h2 className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-light">
                  {sec.subtopic}
                </h2>
                <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl divide-y divide-white/[0.07]">
                  {sec.formulas.map((f) =>
                    renderFormulaRow(f, `${activeSheet.id}-${sec.subtopic}-${f.name}`)
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
