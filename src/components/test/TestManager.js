import { useState, useMemo } from "react";
import TestModal from "./TestModal";
import TestOverview from "./TestOverview";
import TestInterface from "./TestInterface";
import TestResult from "./TestResult";

export default function TestManager({ allQuestions, onClose, presetPaperYear = null }) {
  // Build official 3-hour full paper preset if presetPaperYear is provided
  const presetBundle = useMemo(() => {
    if (!presetPaperYear) return null;
    const yearNum = Number(presetPaperYear);
    const paperQuestions = allQuestions
      .filter((q) => Number(q.year) === yearNum)
      .sort((a, b) => Number(a.id) - Number(b.id));

    if (paperQuestions.length === 0) return null;

    return {
      questions: paperQuestions,
      config: {
        title: `IIT JAM ${yearNum} Physics · Official CBT Mock`,
        isFullPaper: true,
        paperYear: yearNum,
        syllabusMode: "full",
        types: ["MCQ", "MSQ", "NAT"],
        duration: 180,
        numQuestions: paperQuestions.length,
      },
    };
  }, [allQuestions, presetPaperYear]);

  // testState: 'config' | 'overview' | 'active' | 'result'
  const [testState, setTestState] = useState(presetBundle ? "overview" : "config");
  const [config, setConfig] = useState(presetBundle ? presetBundle.config : null);
  const [testQuestions, setTestQuestions] = useState(presetBundle ? presetBundle.questions : []);
  const [answers, setAnswers] = useState(null);

  const handleGenerate = (newConfig) => {
    const { syllabus } = require("../../data/syllabus");

    let allowedSubtopicsSet = null;
    if (newConfig.syllabusMode === "specific") {
      if (newConfig.selectedChapters && newConfig.selectedChapters.length > 0) {
        const allowedSubtopics = syllabus
          .filter((s) => newConfig.selectedChapters.includes(s.id))
          .flatMap((s) => s.subtopics);
        allowedSubtopicsSet = new Set(allowedSubtopics);
      }
    }

    const filtered = allQuestions.filter((q) => {
      if (!newConfig.types.includes(q.type)) return false;

      if (newConfig.yearMode !== "All") {
        if (newConfig.yearMode === "Last 3") {
          if (q.year < 2024) return false;
        } else if (newConfig.yearMode === "Last 5") {
          if (q.year < 2022) return false;
        } else if (newConfig.yearMode === "Custom") {
          if (q.year < newConfig.customYearStart || q.year > newConfig.customYearEnd) return false;
        }
      }

      if (newConfig.syllabusMode === "specific") {
        if (newConfig.selectedSubSubtopics && newConfig.selectedSubSubtopics.length > 0) {
          const subSubSet = new Set(newConfig.selectedSubSubtopics);
          if (q.subSubtopic) {
            if (!subSubSet.has(q.subSubtopic)) return false;
          } else if (newConfig.selectedSubtopics && newConfig.selectedSubtopics.length > 0) {
            if (!newConfig.selectedSubtopics.includes(q.subject)) return false;
          } else if (allowedSubtopicsSet && !allowedSubtopicsSet.has(q.subject)) {
            return false;
          }
        } else if (newConfig.selectedSubtopics && newConfig.selectedSubtopics.length > 0) {
          if (!newConfig.selectedSubtopics.includes(q.subject)) return false;
        } else if (allowedSubtopicsSet) {
          if (!allowedSubtopicsSet.has(q.subject)) return false;
        }
      }

      return true;
    });

    // Fisher-Yates shuffle
    const shuffled = [...filtered];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const finalQuestions = shuffled.slice(0, newConfig.numQuestions);

    if (finalQuestions.length === 0) {
      alert("No questions found matching your criteria. Please adjust the filters.");
      return;
    }

    setTestQuestions(finalQuestions);
    setConfig(newConfig);
    setTestState("overview");
  };

  const handleStart = () => {
    setTestState("active");
  };

  const handleSubmit = (finalAnswers) => {
    setAnswers(finalAnswers);
    setTestState("result");
  };

  return (
    <>
      {testState === "config" && (
        <TestModal onClose={onClose} onGenerate={handleGenerate} allQuestions={allQuestions} />
      )}
      {testState === "overview" && (
        <TestOverview
          config={config}
          questionsCount={testQuestions.length}
          testQuestions={testQuestions}
          onStart={handleStart}
          onCancel={onClose}
        />
      )}
      {testState === "active" && (
        <TestInterface
          questions={testQuestions}
          durationMins={config.duration}
          testTitle={config.title || "Test Mode"}
          onSubmit={handleSubmit}
        />
      )}
      {testState === "result" && (
        <TestResult
          questions={testQuestions}
          answers={answers}
          config={config}
          testMode={config?.isFullPaper ? "FULL_PAPER" : "CUSTOM"}
          onClose={onClose}
        />
      )}
    </>
  );
}
