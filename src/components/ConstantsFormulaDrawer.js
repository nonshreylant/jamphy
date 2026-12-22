"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import MathText from "./MathText";
import FormulaDiagram from "./FormulaDiagram";
import { OFFICIAL_CONSTANTS, FORMULA_SHEETS } from "../data/formulaSheet";

export default function ConstantsFormulaDrawer({ isOpen, onClose, initialSubjectId = "math" }) {
  const [tab, setTab] = useState("formulas");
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
            const hay = `${s.title} ${sec.subtopic} ${f.name} ${f.condition || ""} ${(f.eqs || []).join(" ")}`.toLowerCase();
            if (hay.includes(q)) {
              matches.push({ ...f, meta: `${s.short} · ${sec.subtopic}` });
            }
          }
        }
      }
      return { isSearch: true, matches };
    }
    const sheet = FORMULA_SHEETS.find((s) => s.id === selectedSubject) || FORMULA_SHEETS[0];
    return { isSearch: false, sheet };
  }, [selectedSubject, search]);

  const copyValue = (key, raw) => {
    navigator.clipboard?.writeText(raw);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  if (!isOpen) return null;

  const renderDrawerRow = (f, key, meta = null) => (
    <div key={key} className="p-4 space-y-2.5">
      <div>
        {meta && (
          <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-0.5">
            {meta}
          </p>
        )}
        <h4 className="text-xs font-medium text-white tracking-wide">
          <MathText>{f.name}</MathText>
        </h4>
      </div>

      <div className="space-y-1.5 text-[13px] text-zinc-200 leading-relaxed overflow-x-auto">
        {(f.eqs || []).map((line, i) => (
          <div key={i}>
            <MathText>{line}</MathText>
          </div>
        ))}
      </div>

      {f.condition && (
        <p className="text-[11px] text-zinc-400 font-light leading-relaxed">
          <span className="text-zinc-300 font-normal">Condition — </span>
          <MathText className="inline">{f.condition}</MathText>
        </p>
      )}

      {f.diagram && <FormulaDiagram type={f.diagram} compact />}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[135] flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      <aside className="relative z-10 w-full sm:max-w-lg h-[100dvh] bg-zinc-950/95 backdrop-blur-2xl border-l border-white/10 text-white flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500 font-light">
              IIT JAM Reference
            </p>
            <h2 className="text-base font-light tracking-wide text-white">
              Formula Sheet &amp; Constants
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/formulas"
              onClick={onClose}
              className="text-[11px] text-zinc-400 hover:text-white transition font-light"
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
              className={`pb-2 text-xs tracking-wide border-b-2 transition cursor-pointer ${
                tab === "formulas"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              Formulas
            </button>
            <button
              type="button"
              onClick={() => setTab("constants")}
              className={`pb-2 text-xs tracking-wide border-b-2 transition cursor-pointer ${
                tab === "constants"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              Constants
            </button>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "constants" ? "Search constant..." : "Search formula or condition..."
            }
            className="w-full bg-white/[0.03] border border-white/10 rounded-full px-4 py-1.5 text-xs font-light text-white placeholder-zinc-500 outline-none focus:border-white/25 transition"
          />

          {tab === "formulas" && !search.trim() && (
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              {FORMULA_SHEETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubject(s.id)}
                  className={`text-[11px] whitespace-nowrap transition cursor-pointer ${
                    selectedSubject === s.id
                      ? "text-white font-medium"
                      : "text-zinc-500 hover:text-zinc-300 font-light"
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
              <p className="text-center text-zinc-500 text-xs font-light py-10">
                No matching constants.
              </p>
            ) : (
              filteredConstants.map((group) => (
                <div key={group.group} className="space-y-2">
                  <h3 className="text-[10px] font-light uppercase tracking-[0.2em] text-zinc-500">
                    {group.group}
                  </h3>
                  <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-white/[0.02]">
                    {group.items.map((item) => (
                      <div
                        key={item.label}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-white">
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
                          className="text-[10px] text-zinc-500 hover:text-white transition shrink-0 cursor-pointer"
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
            <div className="space-y-2">
              <h3 className="text-[10px] font-light uppercase tracking-[0.2em] text-zinc-500">
                Results ({activeFormulaData.matches.length})
              </h3>
              {activeFormulaData.matches.length === 0 ? (
                <p className="text-center text-zinc-500 text-xs font-light py-10">
                  No matching formulas.
                </p>
              ) : (
                <div className="divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-white/[0.02]">
                  {activeFormulaData.matches.map((f, idx) =>
                    renderDrawerRow(f, `${f.name}-${idx}`, f.meta)
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {activeFormulaData.sheet.sections.map((sec) => (
                <div key={sec.subtopic} className="space-y-2">
                  <h3 className="text-[10px] font-light uppercase tracking-[0.2em] text-zinc-500">
                    {sec.subtopic}
                  </h3>
                  <div className="divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-white/[0.02]">
                    {sec.formulas.map((f, idx) =>
                      renderDrawerRow(f, `${sec.subtopic}-${f.name}-${idx}`)
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
