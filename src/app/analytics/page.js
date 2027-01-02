"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import useSWR from "swr";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from "recharts";
import ActivityRing from "@/components/ActivityRing";
import UserMenu from "@/components/UserMenu";
import InlineLofiPlayer from "@/components/InlineLofiPlayer";
import { useTransitionContext } from "@/components/TransitionProvider";
import { usePro } from "@/components/ProProvider";
import ProPaywallCard from "@/components/ProPaywallCard";
import { questions } from "@/data/questions";

// 7 IIT JAM Subjects — restrained monochrome/silver ramp matching Jamphy's aesthetic
const SUBJECT_CONFIG = {
  math: {
    id: "math",
    name: "Mathematical Methods",
    shortName: "Math Methods",
    color: "#ffffff",
  },
  mechanics: {
    id: "mechanics",
    name: "Mechanics & General Properties",
    shortName: "Mechanics",
    color: "#d4d4d8",
  },
  waves: {
    id: "waves",
    name: "Oscillations, Waves & Optics",
    shortName: "Waves & Optics",
    color: "#a1a1aa",
  },
  em: {
    id: "em",
    name: "Electricity & Magnetism",
    shortName: "Electromagnetism",
    color: "#71717a",
  },
  thermo: {
    id: "thermo",
    name: "Thermodynamics & KTG",
    shortName: "Thermodynamics",
    color: "#52525b",
  },
  modern: {
    id: "modern",
    name: "Modern Physics",
    shortName: "Modern Physics",
    color: "#3f3f46",
  },
  solid: {
    id: "solid",
    name: "Solid State & Electronics",
    shortName: "Solid State & Elec.",
    color: "#27272a",
  },
};

const CustomPerformanceTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-950/95 border border-white/10 px-3.5 py-2.5 rounded-xl shadow-2xl backdrop-blur-xl">
        <p className="text-zinc-500 text-[11px] uppercase tracking-wider mb-1">{label}</p>
        <p className="text-white font-medium text-sm tabular-nums">{`${payload[0].value}% Accuracy`}</p>
      </div>
    );
  }
  return null;
};

const CustomYearChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const total = payload.reduce(
      (acc, curr) => acc + (typeof curr.value === "number" ? curr.value : 0),
      0
    );
    return (
      <div className="bg-zinc-950/95 border border-white/10 p-3.5 rounded-xl shadow-2xl backdrop-blur-xl min-w-[220px]">
        <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
          <span className="text-white font-medium text-xs tracking-wide">IIT JAM {label}</span>
          <span className="text-[11px] text-zinc-400 tabular-nums">{total} Qs</span>
        </div>
        <div className="space-y-1.5">
          {payload.map((entry, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0 border border-white/20"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-zinc-300 font-light truncate max-w-[130px]">{entry.name}</span>
              </div>
              <span className="text-white font-medium tabular-nums">
                {entry.value}{" "}
                <span className="text-zinc-500 font-light">
                  ({total > 0 ? Math.round((entry.value / total) * 100) : 0}%)
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

function AnalyticsContent() {
  const { data: session, status } = useSession();
  const { isPro, isProLoading } = usePro();
  const { navigateWithTransition } = useTransitionContext();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("jam"); // "jam" | "personal"
  const [selectedChartType, setSelectedChartType] = useState("stacked"); // "stacked" | "grouped" | "trend"
  const [selectedYearFilter, setSelectedYearFilter] = useState("All");

  const fetcher = (url) => fetch(url).then((res) => res.json());
  const { data: personalData, isLoading: isPersonalLoading } = useSWR(
    status === "authenticated" && isPro && activeTab === "personal" ? "/api/analytics" : null,
    fetcher,
    { revalidateOnFocus: true }
  );

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "personal") {
      setActiveTab("personal");
    } else if (tabParam === "jam") {
      setActiveTab("jam");
    }
  }, [searchParams]);

  // Aggregate JAM Exam Analytics dynamically from the questions dataset
  const jamStats = useMemo(() => {
    const totalQuestions = questions.length;

    const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
    questions.forEach((q) => {
      if (q.difficulty && difficultyCounts[q.difficulty] !== undefined) {
        difficultyCounts[q.difficulty]++;
      }
    });

    const subjectCounts = {};
    Object.keys(SUBJECT_CONFIG).forEach((id) => {
      subjectCounts[id] = { ...SUBJECT_CONFIG[id], count: 0, easy: 0, medium: 0, hard: 0 };
    });

    questions.forEach((q) => {
      const sId = q.subjectId || "solid";
      if (subjectCounts[sId]) {
        subjectCounts[sId].count++;
        if (q.difficulty === "Easy") subjectCounts[sId].easy++;
        else if (q.difficulty === "Medium") subjectCounts[sId].medium++;
        else if (q.difficulty === "Hard") subjectCounts[sId].hard++;
      }
    });

    const years = [...new Set(questions.map((q) => q.year))].sort((a, b) => a - b);
    const minYear = years[0] || 2015;
    const maxYear = years[years.length - 1] || 2026;
    const yearCount = years.length;
    const totalMarks = questions.reduce((acc, q) => acc + (q.marks || 0), 0);

    const yearlySubjectData = years.map((yr) => {
      const qOfYear = questions.filter((q) => q.year === yr);
      const row = {
        year: yr.toString(),
        total: qOfYear.length,
      };

      Object.keys(SUBJECT_CONFIG).forEach((sId) => {
        const count = qOfYear.filter((q) => q.subjectId === sId).length;
        row[SUBJECT_CONFIG[sId].shortName] = count;
        row[sId] = count;
      });

      row.easy = qOfYear.filter((q) => q.difficulty === "Easy").length;
      row.medium = qOfYear.filter((q) => q.difficulty === "Medium").length;
      row.hard = qOfYear.filter((q) => q.difficulty === "Hard").length;

      return row;
    });

    const subtopicMap = {};
    questions.forEach((q) => {
      const sub = q.subject || "General";
      if (!subtopicMap[sub]) {
        subtopicMap[sub] = {
          name: sub,
          subjectId: q.subjectId || "solid",
          count: 0,
          easy: 0,
          medium: 0,
          hard: 0,
          marksTotal: 0,
        };
      }
      subtopicMap[sub].count++;
      subtopicMap[sub].marksTotal += q.marks || 1;
      if (q.difficulty === "Easy") subtopicMap[sub].easy++;
      else if (q.difficulty === "Medium") subtopicMap[sub].medium++;
      else if (q.difficulty === "Hard") subtopicMap[sub].hard++;
    });

    const rankedTopics = Object.values(subtopicMap).sort((a, b) => b.count - a.count);

    const easyPct = totalQuestions > 0 ? Math.round((difficultyCounts.Easy / totalQuestions) * 100) : 0;
    const medPct = totalQuestions > 0 ? Math.round((difficultyCounts.Medium / totalQuestions) * 100) : 0;
    const hardPct = totalQuestions > 0 ? Math.max(0, 100 - easyPct - medPct) : 0;

    return {
      totalQuestions,
      years,
      minYear,
      maxYear,
      yearCount,
      totalMarks,
      difficultyCounts,
      easyPct,
      medPct,
      hardPct,
      avgEasy: yearCount > 0 ? Math.round(difficultyCounts.Easy / yearCount) : 0,
      avgMed: yearCount > 0 ? Math.round(difficultyCounts.Medium / yearCount) : 0,
      avgHard: yearCount > 0 ? Math.round(difficultyCounts.Hard / yearCount) : 0,
      subjectCounts,
      yearlySubjectData,
      rankedTopics,
    };
  }, []);

  const activeYearData = useMemo(() => {
    if (selectedYearFilter === "All") {
      return jamStats.yearlySubjectData;
    }
    return jamStats.yearlySubjectData.filter((d) => d.year === selectedYearFilter);
  }, [jamStats, selectedYearFilter]);

  const selectedYearSummary = useMemo(() => {
    if (selectedYearFilter === "All") return null;
    const qOfYear = questions.filter((q) => q.year === Number(selectedYearFilter));
    const easy = qOfYear.filter((q) => q.difficulty === "Easy").length;
    const med = qOfYear.filter((q) => q.difficulty === "Medium").length;
    const hard = qOfYear.filter((q) => q.difficulty === "Hard").length;

    const subjectList = Object.keys(SUBJECT_CONFIG)
      .map((sId) => {
        const count = qOfYear.filter((q) => q.subjectId === sId).length;
        return {
          ...SUBJECT_CONFIG[sId],
          count,
          percentage: qOfYear.length > 0 ? Math.round((count / qOfYear.length) * 100) : 0,
        };
      })
      .sort((a, b) => b.count - a.count);

    return { total: qOfYear.length, easy, med, hard, subjectList };
  }, [selectedYearFilter]);

  if (status === "loading" || isProLoading) {
    return (
      <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
        <div
          className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('/bgpicdarker.png')",
          }}
        />
        <div className="w-9 h-9 border border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!isPro) {
    return (
      <ProPaywallCard
        title="Unlock IIT JAM & Personal Analytics"
        featureName="JAM & Personal Analytics"
        description={`Get full access to ${jamStats.yearCount}-year IIT JAM exam trends (${jamStats.minYear}–${jamStats.maxYear}), subject & difficulty weightage matrices, high-yield topic leaderboards, and your personal accuracy insights with a one-time payment of ₹499.`}
      />
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-white pb-24 font-sans relative z-0 overflow-x-hidden">
      {/* Consistent Jamphy Site Backdrop */}
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.68)), url('/bgpicdarker.png')",
        }}
      />

      {/* Consistent Jamphy Sticky Glass Navbar with Top-Left Logo */}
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
              Analytics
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-12">
        {/* Editorial Page Header + Minimal Underline Tabs */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-500">
              IIT JAM Physics · {jamStats.minYear}–{jamStats.maxYear}
            </p>
            <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-white">
              Exam &amp; Performance Analytics
            </h1>
            <p className="text-sm font-light text-zinc-400 max-w-xl">
              {jamStats.yearCount}-year paper distribution across {jamStats.totalQuestions} official questions, subject weightage, and personal accuracy trends.
            </p>
          </div>

          {/* Minimal Jamphy-style Tab Switcher */}
          <div className="flex items-center gap-6 border-b border-white/10 md:border-b-0 self-start md:self-end">
            <button
              type="button"
              onClick={() => setActiveTab("jam")}
              className={`pb-2.5 text-xs uppercase tracking-[0.18em] transition border-b-2 cursor-pointer ${
                activeTab === "jam"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              Exam Trends
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("personal")}
              className={`pb-2.5 text-xs uppercase tracking-[0.18em] transition border-b-2 cursor-pointer ${
                activeTab === "personal"
                  ? "text-white border-white font-medium"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 font-light"
              }`}
            >
              My Performance
            </button>
          </div>
        </header>

        {/* ========================================================================= */}
        {/* TAB 1: JAM EXAM TRENDS */}
        {/* ========================================================================= */}
        {activeTab === "jam" && (
          <div className="space-y-12">
            {/* Editorial Key Metrics Strip (mirrors Profile stats row) */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="border-b border-white/10 pb-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-2">
                  Question Bank
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl sm:text-4xl font-light text-white tabular-nums">
                    {jamStats.totalQuestions}
                  </span>
                  <span className="text-xs font-light text-zinc-500">
                    {jamStats.yearCount} yrs
                  </span>
                </div>
                <p className="text-xs font-light text-zinc-500 mt-2">
                  60 Qs / paper · {jamStats.totalMarks} total marks
                </p>
              </div>

              <div className="border-b border-white/10 pb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                    Easy
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl sm:text-4xl font-light text-white tabular-nums">
                    {jamStats.difficultyCounts.Easy}
                  </span>
                  <span className="text-xs font-light text-emerald-400/90 tabular-nums">
                    {jamStats.easyPct}%
                  </span>
                </div>
                <p className="text-xs font-light text-zinc-500 mt-2 tabular-nums">
                  ~{jamStats.avgEasy} Qs / paper
                </p>
              </div>

              <div className="border-b border-white/10 pb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                    Medium
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400/80" />
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl sm:text-4xl font-light text-white tabular-nums">
                    {jamStats.difficultyCounts.Medium}
                  </span>
                  <span className="text-xs font-light text-amber-400/90 tabular-nums">
                    {jamStats.medPct}%
                  </span>
                </div>
                <p className="text-xs font-light text-zinc-500 mt-2 tabular-nums">
                  ~{jamStats.avgMed} Qs / paper
                </p>
              </div>

              <div className="border-b border-white/10 pb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                    Hard
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400/80" />
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl sm:text-4xl font-light text-white tabular-nums">
                    {jamStats.difficultyCounts.Hard}
                  </span>
                  <span className="text-xs font-light text-rose-400/90 tabular-nums">
                    {jamStats.hardPct}%
                  </span>
                </div>
                <p className="text-xs font-light text-zinc-500 mt-2 tabular-nums">
                  ~{jamStats.avgHard} Qs / paper
                </p>
              </div>
            </section>

            {/* Hairline Difficulty Balance Bar */}
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-light text-zinc-400">
                <span className="uppercase tracking-[0.18em] text-[11px] text-zinc-500">
                  Difficulty Split
                </span>
                <div className="flex items-center gap-4 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
                    Easy {jamStats.easyPct}%
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400/80" />
                    Medium {jamStats.medPct}%
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400/80" />
                    Hard {jamStats.hardPct}%
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden flex">
                <div
                  style={{ width: `${jamStats.easyPct}%` }}
                  className="bg-emerald-400/80 h-full"
                />
                <div
                  style={{ width: `${jamStats.medPct}%` }}
                  className="bg-amber-400/80 h-full"
                />
                <div
                  style={{ width: `${jamStats.hardPct}%` }}
                  className="bg-rose-400/80 h-full"
                />
              </div>
            </section>

            {/* MAIN CHART PANEL: Subject Questions Over The Years */}
            <section className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 sm:p-8 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                <div>
                  <h2 className="text-xl font-light tracking-wide text-white">
                    Subject Distribution by Year
                  </h2>
                  <p className="text-xs font-light text-zinc-400 mt-1">
                    Question weightage across all 7 IIT JAM Physics subjects ({jamStats.minYear}–{jamStats.maxYear})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center p-0.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs">
                    {[
                      { id: "stacked", label: "Stacked" },
                      { id: "grouped", label: "Grouped" },
                      { id: "trend", label: "Trends" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedChartType(opt.id)}
                        className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                          selectedChartType === opt.id
                            ? "bg-white text-black font-medium"
                            : "text-zinc-400 hover:text-white font-light"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <select
                    value={selectedYearFilter}
                    onChange={(e) => setSelectedYearFilter(e.target.value)}
                    className="bg-zinc-950/80 border border-white/10 text-xs font-light text-zinc-200 px-3 py-2 rounded-lg outline-none focus:border-white/30 cursor-pointer"
                  >
                    <option value="All">
                      All Years ({jamStats.minYear}–{jamStats.maxYear})
                    </option>
                    {[...jamStats.years].reverse().map((y) => (
                      <option key={y} value={y.toString()}>
                        IIT JAM {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ width: "100%", height: 340 }} className="pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  {selectedChartType === "stacked" ? (
                    <BarChart
                      data={activeYearData}
                      margin={{ top: 12, right: 8, bottom: 4, left: -22 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0d" vertical={false} />
                      <XAxis
                        dataKey="year"
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        domain={[0, 65]}
                      />
                      <Tooltip content={<CustomYearChartTooltip />} cursor={{ fill: "#ffffff06" }} />
                      {Object.keys(SUBJECT_CONFIG).map((sId) => (
                        <Bar
                          key={sId}
                          dataKey={SUBJECT_CONFIG[sId].shortName}
                          stackId="a"
                          fill={SUBJECT_CONFIG[sId].color}
                        />
                      ))}
                    </BarChart>
                  ) : selectedChartType === "grouped" ? (
                    <BarChart
                      data={activeYearData}
                      margin={{ top: 12, right: 8, bottom: 4, left: -22 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0d" vertical={false} />
                      <XAxis
                        dataKey="year"
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomYearChartTooltip />} cursor={{ fill: "#ffffff06" }} />
                      {Object.keys(SUBJECT_CONFIG).map((sId) => (
                        <Bar
                          key={sId}
                          dataKey={SUBJECT_CONFIG[sId].shortName}
                          fill={SUBJECT_CONFIG[sId].color}
                          radius={[2, 2, 0, 0]}
                        />
                      ))}
                    </BarChart>
                  ) : (
                    <LineChart
                      data={activeYearData}
                      margin={{ top: 12, right: 8, bottom: 4, left: -22 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0d" vertical={false} />
                      <XAxis
                        dataKey="year"
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomYearChartTooltip />} />
                      {Object.keys(SUBJECT_CONFIG).map((sId) => (
                        <Line
                          key={sId}
                          type="monotone"
                          dataKey={SUBJECT_CONFIG[sId].shortName}
                          stroke={SUBJECT_CONFIG[sId].color}
                          strokeWidth={1.75}
                          dot={{ r: 2, fill: SUBJECT_CONFIG[sId].color }}
                          activeDot={{ r: 4.5 }}
                        />
                      ))}
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Clean Subject Legend Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-4 border-t border-white/[0.08]">
                {Object.keys(SUBJECT_CONFIG).map((sId) => {
                  const item = jamStats.subjectCounts[sId];
                  return (
                    <div
                      key={sId}
                      className="px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col justify-between"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0 border border-white/20"
                          style={{ backgroundColor: item.color }}
                        />
                        <span
                          className="text-[11px] font-light truncate text-zinc-400"
                          title={item.name}
                        >
                          {item.shortName}
                        </span>
                      </div>
                      <div className="mt-2 flex items-baseline justify-between tabular-nums">
                        <span className="text-base font-light text-white">{item.count}</span>
                        <span className="text-[10px] text-zinc-500">
                          {jamStats.totalQuestions > 0
                            ? Math.round((item.count / jamStats.totalQuestions) * 100)
                            : 0}
                          %
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Single Year Deep-Dive (when a specific year is selected) */}
            {selectedYearSummary && (
              <section className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 sm:p-8 space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-4 border-b border-white/[0.08] pb-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                      Single Paper View
                    </p>
                    <h3 className="text-xl font-light tracking-wide text-white mt-1">
                      IIT JAM {selectedYearFilter} Breakdown
                    </h3>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-light tabular-nums">
                    <span className="text-emerald-400/90">{selectedYearSummary.easy} Easy</span>
                    <span className="text-amber-400/90">{selectedYearSummary.med} Medium</span>
                    <span className="text-rose-400/90">{selectedYearSummary.hard} Hard</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {selectedYearSummary.subjectList.map((subj) => (
                    <div
                      key={subj.id}
                      className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col justify-between"
                    >
                      <span className="text-[11px] text-zinc-400 font-light truncate">
                        {subj.shortName}
                      </span>
                      <div className="mt-2.5 flex items-baseline justify-between tabular-nums">
                        <span className="text-lg font-light text-white">{subj.count}</span>
                        <span className="text-[11px] text-zinc-500">{subj.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* YEAR-BY-YEAR MATRIX TABLE */}
            <section className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 sm:p-8 space-y-5">
              <div>
                <h2 className="text-xl font-light tracking-wide text-white">
                  Year-by-Year Subject &amp; Difficulty Matrix
                </h2>
                <p className="text-xs font-light text-zinc-400 mt-1">
                  Exact question counts per subject and difficulty tier ({jamStats.minYear}–{jamStats.maxYear})
                </p>
              </div>

              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full text-left text-xs border-collapse tabular-nums">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-500 text-[10px] font-medium uppercase tracking-[0.14em]">
                      <th className="py-3 pr-4">Year</th>
                      {Object.keys(SUBJECT_CONFIG).map((sId) => (
                        <th key={sId} className="py-3 px-2.5 text-center text-zinc-400 font-medium">
                          {SUBJECT_CONFIG[sId].shortName}
                        </th>
                      ))}
                      <th className="py-3 px-2.5 text-center text-emerald-400/80 font-medium">Easy</th>
                      <th className="py-3 px-2.5 text-center text-amber-400/80 font-medium">Med</th>
                      <th className="py-3 px-2.5 text-center text-rose-400/80 font-medium">Hard</th>
                      <th className="py-3 pl-3 text-right text-zinc-300 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] font-light">
                    {[...jamStats.yearlySubjectData].reverse().map((row) => (
                      <tr key={row.year} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-3 pr-4 font-normal text-white whitespace-nowrap">
                          {row.year}
                        </td>
                        {Object.keys(SUBJECT_CONFIG).map((sId) => {
                          const count = row[sId] || 0;
                          return (
                            <td key={sId} className="py-3 px-2.5 text-center">
                              <span
                                className={`inline-block min-w-[26px] px-1.5 py-0.5 rounded text-[11px] ${
                                  count >= 10
                                    ? "bg-white/15 text-white font-medium"
                                    : count >= 7
                                    ? "text-zinc-200"
                                    : "text-zinc-500"
                                }`}
                              >
                                {count}
                              </span>
                            </td>
                          );
                        })}
                        <td className="py-3 px-2.5 text-center text-emerald-400/90">{row.easy}</td>
                        <td className="py-3 px-2.5 text-center text-amber-400/90">{row.medium}</td>
                        <td className="py-3 px-2.5 text-center text-rose-400/90">{row.hard}</td>
                        <td className="py-3 pl-3 text-right font-normal text-white">{row.total}</td>
                      </tr>
                    ))}

                    <tr className="bg-white/[0.04] border-t border-white/15 font-medium">
                      <td className="py-3.5 pr-4 text-white whitespace-nowrap">
                        Total ({jamStats.yearCount} yrs)
                      </td>
                      {Object.keys(SUBJECT_CONFIG).map((sId) => (
                        <td key={sId} className="py-3.5 px-2.5 text-center text-white">
                          {jamStats.subjectCounts[sId].count}
                        </td>
                      ))}
                      <td className="py-3.5 px-2.5 text-center text-emerald-400">
                        {jamStats.difficultyCounts.Easy}
                      </td>
                      <td className="py-3.5 px-2.5 text-center text-amber-400">
                        {jamStats.difficultyCounts.Medium}
                      </td>
                      <td className="py-3.5 px-2.5 text-center text-rose-400">
                        {jamStats.difficultyCounts.Hard}
                      </td>
                      <td className="py-3.5 pl-3 text-right text-white">
                        {jamStats.totalQuestions}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* HIGH-YIELD TOPICS + EXAM BLUEPRINT */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 sm:p-8 space-y-5">
                <div>
                  <h2 className="text-xl font-light tracking-wide text-white">
                    High-Yield Topics
                  </h2>
                  <p className="text-xs font-light text-zinc-400 mt-1">
                    Most frequently tested subtopics across all {jamStats.yearCount} papers
                  </p>
                </div>

                <div className="divide-y divide-white/[0.06] max-h-[460px] overflow-y-auto pr-1">
                  {jamStats.rankedTopics.slice(0, 16).map((topic, idx) => {
                    const subjCfg = SUBJECT_CONFIG[topic.subjectId] || SUBJECT_CONFIG.solid;
                    return (
                      <div
                        key={idx}
                        className="py-3.5 flex items-center justify-between gap-4 hover:bg-white/[0.02] px-2 -mx-2 rounded-lg transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className="text-[11px] text-zinc-600 tabular-nums w-5">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="text-sm font-light text-white truncate">
                              {topic.name}
                            </span>
                          </div>
                          <span className="text-[11px] font-light text-zinc-500 pl-7">
                            {subjCfg.shortName}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 shrink-0 tabular-nums">
                          <div className="text-right">
                            <div className="text-sm font-normal text-white">{topic.count} Qs</div>
                            <div className="text-[11px] text-zinc-500">{topic.marksTotal} marks</div>
                          </div>
                          <Link
                            href="/questions"
                            onClick={(e) => {
                              e.preventDefault();
                              navigateWithTransition("/questions");
                            }}
                            className="-my-3 -mr-3 flex h-11 w-11 items-center justify-center text-sm text-zinc-400 hover:text-white transition sm:m-0 sm:h-auto sm:w-auto sm:text-xs sm:text-zinc-500"
                            aria-label={`Practice ${topic.name}`}
                          >
                            →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-light tracking-wide text-white">
                      Paper Structure
                    </h2>
                    <p className="text-xs font-light text-zinc-400 mt-1">
                      Official IIT JAM Physics · 100 Marks
                    </p>
                  </div>

                  <div className="divide-y divide-white/[0.08]">
                    <div className="py-4 first:pt-1">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-normal text-white">Section A · MCQ</span>
                        <span className="text-xs text-zinc-300 tabular-nums">50 Marks</span>
                      </div>
                      <p className="text-xs font-light text-zinc-500 mt-1">
                        30 questions · 10 × 1M (−⅓) &amp; 20 × 2M (−⅔)
                      </p>
                    </div>

                    <div className="py-4">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-normal text-white">Section B · MSQ</span>
                        <span className="text-xs text-zinc-300 tabular-nums">20 Marks</span>
                      </div>
                      <p className="text-xs font-light text-zinc-500 mt-1">
                        10 questions · 2M each · No negative marking
                      </p>
                    </div>

                    <div className="py-4">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-normal text-white">Section C · NAT</span>
                        <span className="text-xs text-zinc-300 tabular-nums">30 Marks</span>
                      </div>
                      <p className="text-xs font-light text-zinc-500 mt-1">
                        20 questions · 10 × 1M &amp; 10 × 2M · No negative
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/questions"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/questions");
                  }}
                  className="w-full py-3 rounded-xl bg-white text-black font-medium text-center text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition"
                >
                  Practice Papers →
                </Link>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: MY PERFORMANCE ANALYTICS */}
        {/* ========================================================================= */}
        {activeTab === "personal" && (
          <div className="space-y-10">
            {status === "unauthenticated" ? (
              <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-10 sm:p-14 text-center max-w-xl mx-auto space-y-6">
                <div className="space-y-2">
                  <h2 className="text-2xl font-light tracking-wide text-white">
                    Sign In to Track Your Performance
                  </h2>
                  <p className="text-zinc-400 font-light text-sm max-w-md mx-auto">
                    Log in with Google to view your personal attempts, 30-day accuracy trend, solving speed, and weak topics.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => signIn("google", { callbackUrl: "/analytics?tab=personal" })}
                  className="px-6 py-3 rounded-xl bg-white text-black font-medium hover:bg-zinc-200 transition text-xs uppercase tracking-[0.15em] cursor-pointer"
                >
                  Sign In with Google
                </button>
              </div>
            ) : isPersonalLoading || !personalData ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="h-64 bg-white/[0.04] rounded-2xl animate-pulse" />
                  <div className="h-64 bg-white/[0.04] rounded-2xl animate-pulse md:col-span-2" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-24 bg-white/[0.04] rounded-2xl animate-pulse" />
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Personal Stats Strip */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
                  <div className="border-b border-white/10 pb-4">
                    <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                      Attempted
                    </div>
                    <div className="text-3xl font-light text-white tabular-nums">
                      {personalData.totalAttempts}
                    </div>
                  </div>
                  <div className="border-b border-white/10 pb-4">
                    <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                      Correct
                    </div>
                    <div className="text-3xl font-light text-white tabular-nums">
                      {personalData.totalCorrect}
                    </div>
                  </div>
                  <div className="border-b border-white/10 pb-4">
                    <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                      Avg Time / Q
                    </div>
                    <div className="text-3xl font-light text-white tabular-nums">
                      {personalData.avgTimeTaken}s
                    </div>
                  </div>
                  <div className="border-b border-white/10 pb-4">
                    <div className="text-zinc-500 text-[11px] font-medium uppercase tracking-[0.2em] mb-2">
                      Streak
                    </div>
                    <div className="text-3xl font-light text-white tabular-nums">
                      {personalData.streak} d
                    </div>
                  </div>
                </div>

                {/* Overall Accuracy Ring & 30-Day Trend */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center">
                    <h2 className="text-zinc-400 text-xs uppercase tracking-[0.18em] font-medium mb-6 w-full text-left">
                      Overall Accuracy
                    </h2>
                    <ActivityRing
                      percentage={
                        personalData.totalAttempts > 0
                          ? Math.round((personalData.totalCorrect / personalData.totalAttempts) * 100)
                          : 0
                      }
                      size={170}
                      strokeWidth={12}
                      color="#ffffff"
                    />
                    <p className="mt-6 text-zinc-500 font-light text-xs">
                      Based on {personalData.totalAttempts} total attempts
                    </p>
                  </div>

                  <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-8 lg:col-span-2">
                    <h2 className="text-zinc-400 text-xs uppercase tracking-[0.18em] font-medium mb-6">
                      Accuracy Trend · Last 30 Days
                    </h2>
                    <div style={{ width: "100%", height: 280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={personalData.dailyAccuracy}
                          margin={{ top: 5, right: 16, bottom: 5, left: -12 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0d" vertical={false} />
                          <XAxis
                            dataKey="date"
                            stroke="#71717a"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={30}
                          />
                          <YAxis
                            stroke="#71717a"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            domain={[0, 100]}
                            tickFormatter={(value) => `${value}%`}
                          />
                          <Tooltip content={<CustomPerformanceTooltip />} />
                          <Line
                            type="monotone"
                            dataKey="accuracy"
                            stroke="#ffffff"
                            strokeWidth={1.75}
                            dot={false}
                            activeDot={{ r: 4.5, fill: "#ffffff", stroke: "#000", strokeWidth: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Subject Accuracy & Weak Topics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-8">
                    <h2 className="text-zinc-400 text-xs uppercase tracking-[0.18em] font-medium mb-6">
                      Accuracy by Subject
                    </h2>
                    <div style={{ width: "100%", height: 280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={personalData.subjectAccuracy}
                          margin={{ top: 5, right: 8, bottom: 5, left: -16 }}
                          layout="vertical"
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0d" horizontal={false} />
                          <XAxis type="number" domain={[0, 100]} hide />
                          <YAxis
                            dataKey="subject"
                            type="category"
                            stroke="#a1a1aa"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            width={100}
                          />
                          <Tooltip
                            content={<CustomPerformanceTooltip />}
                            cursor={{ fill: "#ffffff06" }}
                          />
                          <Bar dataKey="accuracy" radius={[0, 3, 3, 0]} barSize={20} fill="#a1a1aa">
                            {personalData.subjectAccuracy.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={entry.accuracy >= 50 ? "#ffffff" : "#71717a"}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-black/45 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 sm:p-8">
                    <h2 className="text-zinc-400 text-xs uppercase tracking-[0.18em] font-medium mb-6">
                      Topics to Review
                    </h2>
                    {personalData.weakTopics && personalData.weakTopics.length > 0 ? (
                      <div className="divide-y divide-white/[0.08]">
                        {personalData.weakTopics.map((topic, idx) => (
                          <Link
                            key={idx}
                            href="/questions"
                            onClick={(e) => {
                              e.preventDefault();
                              navigateWithTransition("/questions");
                            }}
                            className="flex items-center justify-between py-4 hover:bg-white/[0.02] px-2 -mx-2 rounded-lg transition-colors group"
                          >
                            <span className="font-light text-base text-zinc-200 group-hover:text-white transition-colors">
                              {topic}
                            </span>
                            <span className="text-zinc-500 group-hover:text-white transition-colors">
                              →
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-48 text-zinc-500 text-center">
                        <p className="font-light text-zinc-300 text-sm">Not enough data yet</p>
                        <p className="text-xs font-light mt-1 text-zinc-500">
                          Keep solving questions to surface weak topics automatically.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
          <div
            className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('/bgpicdarker.png')",
            }}
          />
          <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      }
    >
      <AnalyticsContent />
    </Suspense>
  );
}
