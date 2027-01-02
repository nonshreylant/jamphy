import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import MathText from "../MathText";
import InlineLofiPlayer from "../InlineLofiPlayer";
import JamCalculator from "../JamCalculator";
import ConstantsFormulaDrawer from "../ConstantsFormulaDrawer";

export default function TestInterface({ questions, durationMins, testTitle = "Test Mode", onSubmit }) {
  const [timeRemaining, setTimeRemaining] = useState(durationMins * 60);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Format: { [index]: { status: 'answered'|'review'|'visited'|'unvisited', value: any } }
  const [answers, setAnswers] = useState(() => {
    const initial = {};
    questions.forEach((_, i) => {
      initial[i] = { status: 'unvisited', value: null };
    });
    // Mark first question as visited
    initial[0] = { status: 'visited', value: null };
    return initial;
  });

  const [currentValue, setCurrentValue] = useState(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isConstantsOpen, setIsConstantsOpen] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [paletteSection, setPaletteSection] = useState("ALL");

  const handleFinalSubmitRef = useRef();
  const isSubmittingRef = useRef(false);

  // Warn before accidentally closing/refreshing tab mid-exam
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isSubmittingRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  // Timer logic
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleFinalSubmitRef.current?.();
      return;
    }
    const timer = setInterval(() => {
      setTimeRemaining(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeRemaining]);

  // Sync currentValue when currentIndex changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentValue(answers[currentIndex]?.value ?? null);
    
    // Mark as visited if unvisited
    if (answers[currentIndex]?.status === 'unvisited') {
      setAnswers(prev => ({
        ...prev,
        [currentIndex]: { ...prev[currentIndex], status: 'visited' }
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const activeQuestion = questions[currentIndex];
  const isNAT = activeQuestion?.type === "NAT";
  const isMSQ = activeQuestion?.type === "MSQ";

  const handleSingleAnswer = (index) => {
    setCurrentValue(index);
  };

  const handleMultipleAnswer = (index) => {
    setCurrentValue(prev => {
      const current = Array.isArray(prev) ? prev : [];
      if (current.includes(index)) {
        return current.filter(ans => ans !== index);
      }
      return [...current, index];
    });
  };

  const handleNATAnswer = (e) => {
    const val = e.target.value;
    // Allow signed real number entry (including intermediate "-" or "." states)
    if (val === "" || /^-?\d*\.?\d*$/.test(val)) {
      setCurrentValue(val);
    }
  };

  const handleNATKeypad = (key) => {
    setCurrentValue((prev) => {
      const s = prev === null || prev === undefined ? "" : String(prev);
      if (key === "CLEAR") return "";
      if (key === "BKSP") return s.slice(0, -1);
      if (key === "SIGN") {
        if (!s) return "-";
        return s.startsWith("-") ? s.slice(1) : `-${s}`;
      }
      if (key === ".") {
        if (s.includes(".")) return s;
        if (s === "" || s === "-") return `${s}0.`;
        return `${s}.`;
      }
      return `${s}${key}`;
    });
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleClearResponse = () => {
    setCurrentValue(null);
    setAnswers(prev => ({
      ...prev,
      [currentIndex]: { status: 'visited', value: null }
    }));
  };

  const handleMarkForReview = () => {
    setAnswers(prev => ({
      ...prev,
      [currentIndex]: { status: 'review', value: currentValue }
    }));
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleSaveAndNext = () => {
    // If value is null, empty string, or empty array, it means unattempted, keep as visited (or red if it was visited)
    const isEmpty = currentValue === null || currentValue === "" || (Array.isArray(currentValue) && currentValue.length === 0);
    
    setAnswers(prev => ({
      ...prev,
      [currentIndex]: { status: isEmpty ? 'visited' : 'answered', value: currentValue }
    }));
    
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleFinalSubmit = () => {
    isSubmittingRef.current = true;
    setShowSubmitModal(false);
    // Make sure current question state is saved before submitting
    const finalAnswers = { ...answers };
    const isEmpty = currentValue === null || currentValue === "" || (Array.isArray(currentValue) && currentValue.length === 0);
    
    finalAnswers[currentIndex] = {
      status: finalAnswers[currentIndex].status === 'review' ? 'review' : (isEmpty ? 'visited' : 'answered'),
      value: currentValue
    };
    
    onSubmit(finalAnswers);
  };

  // Live preview of counts including any unsaved choice on the current question
  const getLiveStats = () => {
    const snapshot = { ...answers };
    const isEmpty = currentValue === null || currentValue === "" || (Array.isArray(currentValue) && currentValue.length === 0);
    snapshot[currentIndex] = {
      status: snapshot[currentIndex]?.status === 'review' ? 'review' : (isEmpty ? 'visited' : 'answered'),
      value: currentValue,
    };
    const values = Object.values(snapshot);
    return {
      answered: values.filter(a => a.status === 'answered').length,
      review: values.filter(a => a.status === 'review').length,
      visited: values.filter(a => a.status === 'visited' && (a.value === null || a.value === "" || (Array.isArray(a.value) && a.value.length === 0))).length,
      unvisited: values.filter(a => a.status === 'unvisited').length,
    };
  };

  const sectionCounts = {
    MCQ: questions.filter(q => q.type === "MCQ").length,
    MSQ: questions.filter(q => q.type === "MSQ").length,
    NAT: questions.filter(q => q.type === "NAT").length,
  };
  const availableSections = ["MCQ", "MSQ", "NAT"].filter(s => sectionCounts[s] > 0);
  
  useEffect(() => {
    handleFinalSubmitRef.current = handleFinalSubmit;
  });

  // Stats for legend
  const stats = {
    answered: Object.values(answers).filter(a => a.status === 'answered').length,
    review: Object.values(answers).filter(a => a.status === 'review').length,
    visited: Object.values(answers).filter(a => a.status === 'visited' && (a.value === null || a.value === "" || (Array.isArray(a.value) && a.value.length === 0))).length, // Visited but not answered or reviewed
    unvisited: Object.values(answers).filter(a => a.status === 'unvisited').length,
  };

  if (!questions || questions.length === 0) {
    return (
      <div
        className="fixed inset-0 z-[100] bg-cover bg-center bg-no-repeat flex flex-col items-center justify-center h-[100dvh] text-white"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.66)), url('/bgpicdarker.png')",
        }}
      >
        <p className="text-zinc-400 font-light">No questions available to display.</p>
        <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition cursor-pointer">Go Back</button>
      </div>
    );
  }

  if (!activeQuestion) {
    return (
      <div
        className="fixed inset-0 z-[100] bg-cover bg-center bg-no-repeat flex flex-col items-center justify-center h-[100dvh] text-white"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.66)), url('/bgpicdarker.png')",
        }}
      >
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
        <p className="text-zinc-400 font-light tracking-wide">Loading question...</p>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-cover bg-center bg-no-repeat flex flex-col h-[100dvh] text-white overflow-hidden font-sans"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0, 0, 0, 0.54), rgba(0, 0, 0, 0.64)), url('/bgpicdarker.png')",
      }}
    >
      
      {/* Top Bar */}
      <div className="h-14 sm:h-16 border-b border-zinc-800 bg-transparent flex items-center justify-between px-3 sm:px-6 md:px-10 shrink-0 gap-2">
        <div className="hidden sm:flex gap-4 md:gap-6 items-center min-w-0">
          <div className="font-light text-sm sm:text-xl tracking-wide text-white truncate max-w-[280px] hidden sm:block">{testTitle}</div>
          
          {/* Legend Overview */}
          <div className="hidden xl:flex gap-4 text-xs font-medium text-zinc-400">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-green-500"></div> {stats.answered}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-red-500"></div> {stats.visited}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-purple-500"></div> {stats.review}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-zinc-700"></div> {stats.unvisited}
            </div>
          </div>
        </div>

        <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-1.5 sm:gap-3.5 shrink-0">
          <div className="hidden lg:block">
            <InlineLofiPlayer />
          </div>
          <button
            type="button"
            onClick={() => setIsCalcOpen((prev) => !prev)}
            title="IIT JAM Scientific Virtual Calculator"
            className={`h-10 min-w-10 sm:h-auto sm:min-w-0 justify-center px-2.5 sm:py-1.5 rounded-xl border text-[11px] font-medium transition cursor-pointer flex items-center gap-1.5 ${
              isCalcOpen
                ? "bg-white text-black border-white"
                : "bg-white/[0.05] border-white/10 text-zinc-200 hover:bg-white/10"
            }`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <line x1="8" y1="6" x2="16" y2="6" />
              <line x1="8" y1="11" x2="8" y2="11.01" />
              <line x1="12" y1="11" x2="12" y2="11.01" />
              <line x1="16" y1="11" x2="16" y2="11.01" />
              <line x1="8" y1="15" x2="8" y2="15.01" />
              <line x1="12" y1="15" x2="12" y2="15.01" />
              <line x1="16" y1="15" x2="16" y2="15.01" />
            </svg>
            <span className="hidden sm:inline">Calc</span>
          </button>
          <button
            type="button"
            onClick={() => setIsConstantsOpen(true)}
            title="Useful Constants & Formula Sheet"
            className="h-10 min-w-10 sm:h-auto sm:min-w-0 justify-center px-2.5 sm:py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-zinc-200 transition cursor-pointer flex items-center gap-1.5"
          >
            <span className="font-serif italic text-xs">ħ</span>
            <span className="hidden sm:inline">Constants</span>
          </button>
          <div className={`text-sm sm:text-xl font-bold font-mono tabular-nums ${timeRemaining < 300 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {formatTime(timeRemaining)}
          </div>
          <button
            type="button"
            onClick={() => setIsPaletteOpen((prev) => !prev)}
            className="md:hidden h-10 min-w-10 sm:h-auto sm:min-w-0 justify-center px-2.5 sm:py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-zinc-200"
          >
            {currentIndex + 1}/{questions.length}
          </button>
          <button 
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="text-xs sm:text-sm font-medium sm:font-light tracking-wider sm:tracking-widest text-zinc-300 sm:text-zinc-400 uppercase hover:text-white transition border border-zinc-700 sm:border-0 sm:border-b sm:border-transparent sm:hover:border-white h-10 sm:h-auto px-3 sm:px-0 sm:pb-1 rounded-xl sm:rounded-none cursor-pointer"
          >
            Submit<span className="hidden sm:inline"> Test</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden relative">
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-y-auto relative px-4 sm:px-6 md:px-24">
          
          <div className="py-5 sm:py-8 md:py-16 flex-1 max-w-5xl mx-auto w-full">
            <div className="flex items-center gap-3 sm:gap-5 mb-6 sm:mb-10 flex-wrap">
            <span className="text-lg sm:text-xl font-light text-zinc-500">
              {String(currentIndex + 1).padStart(2, '0')}
            </span>
            <span className="text-xs sm:text-sm font-medium tracking-widest text-zinc-400 uppercase">
              {activeQuestion.type === "MCQ"
                ? "Section-A · MCQ"
                : activeQuestion.type === "MSQ"
                ? "Section-B · MSQ"
                : "Section-C · NAT"}
            </span>
            <span className="text-xs sm:text-sm font-medium tracking-widest text-zinc-500 uppercase">
              {activeQuestion.subject}
            </span>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-zinc-300">
              {activeQuestion.type === "MCQ"
                ? `+${activeQuestion.marks || 1}M / −${(activeQuestion.marks || 1) === 2 ? "⅔" : "⅓"} wrong`
                : activeQuestion.type === "MSQ"
                ? `+${activeQuestion.marks || 2}M · No neg · No partial`
                : `+${activeQuestion.marks || 1}M · No negative`}
            </span>
          </div>

          <div className="text-[16px] sm:text-[18px] md:text-[20px] leading-[1.7] sm:leading-[1.8] text-zinc-100 font-normal mb-6 sm:mb-8 overflow-x-auto">
            <MathText>{activeQuestion.question}</MathText>
          </div>

          {(activeQuestion.questionImage || activeQuestion.imageUrl || activeQuestion.image) && (
            <div className="mb-8 sm:mb-12 flex justify-start">
              <div className="bg-white rounded-xl border border-white/10 p-2 sm:p-3 max-w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeQuestion.questionImage || activeQuestion.imageUrl || activeQuestion.image}
                  alt={`Question ${currentIndex + 1} diagram`}
                  className="block max-h-[320px] sm:max-h-[400px] max-w-full w-auto h-auto object-contain"
                />
              </div>
            </div>
          )}

          {/* Options / Input */}
          <div className="mb-24 sm:mb-32">
            {isNAT ? (
              <div className="max-w-xs space-y-4">
                <input
                  type="text"
                  inputMode="decimal"
                  value={currentValue ?? ""}
                  onChange={handleNATAnswer}
                  placeholder="Enter signed real number"
                  className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-4 py-3 text-white text-2xl font-mono font-light outline-none focus:border-white/50 transition placeholder-zinc-600"
                />
                {/* Official IIT JAM Style Virtual Numeric Keypad */}
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 select-none">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-zinc-500 px-1">
                    <span>Virtual Numeric Keypad</span>
                    <span>Signed Real</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {["7", "8", "9", "4", "5", "6", "1", "2", "3", "SIGN", "0", "."].map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleNATKeypad(key)}
                        className="h-11 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] active:scale-95 border border-white/10 text-base font-mono text-white transition cursor-pointer"
                      >
                        {key === "SIGN" ? "±" : key}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleNATKeypad("BKSP")}
                      className="h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs uppercase tracking-wider text-zinc-300 transition cursor-pointer"
                    >
                      ⌫ Backspace
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNATKeypad("CLEAR")}
                      className="h-10 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs uppercase tracking-wider text-rose-300 transition cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {activeQuestion.options.map((option, index) => {
                  const isSelected = isMSQ 
                    ? Array.isArray(currentValue) && currentValue.includes(index)
                    : currentValue === index;

                  return (
                    <button
                      key={index}
                      onClick={() => isMSQ ? handleMultipleAnswer(index) : handleSingleAnswer(index)}
                      className={`
                        flex gap-3 sm:gap-4 items-start rounded-2xl border p-3.5 sm:p-4 text-left transition-all
                        ${isSelected ? 'border-white bg-zinc-800/80' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-500'}
                      `}
                    >
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-sm sm:text-[15px] font-bold transition-colors ${isSelected ? "text-black bg-white" : "text-white bg-zinc-800"}`}>
                        {String.fromCharCode(65 + index)}
                      </div>
                      <div className="flex-1 min-w-0 overflow-x-auto">
                        {activeQuestion.optionImages?.[index] && (
                          <div className="bg-white rounded-lg border border-white/10 p-1.5 inline-block max-w-full mb-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={activeQuestion.optionImages[index]}
                              alt={`Option ${String.fromCharCode(65 + index)}`}
                              className="block h-auto max-h-36 max-w-full w-auto object-contain"
                            />
                          </div>
                        )}
                        <MathText className={`text-[14px] sm:text-[16px] leading-relaxed break-words font-normal transition-colors ${isSelected ? "text-white" : "text-zinc-300"}`}>
                          {option}
                        </MathText>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          </div>
          {/* Action Buttons Fixed at Bottom of Main Area */}
          <div className="sticky bottom-0 left-0 right-0 pt-3 sm:py-6 md:py-8 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-black/90 backdrop-blur-3xl border-t border-zinc-800/60 flex items-center justify-between gap-2 sm:gap-8 mt-auto z-10 -mx-4 sm:-mx-6 md:-mx-24 px-4 sm:px-6 md:px-24">
            <button 
              onClick={handleClearResponse}
              className="h-12 sm:h-auto px-3.5 sm:px-0 rounded-xl sm:rounded-none border border-zinc-700 sm:border-0 bg-white/[0.05] sm:bg-transparent text-xs sm:text-base md:text-lg font-medium sm:font-light tracking-wider sm:tracking-widest text-zinc-200 sm:text-zinc-500 uppercase hover:text-white transition"
            >
              Clear
            </button>
            <div className="flex flex-1 sm:flex-none gap-2 sm:gap-8 md:gap-12 items-center">
              <button 
                onClick={handleMarkForReview}
                className="h-12 sm:h-auto px-3.5 sm:px-0 rounded-xl sm:rounded-none border border-zinc-700 sm:border-0 bg-white/[0.05] sm:bg-transparent text-xs sm:text-base md:text-lg font-medium sm:font-light tracking-wider sm:tracking-widest text-zinc-200 sm:text-zinc-500 uppercase hover:text-white transition whitespace-nowrap"
              >
                Review<span className="hidden sm:inline"> Later</span>
              </button>
              <button 
                onClick={handleSaveAndNext}
                className="h-12 sm:h-auto flex-1 sm:flex-none justify-center rounded-xl sm:rounded-none bg-white sm:bg-transparent text-black sm:text-white text-[13px] sm:text-xl md:text-2xl font-semibold sm:font-light tracking-wide sm:tracking-widest uppercase sm:hover:text-zinc-300 transition flex items-center gap-2 sm:gap-4 group whitespace-nowrap"
              >
                Save & Next
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 sm:w-7 sm:h-7 group-hover:translate-x-1 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Side Panel / Mobile Slide-Up Drawer Question Tracker */}
        {isPaletteOpen && (
          <div
            onClick={() => setIsPaletteOpen(false)}
            className="md:hidden fixed inset-0 bg-black/60 z-20"
          />
        )}
        <div className={`${isPaletteOpen ? "fixed inset-x-0 bottom-0 h-[65dvh] z-30 rounded-t-3xl border-t" : "hidden"} md:static md:flex md:w-80 md:h-auto md:rounded-none md:border-t-0 md:border-l bg-zinc-950 md:bg-black/40 backdrop-blur-xl flex-col shrink-0 border-zinc-800`}>
          <div className="p-4 sm:p-5 flex items-center justify-between font-light tracking-widest text-xs uppercase text-zinc-400 border-b border-zinc-800">
            <span>Palette ({stats.answered}/{questions.length})</span>
            <button
              type="button"
              onClick={() => setIsPaletteOpen(false)}
              className="md:hidden text-xs text-zinc-400 hover:text-white px-2 py-1"
            >
              Close
            </button>
          </div>

          {/* Compact Status Legend */}
          <div className="px-4 py-2.5 border-b border-zinc-800/70 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-zinc-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80 shrink-0" />
              <span>Answered ({stats.answered})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-500/80 shrink-0" />
              <span>Not Answered ({stats.visited})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-purple-500/80 shrink-0" />
              <span>Review ({stats.review})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-zinc-700 shrink-0" />
              <span>Unvisited ({stats.unvisited})</span>
            </div>
          </div>

          {/* Section Filter Tabs (when multi-section exam) */}
          {availableSections.length > 1 && (
            <div className="px-4 py-2.5 border-b border-zinc-800/70 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setPaletteSection("ALL")}
                className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap transition cursor-pointer ${
                  paletteSection === "ALL"
                    ? "bg-white text-black font-medium"
                    : "bg-white/[0.04] text-zinc-400 hover:text-white"
                }`}
              >
                All ({questions.length})
              </button>
              {availableSections.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setPaletteSection(sec)}
                  className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap transition cursor-pointer ${
                    paletteSection === sec
                      ? "bg-white text-black font-medium"
                      : "bg-white/[0.04] text-zinc-400 hover:text-white"
                  }`}
                >
                  {sec} ({sectionCounts[sec]})
                </button>
              ))}
            </div>
          )}

          <div className="p-4 overflow-y-auto flex-1">
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-4 gap-2">
              {questions.map((q, index) => {
                if (paletteSection !== "ALL" && q.type !== paletteSection) return null;

                const status = answers[index]?.status;
                const isEmpty = answers[index]?.value === null || answers[index]?.value === "" || (Array.isArray(answers[index]?.value) && answers[index]?.value.length === 0);
                
                let badgeClass = "bg-zinc-900/70 border-zinc-800 text-zinc-500 hover:text-zinc-300"; // unvisited
                
                if (status === 'answered') {
                  badgeClass = "bg-emerald-500/15 border-emerald-500/40 text-emerald-300";
                } else if (status === 'review') {
                  badgeClass = "bg-purple-500/15 border-purple-500/40 text-purple-300";
                } else if (status === 'visited') {
                  badgeClass = isEmpty
                    ? "bg-red-500/10 border-red-500/35 text-red-300"
                    : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300";
                }

                const isActive = currentIndex === index;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(index);
                      setIsPaletteOpen(false);
                    }}
                    className={`h-11 rounded-xl border flex items-center justify-center font-mono text-sm transition-all cursor-pointer ${badgeClass} ${isActive ? 'ring-2 ring-white text-white scale-105' : ''}`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (() => {
        const live = getLiveStats();
        return (
          <div className="fixed inset-0 z-[220] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-zinc-950 border border-white/15 p-6 space-y-5 shadow-2xl">
              <div className="space-y-1">
                <h2 className="text-lg font-medium text-white">Submit exam?</h2>
                <p className="text-xs text-zinc-400">
                  Time remaining: <span className="font-mono text-zinc-200">{formatTime(timeRemaining)}</span>. Once submitted, you cannot change your answers.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3">
                  <div className="text-emerald-300 font-mono text-lg">{live.answered}</div>
                  <div className="text-zinc-400">Answered</div>
                </div>
                <div className="rounded-xl bg-purple-500/10 border border-purple-500/25 p-3">
                  <div className="text-purple-300 font-mono text-lg">{live.review}</div>
                  <div className="text-zinc-400">Marked for Review</div>
                </div>
                <div className="rounded-xl bg-red-500/10 border border-red-500/25 p-3">
                  <div className="text-red-300 font-mono text-lg">{live.visited}</div>
                  <div className="text-zinc-400">Not Answered</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="text-zinc-200 font-mono text-lg">{live.unvisited}</div>
                  <div className="text-zinc-400">Not Visited</div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/15 text-xs font-medium text-zinc-200 hover:bg-white/[0.06] transition cursor-pointer"
                >
                  Resume Exam
                </button>
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition cursor-pointer"
                >
                  Submit Test
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <JamCalculator isOpen={isCalcOpen} onClose={() => setIsCalcOpen(false)} />
      <ConstantsFormulaDrawer
        isOpen={isConstantsOpen}
        onClose={() => setIsConstantsOpen(false)}
        initialSubjectId={activeQuestion?.subjectId}
      />
    </div>
  );
}
