"use client";

import { useState, useCallback } from "react";
import TestModal from "./TestModal";
import PracticeSession from "./PracticeSession";
import { syllabus } from "../../data/syllabus";

function buildRandomizedQuestions(config, allQuestions, advancedQuestions, isPro, attemptedIds) {
  const pool =
    config.includeAdvanced && isPro && advancedQuestions?.length > 0
      ? [...allQuestions, ...advancedQuestions]
      : allQuestions;

  let allowedSubtopicsSet = null;
  if (config.syllabusMode === "specific" && config.selectedChapters?.length > 0) {
    const allowedSubtopics = syllabus
      .filter((s) => config.selectedChapters.includes(s.id))
      .flatMap((s) => s.subtopics);
    allowedSubtopicsSet = new Set(allowedSubtopics);
  }

  const filtered = pool.filter((q) => {
    if (!config.types.includes(q.type)) return false;
    if (config.unattemptedOnly && attemptedIds && attemptedIds.has(`${q.year}-${q.id}`)) {
      return false;
    }

    if (config.yearMode !== "All") {
      if (config.yearMode === "Last 3" && q.year < 2024) return false;
      if (config.yearMode === "Last 5" && q.year < 2022) return false;
      if (
        config.yearMode === "Custom" &&
        (q.year < config.customYearStart || q.year > config.customYearEnd)
      ) {
        return false;
      }
    }

    if (config.syllabusMode === "specific") {
      if (config.selectedSubSubtopics && config.selectedSubSubtopics.length > 0) {
        const subSubSet = new Set(config.selectedSubSubtopics);
        if (q.subSubtopic) {
          if (!subSubSet.has(q.subSubtopic)) return false;
        } else if (config.selectedSubtopics?.length > 0) {
          if (!config.selectedSubtopics.includes(q.subject)) return false;
        } else if (allowedSubtopicsSet && !allowedSubtopicsSet.has(q.subject)) {
          return false;
        }
      } else if (config.selectedSubtopics?.length > 0) {
        if (!config.selectedSubtopics.includes(q.subject)) return false;
      } else if (allowedSubtopicsSet && !allowedSubtopicsSet.has(q.subject)) {
        return false;
      }
    }

    return true;
  });

  // Fisher-Yates shuffle across all matching years and topics
  const shuffled = [...filtered];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, config.numQuestions);
}

export default function PracticeManager({
  allQuestions,
  advancedQuestions = [],
  isPro = false,
  onOpenUpgrade = null,
  attemptedIds = null,
  vaultItems = null,
  onToggleBookmark = null,
  onAttemptSaved = null,
  onClose,
}) {
  const [phase, setPhase] = useState("config"); // config | active
  const [activeConfig, setActiveConfig] = useState(null);
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [sessionKey, setSessionKey] = useState(0);

  const launchWithConfig = useCallback(
    (cfg) => {
      const picked = buildRandomizedQuestions(
        cfg,
        allQuestions,
        advancedQuestions,
        isPro,
        attemptedIds
      );
      if (picked.length === 0) {
        alert("No questions match your current filters. Try relaxing year or topic options.");
        return;
      }
      setActiveConfig(cfg);
      setSessionQuestions(picked);
      setSessionKey((k) => k + 1);
      setPhase("active");
    },
    [allQuestions, advancedQuestions, isPro, attemptedIds]
  );

  if (phase === "config") {
    return (
      <TestModal
        title="Practice Mode"
        subtitle="Untimed randomized PYQs mixed across years"
        hideDuration
        defaultNumQuestions={20}
        submitLabel="Start Practice"
        allQuestions={allQuestions}
        advancedQuestions={advancedQuestions}
        isPro={isPro}
        onOpenUpgrade={onOpenUpgrade}
        attemptedIds={attemptedIds}
        onClose={onClose}
        onGenerate={launchWithConfig}
      />
    );
  }

  return (
    <PracticeSession
      key={sessionKey}
      questions={sessionQuestions}
      config={activeConfig}
      vaultItems={vaultItems}
      onToggleBookmark={onToggleBookmark}
      onAttemptSaved={onAttemptSaved}
      onShuffleNewSet={() => activeConfig && launchWithConfig(activeConfig)}
      onChangeFilters={() => setPhase("config")}
      onClose={onClose}
    />
  );
}
