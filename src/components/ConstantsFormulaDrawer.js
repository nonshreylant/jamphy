"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import MathText from "./MathText";
import FormulaDiagram from "./FormulaDiagram";
import { OFFICIAL_CONSTANTS, FORMULA_SHEETS } from "../data/formulaSheet";

export default function ConstantsFormulaDrawer({ isOpen, onClose, initialSubjectId = "math" }) {
  const [tab, setTab] = useState("formulas"); // "formulas" | "constants"
  const [selectedSubject, setSelectedSubject] = useState(initialSubjectId || "math");
  const [search, setSearch] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (initialSubjectId && FORMULA_SHEETS.some((s) => s.id === initialSubjectId)) {
      setSelectedSubject(initialSubjectId);
    }
  }, [initialSubjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const filteredConstants = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return OFFICIAL_CONSTANTS;
    return OFFICIAL_CONSTANTS.map((g) => ({
      ...g,
      items: g.items.filter(
        (it) => it.label.toLowerCase().includes(q) || it.symbol.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [search]);

  const activeFormulaData = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      const matches = [];
      for (const s of FORMULA_SHEETS) {
        for (const sec of s.sections) {
          for (const f of sec.formulas) {
            const hay = `${s.title} ${sec.subtopic} ${f.name} ${f.condition || ""} ${f.eq}`.toLowerCase();
            if (hay.includes(q)) {
              matches.push({ ...f, subjectTitle: `${s.short} · ${sec.subtopic}` });
            }
          }
        }
      }
      return {
        isSearch: true,
        title: `Search Results (${matches.length})`,
        matches,
      };
    }
    const sheet = FORMULA_SHEETS.find((s) => s.id === selectedSubject) || FORMULA_SHEETS[0];
    return {
      isSearch: false,
      sheet,
    };
  }, [selectedSubject, search]);

  const copyValue = (key, raw) => {
    navigator.clipboard?.writeText(raw);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  if (!isOpen) return null;

  const renderDrawerCard = (f, key, meta = null) => (
    <div
      key={key}
      className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2.5 overflow-x-auto"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-white tracking-wide">
          {f.name}
        </span>
        {meta && (
          <span className="text-[10px] text-zinc-500 shrink-0">{meta}</span>
        )}
      </div>

      {f.diagram && <FormulaDiagram type={f.diagram} compact />}

      <div className="text-sm text-zinc-100 leading-relaxed overflow-x-auto">
        <MathText>{f.eq}</MathText>
      </div>

      {f.condition && (
        <div className="rounded-lg bg-amber-500/[0.06] border border-amber-500/20 px-3 py-2 text-[11px] text-amber-100/90 leading-relaxed">
          <span className="font-semibold uppercase tracking-wider text-[9.5px] text-amber-300 mr-1">
            Condition:
          </span>
          {f.condition}
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[135] flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full sm:max-w-lg h-[100dvh] bg-zinc-950/95 backdrop-blur-2xl border-l border-white/10 text-white flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500 font-medium">
              IIT JAM Reference
            </p>
            <h2 className="text-lg font-medium tracking-wide text-white">
              Formulas, Conditions &amp; Constants
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/formulas"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white hover:text-black border border-white/10 text-[11px] font-medium text-zinc-200 transition"
              title="Open full-page Formula Sheet with Recall Mode"
            >
              Full Page ↗
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reference drawer"
              className="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tabs + Search */}
        <div className="px-5 py-3 border-b border-white/[0.08] space-y-3">
          <div className="flex items-center gap-5 border-b border-white/10">
            <button
              type="button"
              onClick={() => setTab("formulas")}
              className={`pb-2 text-xs uppercase tracking-[0.18em] border-b-2 transition cursor-pointer ${
                tab === "formulas"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              Formula Sheets
            </button>
            <button
              type="button"
              onClick={() => setTab("constants")}
              className={`pb-2 text-xs uppercase tracking-[0.18em] border-b-2 transition cursor-pointer ${
                tab === "constants"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              JAM Constants
            </button>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "constants"
                ? "Search constant (e.g. Planck, Boltzmann, hc)..."
                : "Search formula or condition (e.g. rolling, Bragg, Maxwell)..."
            }
            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/30 transition"
          />

          {tab === "formulas" && !search.trim() && (
            <div className="flex flex-wrap gap-1.5">
              {FORMULA_SHEETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubject(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] border transition cursor-pointer ${
                    selectedSubject === s.id
                      ? "bg-white text-black border-white font-semibold"
                      : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                  }`}
                >
                  {s.short}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {tab === "constants" ? (
            filteredConstants.length === 0 ? (
              <p className="text-center text-zinc-500 text-xs py-10">No matching constants.</p>
            ) : (
              filteredConstants.map((group) => (
                <div key={group.group} className="space-y-2">
                  <h3 className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                    {group.group}
                  </h3>
                  <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-white/[0.02]">
                    {group.items.map((item) => (
                      <div
                        key={item.label}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-white font-normal">
                              <MathText>{item.symbol}</MathText>
                            </span>
                            <span className="text-[11px] text-zinc-500 font-light truncate">
                              {item.label}
                            </span>
                          </div>
                          <div className="text-xs text-zinc-200 mt-0.5">
                            <MathText>{item.value}</MathText>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(item.label, item.raw)}
                          className="px-2 py-1 rounded-md bg-white/[0.05] hover:bg-white/10 text-[10px] uppercase tracking-wider text-zinc-400 hover:text-white transition shrink-0 cursor-pointer"
                          title={`Copy ${item.raw} for calculator`}
                        >
                          {copiedKey === item.label ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )
          ) : activeFormulaData.isSearch ? (
            <div className="space-y-3">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                {activeFormulaData.title}
              </h3>
              {activeFormulaData.matches.length === 0 ? (
                <p className="text-center text-zinc-500 text-xs py-10">No matching formulas.</p>
              ) : (
                activeFormulaData.matches.map((f, idx) =>
                  renderDrawerCard(f, `${f.name}-${idx}`, f.subjectTitle)
                )
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {activeFormulaData.sheet.sections.map((sec) => (
                <div key={sec.subtopic} className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                      {sec.subtopic}
                    </h3>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                  {sec.formulas.map((f, idx) =>
                    renderDrawerCard(f, `${sec.subtopic}-${f.name}-${idx}`)
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
