"use client";

import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import useSWR from "swr";
import Image from "next/image";
import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import UserMenu from "../../components/UserMenu";
import InvitesMenu from "../../components/InvitesMenu";
import { questions as staticQuestions } from "../../data/questions";
import { advancedQuestions as staticAdvancedQuestions } from "../../data/advancedQuestions";
import { syllabus } from "../../data/syllabus";
import { SUBJECT_SLUGS } from "../../lib/pyqPages";
import TestManager from "../../components/test/TestManager";
import TestModal from "../../components/test/TestModal";
import PracticeManager from "../../components/test/PracticeManager";
import MathText from "../../components/MathText";
import { useTransitionContext } from "../../components/TransitionProvider";
import GoalSettingsModal from "../../components/GoalSettingsModal";
import DailyGoalWidget from "../../components/DailyGoalWidget";
import SoundToggleButton from "../../components/SoundToggleButton";
import { playAnswerSound } from "../../lib/soundEffects";
import InlineLofiPlayer from "../../components/InlineLofiPlayer";
import { PRACTICE_HOME } from "@/components/MobileBar";
import { usePro, ProLockBadge } from "../../components/ProProvider";
import AdminEditQuestionModal, { AdminQuestionMenu } from "../../components/AdminEditQuestionModal";
import JamCalculator from "../../components/JamCalculator";
import ConstantsFormulaDrawer from "../../components/ConstantsFormulaDrawer";
import { applyOverridesToList, getQuestionKey } from "../../lib/questionOverrides";
import { motion, AnimatePresence } from "framer-motion";
import * as htmlToImage from "html-to-image";

const LEAGUE_COLORS = {
  Bronze: "#cd7f32",
  Silver: "#c0c0c0",
  Gold: "#ffd700",
  Platinum: "#e5e4e2",
  Diamond: "#b9f2ff",
};

const icons = {
  math: "∫",
  mechanics: "⚛",
  waves: "〰",
  em: "⚡",
  thermo: "🔥",
  modern: "☄",
  solid: "⌁",
};

function resolveSubjectParam(param) {
  if (!param) return null;
  const slugMatch = SUBJECT_SLUGS.find((s) => s.slug === param);
  const targetId = slugMatch ? slugMatch.subjectId : param;
  return syllabus.find((s) => s.id === targetId) || null;
}

function getSubjectSlug(subjectId) {
  return SUBJECT_SLUGS.find((s) => s.subjectId === subjectId)?.slug || subjectId;
}

function syncBrowserUrl(targetPath) {
  if (typeof window === "undefined") return;
  if (window.location.pathname + window.location.search !== targetPath) {
    window.history.pushState(null, "", targetPath);
  }
}

function IITJamPhysicsHubInner({
  initialYear = null,
  initialSubject = null,
  initialAdvanced = false,
  initialTab = null,
}) {
  const { data: session, status, update } = useSession();
  const { isPro, isProLoading, openUpgradeModal, requirePro } = usePro();
  const { navigateWithTransition } = useTransitionContext();
  const searchParams = useSearchParams();
  const promptedYearRef = useRef(null);
  const isAdmin = Boolean(session?.user?.isAdmin);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [isOptionsMenuOpen, setIsOptionsMenuOpen] = useState(false);
  const [vaultDueCount, setVaultDueCount] = useState(0);
  const optionsMenuRef = useRef(null);

  useEffect(() => {
    if (!session?.user) return;
    fetch("/api/vault")
      .then((res) => res.json())
      .then((data) => {
        if (data.vaultItems) {
          const now = new Date();
          const count = data.vaultItems.filter((item) => new Date(item.nextReviewDate) <= now).length;
          setVaultDueCount(count);
        }
      })
      .catch(() => {});
  }, [session?.user]);

  useEffect(() => {
    if (!isOptionsMenuOpen) return;
    const handleOutside = (e) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(e.target)) {
        setIsOptionsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOptionsMenuOpen]);

  const handleProFilterMouseDown = (e, label) => {
    if (!isPro) {
      e.preventDefault();
      openUpgradeModal(label);
    }
  };
  const [mounted, setMounted] = useState(false);
  const [goalData, setGoalData] = useState({ target: 10, completed: 0, percentage: 0, streak: 0, bestStreak: 0, goalCompletedToday: false });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [myFollows, setMyFollows] = useState(new Set());
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [questionsList, setQuestionsList] = useState(staticQuestions);
  const [advancedQuestionsList, setAdvancedQuestionsList] = useState(staticAdvancedQuestions);
  const FREE_ADVANCED_LIMIT = 3;
  const [isSharing, setIsSharing] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const captureRef = useRef(null);

  const handleShareQuestion = async () => {
    if (!captureRef.current) return;
    try {
      setIsSharing(true);
      // Brief delay to let the UI update and fonts load in the hidden div
      await new Promise(r => setTimeout(r, 120));

      const dataBlob = await htmlToImage.toBlob(captureRef.current, {
        quality: 1,
        backgroundColor: '#09090b', // zinc-950
        pixelRatio: 2, // High res for retina
      });

      if (!dataBlob) {
        throw new Error("Failed to generate image");
      }

      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

      // On mobile devices, use native Web Share API with the file only (no duplicate text)
      if (isMobile && navigator.canShare) {
        const file = new File([dataBlob], `jamphy-${activeQuestion.year}-q${activeQuestion.id}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file]
            });
            return;
          } catch (err) {
            if (err.name === 'AbortError') return; // User cancelled, do nothing
            console.error("Web Share failed, falling back to clipboard", err);
          }
        }
      }

      // Desktop / Clipboard: Write exclusively 'image/png' to the clipboard
      // Omitting text/plain and text/html prevents apps (WhatsApp Web, Telegram, Slack, Notes)
      // from pasting two copies of the image.
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': dataBlob
          })
        ]);
        setCopiedImage(true);
        setTimeout(() => setCopiedImage(false), 2500);
        return;
      }

      // Fallback for browsers that do not support clipboard.write with images
      const a = document.createElement('a');
      a.href = URL.createObjectURL(dataBlob);
      a.download = `jamphy-${activeQuestion.year}-q${activeQuestion.id}.png`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (error) {
      console.error("Failed to share question", error);
      alert("Failed to copy image. Please try again.");
    } finally {
      setIsSharing(false);
    }
  };

  useEffect(() => {
    fetch("/api/questions")
      .then(res => res.json())
      .then(data => {
        const overrides = data.overrides || {};
        setQuestionsList(prev => {
          const base = applyOverridesToList(prev, overrides);
          if (data.questions && data.questions.length > 0) {
            const existingKeys = new Set(base.map(q => `${q.year}-${q.id}`));
            const uniqueDbQuestions = applyOverridesToList(
              data.questions.filter(q => !existingKeys.has(`${q.year}-${q.id}`)),
              overrides
            );
            return [...base, ...uniqueDbQuestions];
          }
          return base;
        });
        setAdvancedQuestionsList(prev => applyOverridesToList(prev, overrides));
      })
      .catch(console.error);
  }, []);

  const handleQuestionEdited = (updatedQuestion) => {
    const updatedKey = getQuestionKey(updatedQuestion);
    setQuestionsList(prev =>
      prev.map(q => (getQuestionKey(q) === updatedKey ? updatedQuestion : q))
    );
    setAdvancedQuestionsList(prev =>
      prev.map(q => (getQuestionKey(q) === updatedKey ? updatedQuestion : q))
    );
    setActiveQuestion(prev =>
      prev && getQuestionKey(prev) === updatedKey ? updatedQuestion : prev
    );
    const dest = updatedQuestion.subSubtopic
      ? `${updatedQuestion.subject} → ${updatedQuestion.subSubtopic}`
      : updatedQuestion.subject;
    setToastMessage(`Moved question to ${dest}`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleSaveGoal = (newTarget, updatedSummary) => {
    setIsGoalModalOpen(false);
    if (updatedSummary && typeof updatedSummary.target === "number") {
      setGoalData(updatedSummary);
      return;
    }
    setGoalData(prev => ({
      ...prev,
      target: newTarget,
      percentage: prev.completed > 0 ? Math.min((prev.completed / newTarget) * 100, 100) : 0,
      goalCompletedToday: prev.completed >= newTarget,
    }));
  };

  const fetchGoalData = () => {
    if (status === "authenticated") {
      fetch("/api/goals/today")
        .then(res => res.json())
        .then(data => {
          if (!data.error) {
            setGoalData(data);
          }
        })
        .catch(console.error);
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      fetchGoalData();
      fetch("/api/friends/list")
        .then(res => res.json())
        .then(data => {
          if (data.friends) {
            setMyFollows(new Set(data.friends.map(f => f.id)));
          }
        })
        .catch(console.error);
    }
  }, [status]);

  useEffect(() => {
    if (searchQuery.length >= 1) {
      setIsSearching(true);
      const timer = setTimeout(async () => {
        try {
          const res = await fetch(`/api/users/search?q=${searchQuery}`);
          const data = await res.json();
          setSearchResults(data.users || []);
          setShowSearchDropdown(true);
        } catch (e) {
          console.error(e);
        } finally {
          setIsSearching(false);
        }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  }, [searchQuery]);

  const toggleFollow = async (targetUserId) => {
    const isFollowing = myFollows.has(targetUserId);
    try {
      const res = await fetch("/api/friends/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId, action: isFollowing ? "unfollow" : "follow" })
      });
      if (res.ok) {
        setMyFollows(prev => {
          const next = new Set(prev);
          if (isFollowing) next.delete(targetUserId);
          else next.add(targetUserId);
          return next;
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const [testActive, setTestActive] = useState(false);
  const [practiceActive, setPracticeActive] = useState(false);
  const [mockPaperYear, setMockPaperYear] = useState(null);
  const [liveRoomActive, setLiveRoomActive] = useState(false);
  const [attemptedIds, setAttemptedIds] = useState(() => new Set());
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [isConstantsOpen, setIsConstantsOpen] = useState(false);

  const paramSubject = initialSubject || searchParams.get("subject");
  const paramYear = initialYear != null ? String(initialYear) : searchParams.get("year");
  const paramAdvanced = initialAdvanced ? "1" : searchParams.get("advanced");
  const paramTab = initialTab || searchParams.get("tab");

  const resolvedParamSubject = useMemo(
    () => resolveSubjectParam(paramSubject),
    [paramSubject]
  );

  const resolvedParamYear = useMemo(() => {
    const yearNum = Number(paramYear);
    if (!Number.isInteger(yearNum)) return null;
    return questionsList.some((q) => q.year === yearNum) ? yearNum : null;
  }, [paramYear, questionsList]);

  const resolvedParamAdvanced = paramAdvanced === "1" || paramAdvanced === "true";
  const resolvedParamYearTab = paramTab === "year";

  const [browseMode, setBrowseMode] = useState(() =>
    (resolvedParamYear || resolvedParamYearTab) && isPro ? "year" : "subject"
  );
  const [selectedBrowseYear, setSelectedBrowseYear] = useState(() =>
    !resolvedParamSubject && resolvedParamYear && isPro ? resolvedParamYear : null
  );
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("All");

  const [selectedSubject, setSelectedSubject] = useState(() =>
    resolvedParamSubject || null
  );

  const [selectedAdvanced, setSelectedAdvanced] = useState(() =>
    !resolvedParamSubject && !resolvedParamYear && resolvedParamAdvanced
  );

  const [selectedExam, setSelectedExam] =
    useState("All");

  const [selectedYear, setSelectedYear] =
    useState("All");

  const [selectedSubtopic, setSelectedSubtopic] =
    useState("All");

  const [selectedSubSubtopic, setSelectedSubSubtopic] =
    useState("All");

  const [selectedType, setSelectedType] =
    useState("All");

  const [selectedDifficulty, setSelectedDifficulty] =
    useState("All");




  const [activeQuestion, setActiveQuestion] =
    useState(null);

  const [selectedAnswer, setSelectedAnswer] =
    useState(null);

  const [isCorrect, setIsCorrect] =
    useState(null);

  const [natAnswer, setNatAnswer] =
    useState("");

  const [showSolution, setShowSolution] =
    useState(false);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportDescription, setReportDescription] = useState("");
  const [isReporting, setIsReporting] = useState(false);
  const [vaultItems, setVaultItems] = useState(new Set());
  const [toastMessage, setToastMessage] = useState("");

  const [showDiscussion, setShowDiscussion] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [isUpdatingComment, setIsUpdatingComment] = useState(false);

  const fetcher = (url) => fetch(url).then(r => r.json());
  const { data: commentsData, mutate: mutateComments } = useSWR(
    activeQuestion ? `/api/comments?questionId=${activeQuestion.year}-${activeQuestion.id}` : null,
    fetcher
  );

  const handlePostComment = async () => {
    if (!newComment.trim()) return;
    setIsSubmittingComment(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: `${activeQuestion.year}-${activeQuestion.id}`,
          text: newComment
        })
      });
      if (res.ok) {
        setNewComment("");
        mutateComments();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editingCommentText.trim()) return;
    setIsUpdatingComment(true);
    try {
      const res = await fetch("/api/comments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commentId,
          text: editingCommentText
        })
      });
      if (res.ok) {
        setEditingCommentId(null);
        setEditingCommentText("");
        mutateComments();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to update comment");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      const res = await fetch(`/api/comments?id=${commentId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        mutateComments();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to delete comment");
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/bookmarks")
        .then(res => res.json())
        .then(data => {
          if (data.bookmarks) {
            setVaultItems(new Set(data.bookmarks.map(v => v.questionId)));
          }
        })
        .catch(console.error);

      fetch("/api/attempts")
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data.attemptedIds)) {
            setAttemptedIds(new Set(data.attemptedIds));
          }
        })
        .catch(console.error);
    }
  }, [status]);

  const toggleVaultForQuestion = async (targetQuestion) => {
    if (!targetQuestion) return;
    if (status !== "authenticated") return alert("Please sign in to save questions.");
    const qid = `${targetQuestion.year}-${targetQuestion.id}`;
    const legacyQid = String(targetQuestion.id);
    const currentlySaved = vaultItems.has(qid) || vaultItems.has(legacyQid);

    if (currentlySaved) {
      try {
        await fetch(`/api/bookmarks?questionId=${qid}`, { method: "DELETE" });
        await fetch(`/api/bookmarks?questionId=${legacyQid}`, { method: "DELETE" }).catch(() => { });
        setVaultItems(prev => {
          const next = new Set(prev);
          next.delete(qid);
          next.delete(legacyQid);
          return next;
        });
        setToastMessage("Removed from Saved Questions");
      } catch (e) {
        console.error(e);
      }
    } else {
      try {
        await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId: qid })
        });
        setVaultItems(prev => new Set(prev).add(qid));
        setToastMessage("Added to Saved Questions");
      } catch (e) {
        console.error(e);
      }
    }
    setTimeout(() => setToastMessage(""), 3000);
  };

  const toggleVault = async () => toggleVaultForQuestion(activeQuestion);

  const questionLoadTime = useRef(0);

  const handleReportQuestion = async () => {
    if (!reportDescription.trim()) return;
    setIsReporting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: `${activeQuestion.year}-${activeQuestion.id}`,
          description: reportDescription,
        }),
      });
      if (res.ok) {
        setIsReportModalOpen(false);
        setReportDescription("");
        alert("Report submitted successfully. Thank you!");
      } else {
        alert("Failed to submit report. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsReporting(false);
    }
  };

  const availableYears = useMemo(() => {
    return [...new Set(questionsList.map((q) => q.year))].sort((a, b) => b - a);
  }, [questionsList]);

  const deepLinkStateKey = `${paramSubject || ""}|${paramYear || ""}|${paramAdvanced || ""}|${paramTab || ""}|${isPro ? "1" : "0"}`;
  const [appliedDeepLinkKey, setAppliedDeepLinkKey] = useState(() =>
    isProLoading ? "" : deepLinkStateKey
  );

  if (!isProLoading && deepLinkStateKey !== appliedDeepLinkKey) {
    setAppliedDeepLinkKey(deepLinkStateKey);
    if (resolvedParamSubject) {
      setBrowseMode("subject");
      setSelectedSubject(resolvedParamSubject);
      setSelectedBrowseYear(null);
      setSelectedAdvanced(false);
      setActiveQuestion(null);
      setSelectedExam("All");
      setSelectedYear("All");
      setSelectedSubtopic("All");
      setSelectedSubSubtopic("All");
      setSelectedSubjectFilter("All");
      setSelectedType("All");
      setSelectedDifficulty("All");
    } else if (resolvedParamYear && isPro) {
      setBrowseMode("year");
      setSelectedBrowseYear(resolvedParamYear);
      setSelectedSubject(null);
      setSelectedAdvanced(false);
      setActiveQuestion(null);
      setSelectedExam("All");
      setSelectedYear("All");
      setSelectedSubjectFilter("All");
      setSelectedSubtopic("All");
      setSelectedSubSubtopic("All");
      setSelectedType("All");
      setSelectedDifficulty("All");
    } else if (resolvedParamAdvanced) {
      setBrowseMode("subject");
      setSelectedAdvanced(true);
      setSelectedSubject(null);
      setSelectedBrowseYear(null);
      setActiveQuestion(null);
      setSelectedExam("All");
      setSelectedYear("All");
      setSelectedSubjectFilter("All");
      setSelectedSubtopic("All");
      setSelectedSubSubtopic("All");
      setSelectedType("All");
      setSelectedDifficulty("All");
    } else if (resolvedParamYearTab && isPro) {
      setBrowseMode("year");
      setSelectedSubject(null);
      setSelectedBrowseYear(null);
      setSelectedAdvanced(false);
      setActiveQuestion(null);
    }
  }

  useEffect(() => {
    const requestedYearTarget = resolvedParamYear || (resolvedParamYearTab ? "tab" : null);
    if (
      status === "authenticated" &&
      session?.user?.username &&
      !isProLoading &&
      !isPro &&
      requestedYearTarget &&
      !resolvedParamSubject &&
      promptedYearRef.current !== requestedYearTarget
    ) {
      promptedYearRef.current = requestedYearTarget;
      openUpgradeModal("Year-wise PYQ Section", () => {
        setBrowseMode("year");
        setSelectedBrowseYear(resolvedParamYear || null);
        setSelectedSubject(null);
        setSelectedAdvanced(false);
        setActiveQuestion(null);
        setSelectedExam("All");
        setSelectedYear("All");
        setSelectedSubjectFilter("All");
        setSelectedSubtopic("All");
        setSelectedSubSubtopic("All");
        setSelectedType("All");
        setSelectedDifficulty("All");
      });
    }
  }, [
    status,
    session?.user?.username,
    isProLoading,
    isPro,
    resolvedParamYear,
    resolvedParamYearTab,
    resolvedParamSubject,
    openUpgradeModal,
  ]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const yearMatch = path.match(/^\/questions\/year\/(\d{4})\/?$/);
      if (yearMatch) {
        const yearNum = Number(yearMatch[1]);
        if (isPro && questionsList.some((q) => q.year === yearNum)) {
          setBrowseMode("year");
          setSelectedBrowseYear(yearNum);
          setSelectedSubject(null);
          setSelectedAdvanced(false);
          setActiveQuestion(null);
        }
        return;
      }

      if (/^\/questions\/year\/?$/.test(path)) {
        if (isPro) setBrowseMode("year");
        setSelectedBrowseYear(null);
        setSelectedSubject(null);
        setSelectedAdvanced(false);
        setActiveQuestion(null);
        return;
      }

      const subjectMatch = path.match(/^\/questions\/subject\/([^/]+)\/?$/);
      if (subjectMatch) {
        const matched = resolveSubjectParam(decodeURIComponent(subjectMatch[1]));
        if (matched) {
          setBrowseMode("subject");
          setSelectedSubject(matched);
          setSelectedBrowseYear(null);
          setSelectedAdvanced(false);
          setActiveQuestion(null);
        }
        return;
      }

      if (/^\/questions\/advanced\/?$/.test(path)) {
        setBrowseMode("subject");
        setSelectedAdvanced(true);
        setSelectedSubject(null);
        setSelectedBrowseYear(null);
        setActiveQuestion(null);
        return;
      }

      if (/^\/questions\/?$/.test(path)) {
        setBrowseMode("subject");
        setSelectedSubject(null);
        setSelectedBrowseYear(null);
        setSelectedAdvanced(false);
        setActiveQuestion(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isPro, questionsList]);

  const availableExams = useMemo(() => {
    return [...new Set(advancedQuestionsList.map((q) => q.examTag).filter(Boolean))];
  }, [advancedQuestionsList]);

  const isAdvancedTab = selectedAdvanced;

  // Dynamic, non-empty Subtopic & Sub-subtopic options for Subject-wise mode (pure IIT JAM)
  const subjectModeOptions = useMemo(() => {
    if (!selectedSubject) {
      return { subtopics: [], subSubtopics: [] };
    }
    const baseQs = questionsList.filter((q) => {
      const subjectMatch =
        selectedSubject.subtopics.includes(q.subject) ||
        q.subjectId === selectedSubject.id ||
        q.tags?.includes(selectedSubject.name);
      const yearMatch =
        selectedYear === "All" ? true : q.year === Number(selectedYear);
      return subjectMatch && yearMatch;
    });

    const presentSubtopics = new Set(baseQs.map((q) => q.subject).filter(Boolean));
    const subtopics = selectedSubject.subtopics.filter((t) => presentSubtopics.has(t));

    const subSubBaseQs =
      selectedSubtopic === "All"
        ? baseQs
        : baseQs.filter(
          (q) => q.subject === selectedSubtopic || q.tags?.includes(selectedSubtopic)
        );
    const presentSubSubs = new Set(
      subSubBaseQs.map((q) => q.subSubtopic).filter(Boolean)
    );
    const candidateSubSubs =
      selectedSubtopic === "All"
        ? selectedSubject.subSubtopics
          ? Object.values(selectedSubject.subSubtopics).flat()
          : []
        : selectedSubject.subSubtopics?.[selectedSubtopic] || [];
    const subSubtopics = [...new Set(candidateSubSubs)].filter((ss) =>
      presentSubSubs.has(ss)
    );

    return { subtopics, subSubtopics };
  }, [questionsList, selectedSubject, selectedYear, selectedSubtopic]);

  // Dynamic, non-empty Subject, Subtopic & Sub-subtopic options for Year-wise & Advanced modes
  const yearModeOptions = useMemo(() => {
    if (!selectedBrowseYear && !selectedAdvanced) {
      return { subjects: [], subtopicGroups: [], subSubtopicGroups: [] };
    }
    const scopedQs = selectedAdvanced
      ? advancedQuestionsList.filter((q) =>
        selectedExam === "All" ? true : q.examTag === selectedExam
      )
      : questionsList.filter((q) => q.year === selectedBrowseYear);

    const subjects = syllabus.filter((s) =>
      scopedQs.some((q) => s.subtopics.includes(q.subject) || q.subjectId === s.id)
    );

    const scopedSubjects =
      selectedSubjectFilter === "All"
        ? subjects
        : subjects.filter((s) => s.id === selectedSubjectFilter);

    const presentSubtopics = new Set(scopedQs.map((q) => q.subject).filter(Boolean));
    const subtopicGroups = scopedSubjects
      .map((s) => ({
        subjectId: s.id,
        subjectName: s.name,
        subtopics: s.subtopics.filter((t) => presentSubtopics.has(t)),
      }))
      .filter((g) => g.subtopics.length > 0);

    const subSubBaseQs = scopedQs.filter((q) => {
      const subjOk =
        selectedSubjectFilter === "All"
          ? true
          : syllabus
            .find((s) => s.id === selectedSubjectFilter)
            ?.subtopics.includes(q.subject) || q.subjectId === selectedSubjectFilter;
      const subOk =
        selectedSubtopic === "All"
          ? true
          : q.subject === selectedSubtopic || q.tags?.includes(selectedSubtopic);
      return subjOk && subOk;
    });
    const presentSubSubs = new Set(
      subSubBaseQs.map((q) => q.subSubtopic).filter(Boolean)
    );

    const subSubtopicGroups = [];
    for (const group of subtopicGroups) {
      const subj = syllabus.find((s) => s.id === group.subjectId);
      if (!subj?.subSubtopics) continue;
      const relevantSubtopics =
        selectedSubtopic === "All"
          ? group.subtopics
          : group.subtopics.filter((t) => t === selectedSubtopic);
      for (const topic of relevantSubtopics) {
        const items = (subj.subSubtopics[topic] || []).filter((ss) =>
          presentSubSubs.has(ss)
        );
        if (items.length > 0) {
          subSubtopicGroups.push({ subtopic: topic, items });
        }
      }
    }

    return { subjects, subtopicGroups, subSubtopicGroups };
  }, [questionsList, advancedQuestionsList, selectedBrowseYear, selectedAdvanced, selectedExam, selectedSubjectFilter, selectedSubtopic]);

  // The Practice button in the phone bar brings you back to the list of subjects.
  useEffect(() => {
    const goHome = () => {
      setActiveQuestion(null);
      setSelectedSubject(null);
      setSelectedBrowseYear(null);
      setSelectedAdvanced(false);
      setSelectedExam("All");
      setBrowseMode("subject");
      syncBrowserUrl("/questions");
    };
    window.addEventListener(PRACTICE_HOME, goHome);
    return () => window.removeEventListener(PRACTICE_HOME, goHome);
  }, []);

  const filteredQuestions = useMemo(() => {
    const sourceList = isAdvancedTab ? advancedQuestionsList : questionsList;

    return sourceList.filter((q) => {

      const subjectMatch = selectedSubject
        ? (selectedSubject.subtopics.includes(q.subject) || q.subjectId === selectedSubject.id || q.tags?.includes(selectedSubject.name))
        : true;

      const browseYearMatch = selectedBrowseYear
        ? q.year === selectedBrowseYear
        : true;

      const yearFilterMatch = isAdvancedTab
        ? (selectedExam === "All" ? true : q.examTag === selectedExam)
        : (selectedYear === "All"
          ? true
          : q.year === Number(selectedYear));

      const subtopicMatch =
        selectedSubtopic === "All"
          ? true
          : selectedSubtopic === "Digital Electronics"
            ? (q.subject === "Digital Electronics" || q.subject === "Logic Gates" || q.tags?.includes("Digital Electronics") || q.tags?.includes("Logic Gates"))
            : selectedSubtopic === "Logic Gates"
              ? (q.subject === "Logic Gates" || q.tags?.includes("Logic Gates"))
              : (q.subject === selectedSubtopic || q.tags?.includes(selectedSubtopic));

      const subSubtopicMatch =
        selectedSubSubtopic === "All"
          ? true
          : (q.subSubtopic === selectedSubSubtopic || q.tags?.includes(selectedSubSubtopic));

      const subjectFilterMatch =
        selectedSubjectFilter === "All"
          ? true
          : (syllabus.find(s => s.id === selectedSubjectFilter)?.subtopics.includes(q.subject) || q.subjectId === selectedSubjectFilter);

      const typeMatch =
        selectedType === "All"
          ? true
          : q.type === selectedType;

      const difficultyMatch =
        selectedDifficulty === "All"
          ? true
          : q.difficulty === selectedDifficulty;

      return (
        subjectMatch &&
        browseYearMatch &&
        yearFilterMatch &&
        subtopicMatch &&
        subSubtopicMatch &&
        subjectFilterMatch &&
        typeMatch &&
        difficultyMatch
      );

    });

  }, [
    selectedSubject,
    isAdvancedTab,
    selectedBrowseYear,
    selectedYear,
    selectedExam,
    selectedSubtopic,
    selectedSubSubtopic,
    selectedSubjectFilter,
    selectedType,
    selectedDifficulty,
    questionsList,
    advancedQuestionsList,
  ]);

  // A whole subject is close to a hundred questions, which is too much to draw at once on a phone.
  const [areFiltersOpen, setAreFiltersOpen] = useState(false);
  const isPhone = useSyncExternalStore(watchPhone, isPhoneNow, () => false);
  const [shown, setShown] = useState({ list: null, count: 20 });
  const shownCount = shown.list === filteredQuestions ? shown.count : 20;
  const shownQuestions = isPhone ? filteredQuestions.slice(0, shownCount) : filteredQuestions;
  const activeFilterCount = [selectedYear, selectedExam, selectedSubtopic, selectedSubSubtopic, selectedSubjectFilter, selectedType, selectedDifficulty].filter((value) => value !== "All").length;

  const currentQuestionIndex =
    activeQuestion
      ? filteredQuestions.findIndex(
        (q) =>
          q.id === activeQuestion.id &&
          q.year === activeQuestion.year
      )
      : -1;

  useEffect(() => {
    questionLoadTime.current = Date.now();
  }, [currentQuestionIndex]);

  const hasPreviousQuestion =
    currentQuestionIndex > 0;

  const hasNextQuestion =
    currentQuestionIndex <
    filteredQuestions.length - 1;

  const resetQuestionState = () => {

    setSelectedAnswer(null);

    setIsCorrect(null);

    setNatAnswer("");

    setShowSolution(false);

    questionLoadTime.current = Date.now();
  };

  const goToQuestion = (index) => {

    if (
      index < 0 ||
      index >= filteredQuestions.length
    ) {

      return;

    }

    if (isAdvancedTab && !isPro && index >= FREE_ADVANCED_LIMIT) {
      openUpgradeModal("Advanced Questions (TIFR & JEST)");
      return;
    }

    setActiveQuestion(
      filteredQuestions[index]
    );

    resetQuestionState();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

  };

  const isNAT =
    activeQuestion?.type === "NAT";

  const isMSQ =
    activeQuestion?.type === "MSQ";

  const getCorrectOptions = (question) => {

    if (question.type === "NAT") {

      return [String(question.correctAnswer)];

    }

    // MSQ
    if (Array.isArray(question.correctAnswers)) {

      return question.correctAnswers;

    }

    // MCQ
    if (
      typeof question.correctAnswer === "number"
    ) {

      return [question.correctAnswer];

    }

    return [];

  };

  const arraysMatch = (first, second) => {

    if (first.length !== second.length) {

      return false;

    }

    const firstSet = new Set(first);

    return second.every((value) =>
      firstSet.has(value)
    );

  };

  const handleSingleAnswer = (index) => {
    if (isCorrect !== null) return;
    setSelectedAnswer(index);
  };

  const submitSingleAnswer = () => {
    if (selectedAnswer === null) return;
    const [correctOptionIndex] = getCorrectOptions(activeQuestion);
    const correct = selectedAnswer === correctOptionIndex;
    setIsCorrect(correct);
    playAnswerSound(correct);

    const timeTaken = Math.floor((Date.now() - questionLoadTime.current) / 1000);

    if (session?.user) {
      const questionId = `${activeQuestion.year}-${activeQuestion.id}`;
      fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, isCorrect: correct })
      }).catch(err => console.error(err));

      fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, isCorrect: correct, timeTaken, subject: activeQuestion.subject, selectedAnswer: String(selectedAnswer + 1) })
      })
        .then(() => fetchGoalData())
        .catch(err => console.error(err));
    }
  };

  const handleMultipleAnswer = (index) => {

    if (isCorrect !== null) {

      return;

    }

    setSelectedAnswer((current) => {

      const currentAnswers = Array.isArray(current)
        ? current
        : [];

      if (currentAnswers.includes(index)) {

        return currentAnswers.filter(
          (answer) => answer !== index
        );

      }

      return [...currentAnswers, index];

    });

  };

  const submitMultipleAnswer = () => {

    const answers = Array.isArray(selectedAnswer)
      ? selectedAnswer
      : [];

    if (answers.length === 0) {

      return;

    }

    const correct = arraysMatch(
      answers,
      getCorrectOptions(activeQuestion)
    );
    setIsCorrect(correct);
    playAnswerSound(correct);

    const timeTaken = Math.floor((Date.now() - questionLoadTime.current) / 1000);

    if (session?.user) {
      const questionId = `${activeQuestion.year}-${activeQuestion.id}`;
      fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, isCorrect: correct })
      }).catch(err => console.error(err));

      fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, isCorrect: correct, timeTaken, subject: activeQuestion.subject, selectedAnswer: answers.map(a => a + 1).sort().join(',') })
      })
        .then(() => fetchGoalData())
        .catch(err => console.error(err));
    }
  };

  const submitNATAnswer = () => {

    const enteredAnswer = Number(
      String(natAnswer).trim()
    );

    if (isNaN(enteredAnswer)) {
      return;
    }

    let correct = false;

    if (
      activeQuestion.correctAnswerMin !== undefined &&
      activeQuestion.correctAnswerMax !== undefined
    ) {

      correct = enteredAnswer >= activeQuestion.correctAnswerMin &&
        enteredAnswer <= activeQuestion.correctAnswerMax;

    } else {
      const correctAnswer = Number(
        activeQuestion.correctAnswer
      );
      correct = enteredAnswer === correctAnswer;
    }

    setIsCorrect(correct);
    playAnswerSound(correct);

    const timeTaken = Math.floor((Date.now() - questionLoadTime.current) / 1000);

    if (session?.user) {
      const questionId = `${activeQuestion.year}-${activeQuestion.id}`;
      fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, isCorrect: correct })
      }).catch(err => console.error(err));

      fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, isCorrect: correct, timeTaken, subject: activeQuestion.subject, selectedAnswer: String(enteredAnswer) })
      })
        .then(() => fetchGoalData())
        .catch(err => console.error(err));
    }
  };

  if (status === "loading" || !mounted) {
    return (
      <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
        <div
          className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
          style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.66)), url('/bgpicdarker.png')" }}
        />
        <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white overflow-x-hidden relative z-0">
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none transform-gpu"
        style={{
          backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('/bgpicdarker.png')",
          willChange: "transform",
        }}
      />

      <nav className="border-b border-white/10 bg-zinc-950/85 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/");
              }}
              className="shrink-0"
            >
              <Image
                src="/jamphy2sized.png"
                alt="Logo"
                width={120}
                height={32}
                className="h-auto w-20 sm:w-28 md:w-32 object-contain shrink-0"
                priority
              />
            </Link>
          </div>
          <div className="flex gap-2 sm:gap-3.5 md:gap-4 items-center min-w-0">
            {session?.user && (
              <DailyGoalWidget
                goalData={goalData}
                onEditGoal={() => setIsGoalModalOpen(true)}
              />
            )}

            {session?.user && (
              <div className="hidden md:block relative w-44 lg:w-48 z-[60]">
                <input
                  type="text"
                  placeholder="Search friends..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => { if (searchQuery.length >= 1) setShowSearchDropdown(true); }}
                  onBlur={() => setTimeout(() => setShowSearchDropdown(false), 200)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-500/50 transition-colors"
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 border border-white/20 border-t-white rounded-full animate-spin"></div>
                )}

                {showSearchDropdown && searchResults.length > 0 && (
                  <div className="absolute top-full mt-2 w-64 bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-64 overflow-y-auto text-left right-0">
                    {searchResults.map(user => (
                      <div key={user.id} className="flex items-center justify-between p-3 border-b border-zinc-800/50 hover:bg-zinc-900 transition">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-zinc-800 relative flex-shrink-0">
                            {user.image ? (
                              <Image src={user.image} alt={user.name} fill className="object-cover" sizes="32px" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs font-bold bg-gradient-to-br from-indigo-500 to-purple-500">
                                {user.name?.[0]?.toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link href={`/profile/${user.id}`} className="block font-bold text-xs text-white hover:text-cyan-400 transition truncate w-24">{user.name}</Link>
                            <div className="text-[10px] text-zinc-500" style={{ color: LEAGUE_COLORS[user.currentLeague] }}>{user.currentLeague}</div>
                          </div>
                        </div>
                        {!user.isSelf && (
                          <button
                            onClick={() => toggleFollow(user.id)}
                            className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition ${myFollows.has(user.id)
                                ? "border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
                                : "border-cyan-500/50 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20"
                              }`}
                          >
                            {myFollows.has(user.id) ? "Following" : "Follow"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {showSearchDropdown && searchQuery.length >= 1 && searchResults.length === 0 && !isSearching && (
                  <div className="absolute top-full mt-2 w-64 bg-zinc-950 border border-zinc-800 rounded-2xl p-3 text-center text-xs text-zinc-500 shadow-2xl right-0">
                    No users found
                  </div>
                )}
              </div>
            )}

            {session?.user && <InvitesMenu />}
            <Link
              href="/analytics"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-colors text-xs font-medium shrink-0"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
              <span>JAM Analytics</span>
              {!isPro && <ProLockBadge />}
            </Link>
            <InlineLofiPlayer />
            <UserMenu session={session} />

            {/* Three-line Options Dropdown Menu — tap/click friendly on mobile & desktop */}
            {session?.user && (
              <div className="relative shrink-0" ref={optionsMenuRef}>
                <button
                  type="button"
                  aria-label="Open menu"
                  aria-expanded={isOptionsMenuOpen}
                  onClick={() => setIsOptionsMenuOpen((prev) => !prev)}
                  className="w-9 h-9 sm:w-[38px] sm:h-[38px] rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                >
                  <div className={`flex flex-col justify-between w-4 h-3.5 transition-transform duration-200 py-[2px] px-[0.5px] ${isOptionsMenuOpen ? "rotate-90" : ""}`}>
                    <span className="w-full h-[1.5px] bg-zinc-300 rounded-full transition-colors"></span>
                    <span className="w-full h-[1.5px] bg-zinc-300 rounded-full transition-colors"></span>
                    <span className="w-full h-[1.5px] bg-zinc-300 rounded-full transition-colors"></span>
                  </div>
                </button>

                {isOptionsMenuOpen && (
                  <div className="absolute right-0 top-full mt-2.5 w-60 z-50">
                    <div className="bg-zinc-950/95 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.7)] overflow-hidden">
                      <div className="py-1.5">
                        <div className="px-4 pt-2 pb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500">
                          Study Modes
                        </div>
                        <button
                          onClick={() => {
                            setIsOptionsMenuOpen(false);
                            setPracticeActive(true);
                          }}
                          className="flex items-center justify-between w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-200 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><polyline points="16 3 21 3 21 8"></polyline><line x1="4" y1="20" x2="21" y2="3"></line><polyline points="21 16 21 21 16 21"></polyline><line x1="15" y1="15" x2="21" y2="21"></line><line x1="4" y1="4" x2="9" y2="9"></line></svg>
                            <span>Practice Mode</span>
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500">Untimed</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsOptionsMenuOpen(false);
                            requirePro("Create Custom Tests", () => setTestActive(true));
                          }}
                          className="flex items-center justify-between w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-200 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                            <span>Create Test</span>
                          </span>
                          {!isPro && <ProLockBadge />}
                        </button>
                        <Link
                          href="/sprint"
                          onClick={() => setIsOptionsMenuOpen(false)}
                          className="flex items-center justify-between w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-200 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                            <span>Sprint Mode</span>
                          </span>
                        </Link>
                        <button
                          onClick={() => {
                            setIsOptionsMenuOpen(false);
                            requirePro("Live Study Rooms", () => setLiveRoomActive(true));
                          }}
                          className="flex items-center justify-between w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-200 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                            <span>Live Room</span>
                          </span>
                          {!isPro && <ProLockBadge />}
                        </button>

                        <div className="my-1.5 border-t border-zinc-800/70" />
                        <div className="px-4 pt-1 pb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500">
                          Library &amp; Progress
                        </div>
                        <Link
                          href="/tests"
                          onClick={() => setIsOptionsMenuOpen(false)}
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                          <span>My Tests</span>
                        </Link>
                        <Link
                          href="/vault"
                          onClick={() => setIsOptionsMenuOpen(false)}
                          className="flex items-center justify-between w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg>
                            <span>Mistakes Vault</span>
                          </span>
                          {vaultDueCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px] font-mono tabular-nums">
                              {vaultDueCount} due
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/saved"
                          onClick={() => setIsOptionsMenuOpen(false)}
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                          <span>Saved Questions</span>
                        </Link>
                        <Link
                          href="/formulas"
                          onClick={() => setIsOptionsMenuOpen(false)}
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                          <span>Formula Sheet</span>
                        </Link>
                        <Link
                          href="/analytics"
                          onClick={() => setIsOptionsMenuOpen(false)}
                          className="flex sm:hidden items-center justify-between w-full text-left px-4 py-2.5 text-sm font-light tracking-wide text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                            <span>JAM Analytics</span>
                          </span>
                          {!isPro && <ProLockBadge />}
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Auth Overlay */}
      {status !== "loading" && status === "unauthenticated" && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-md bg-zinc-950/90 border border-zinc-800 rounded-[32px] p-8 md:p-10 shadow-2xl flex flex-col items-center text-center">
            <div className="mb-8 drop-shadow-2xl">
              <Image
                src="/jamphy2sized.png"
                alt="Jamphy Logo"
                width={180}
                height={49}
                className="rounded-2xl object-contain"
              />
            </div>

            <h2 className="text-3xl font-black mb-3 text-white">Login Required</h2>
            <p className="text-zinc-400 mb-8 font-medium text-sm">
              Please log in to access the practice questions and save your progress.
            </p>
            <button
              onClick={() => signIn("google")}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 hover:border-zinc-500 transition-all text-white font-bold text-lg group"
            >
              Sign in with
              <Image
                src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg"
                alt="Google"
                width={24}
                height={24}
                className="h-6 w-auto object-contain mt-0.5 group-hover:scale-105 transition-transform"
              />
            </button>
          </div>
        </div>
      )}

      {status === "authenticated" && session?.user?.username && (
        <AnimatePresence mode="wait">
          {!selectedSubject && !selectedBrowseYear && !selectedAdvanced && (

            <motion.section
              key="categories"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6"
            >

              <div className="flex justify-center mb-6 mt-1 sm:mt-2">
                <div className="bg-white/[0.02] backdrop-blur-xl p-1 sm:p-1.5 rounded-full flex gap-1 w-full sm:w-auto border border-white/5 shadow-xl max-w-full">
                  <button
                    onClick={() => {
                      setBrowseMode('subject');
                      syncBrowserUrl("/questions");
                    }}
                    className={`flex-1 sm:flex-none px-4 sm:px-6 py-3 sm:py-2 rounded-full font-medium text-xs tracking-wide transition-all duration-300 whitespace-nowrap ${browseMode === 'subject' ? 'bg-white/10 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    Choose by Subject
                  </button>
                  <button
                    onClick={() =>
                      requirePro("Year-wise PYQ Section", () => {
                        setBrowseMode('year');
                        syncBrowserUrl("/questions/year");
                      })
                    }
                    className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-3 sm:py-2 rounded-full font-medium text-xs tracking-wide transition-all duration-300 whitespace-nowrap ${browseMode === 'year' && isPro ? 'bg-white/10 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    <span>Choose by Year</span>
                    {!isPro && <ProLockBadge />}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateWithTransition('/formulas')}
                    className="hidden sm:block px-4 sm:px-6 py-2 rounded-full font-medium text-xs tracking-wide transition-all duration-300 whitespace-nowrap text-zinc-500 hover:text-zinc-200 cursor-pointer"
                  >
                    Formula Sheet
                  </button>
                </div>
              </div>

              {browseMode === 'subject' || !isPro ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-5xl mx-auto">

                  {syllabus.map((subject) => (

                    <button
                      key={subject.id}
                      onClick={() => {
                        setSelectedSubject(subject);
                        setSelectedBrowseYear(null);
                        setSelectedAdvanced(false);
                        setSelectedExam("All");
                        setSelectedYear("All");
                        setSelectedSubtopic("All");
                        setSelectedSubSubtopic("All");
                        setSelectedSubjectFilter("All");
                        setSelectedType("All");
                        setSelectedDifficulty("All");
                        syncBrowserUrl(`/questions/subject/${getSubjectSlug(subject.id)}`);
                      }}
                      className="rounded-[20px] border border-white/10 bg-[#121218]/80 p-4 text-left hover:bg-[#1a1a24]/90 hover:border-white/20 sm:hover:-translate-y-1 active:scale-[0.99] transition-[transform,background-color,border-color] duration-200 flex items-center gap-3.5 sm:flex-col sm:items-start sm:gap-0 group"
                    >
                      <div className="w-10 h-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center text-lg sm:mb-2 group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300 text-white shadow-lg">
                        {icons[subject.id]}
                      </div>

                      <h3 className="flex-1 text-[15px] sm:text-base font-bold tracking-wide text-white/90 sm:mb-1 group-hover:text-white transition-colors">
                        {subject.name}
                      </h3>

                      <div className="text-zinc-400 text-xs font-medium flex items-center gap-1.5 group-hover:text-white transition-colors sm:mt-auto sm:pt-2">
                        <span className="sr-only sm:not-sr-only">Explore Questions</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                      </div>
                    </button>

                  ))}

                  {/* Dedicated Advanced Questions (TIFR & JEST) Section Card */}
                  <button
                    onClick={() => {
                      setSelectedAdvanced(true);
                      setSelectedSubject(null);
                      setSelectedBrowseYear(null);
                      setSelectedExam("All");
                      setSelectedYear("All");
                      setSelectedSubjectFilter("All");
                      setSelectedSubtopic("All");
                      setSelectedSubSubtopic("All");
                      setSelectedType("All");
                      setSelectedDifficulty("All");
                      syncBrowserUrl("/questions/advanced");
                    }}
                    className="rounded-[20px] border border-indigo-400/25 bg-[#16172d]/85 p-4 text-left hover:bg-[#1d1f3d]/95 hover:border-indigo-400/45 sm:hover:-translate-y-1 active:scale-[0.99] transition-[transform,background-color,border-color] duration-200 flex items-center gap-3.5 sm:flex-col sm:items-start sm:gap-0 group"
                  >
                    <div className="contents sm:flex sm:w-full sm:items-center sm:justify-between sm:mb-2">
                      <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-lg group-hover:scale-110 group-hover:bg-indigo-500/30 transition-all duration-300 text-indigo-200 shadow-lg">
                        ✦
                      </div>
                      <span className="order-2 sm:order-none px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[10px] font-semibold tracking-wider uppercase text-indigo-200">
                        TIFR & JEST
                      </span>
                    </div>

                    <h3 className="order-1 sm:order-none flex-1 text-[15px] sm:text-base font-bold tracking-wide text-white sm:mb-1 group-hover:text-indigo-100 transition-colors">
                      Advanced Questions
                    </h3>

                    <div className="order-3 sm:order-none text-indigo-200/75 text-xs font-medium flex items-center gap-1.5 group-hover:text-white transition-colors sm:mt-auto sm:pt-2">
                      <span className="sr-only sm:not-sr-only">Explore {advancedQuestionsList.length} Questions</span>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    </div>
                  </button>

                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 max-w-5xl mx-auto">

                  {availableYears.map((year) => (

                    <div
                      key={year}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedBrowseYear(year);
                        setSelectedSubject(null);
                        setSelectedAdvanced(false);
                        setSelectedSubjectFilter("All");
                        setSelectedSubtopic("All");
                        setSelectedSubSubtopic("All");
                        setSelectedType("All");
                        syncBrowserUrl(`/questions/year/${year}`);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedBrowseYear(year);
                          setSelectedSubject(null);
                          setSelectedAdvanced(false);
                          setSelectedSubjectFilter("All");
                          setSelectedSubtopic("All");
                          setSelectedSubSubtopic("All");
                          setSelectedType("All");
                          syncBrowserUrl(`/questions/year/${year}`);
                        }
                      }}
                      className="rounded-[20px] border border-white/10 bg-[#121218]/80 p-4 text-left hover:bg-[#1a1a24]/90 hover:border-white/20 hover:-translate-y-1 transition-[transform,background-color,border-color] duration-200 flex flex-col items-start group cursor-pointer"
                    >
                      <div className="w-full flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-base group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300 text-white shadow-lg">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                            <path d="M12 17v5" />
                            <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                          </svg>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            requirePro(`IIT JAM ${year} 3-Hr Mock`, () => {
                              setMockPaperYear(year);
                              setTestActive(true);
                            });
                          }}
                          className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white hover:text-black border border-white/15 text-[11px] font-medium text-zinc-200 transition cursor-pointer"
                          title={`Attempt complete IIT JAM ${year} paper as a 3-hour CBT mock`}
                        >
                          3-Hr Mock →
                        </button>
                      </div>

                      <h3 className="text-base font-bold tracking-wide text-white/90 mb-1 group-hover:text-white transition-colors">
                        {year} Questions
                      </h3>

                      <div className="text-zinc-400 text-xs font-medium flex items-center gap-1.5 group-hover:text-white transition-colors mt-auto pt-2">
                        Browse 60 Qs
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                      </div>
                    </div>

                  ))}

                </div>
              )}

            </motion.section>

          )}

          {(selectedSubject || selectedBrowseYear || selectedAdvanced) && !activeQuestion && (

            <motion.section
              key="questions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-16"
            >

              <button
                onClick={() => {
                  const wasYear = Boolean(selectedBrowseYear);
                  setSelectedSubject(null);
                  setSelectedBrowseYear(null);
                  setSelectedAdvanced(false);
                  setSelectedExam("All");
                  syncBrowserUrl(wasYear && isPro ? "/questions/year" : "/questions");
                }}
                className="text-zinc-500 hover:text-white mb-5 sm:mb-8 transition font-medium flex items-center gap-2 text-sm sm:text-base"
              >
                <span>←</span> Back to Browse
              </button>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                    {selectedAdvanced
                      ? "Advanced Questions"
                      : selectedSubject
                        ? selectedSubject.name
                        : `IIT JAM ${selectedBrowseYear}`}
                  </h2>
                  {selectedAdvanced && (
                    <span className="px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-xs font-semibold tracking-wide text-indigo-200">
                      TIFR 2027 · TIFR 2026 · TIFR 2025 · JEST 2024
                    </span>
                  )}
                </div>

                {selectedBrowseYear && (
                  <button
                    type="button"
                    onClick={() =>
                      requirePro(`IIT JAM ${selectedBrowseYear} 3-Hr Mock`, () => {
                        setMockPaperYear(selectedBrowseYear);
                        setTestActive(true);
                      })
                    }
                    className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-white text-black text-xs font-semibold uppercase tracking-[0.14em] hover:bg-zinc-200 transition flex items-center gap-2 shadow-lg cursor-pointer"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>Attempt Full Paper (3-Hr Mock)</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                aria-expanded={areFiltersOpen}
                onClick={() => setAreFiltersOpen((open) => !open)}
                className="sm:hidden mb-3 flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950 px-4 text-sm font-medium text-white"
              >
                <span>
                  Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`text-zinc-400 transition-transform ${areFiltersOpen ? "rotate-180" : ""}`}><polyline points="6 9 12 15 18 9" /></svg>
              </button>

              <div className={`${areFiltersOpen ? "grid" : "hidden"} grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 mb-6 sm:mb-8 items-center`}>

                {selectedSubject && (
                  <select
                    value={isPro ? selectedYear : "All"}
                    onMouseDown={(e) => handleProFilterMouseDown(e, "Year Filter")}
                    onChange={(e) => {
                      if (!isPro) {
                        openUpgradeModal("Year Filter");
                        return;
                      }
                      setSelectedYear(e.target.value);
                      setSelectedSubtopic("All");
                      setSelectedSubSubtopic("All");
                    }}
                    className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium ${!isPro
                        ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                        : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                      }`}
                  >

                    <option value="All">
                      {isPro ? "All Years" : "🔒 All Years (Pro)"}
                    </option>

                    {availableYears.map((year) => (
                      <option
                        key={year}
                        value={year}
                      >
                        {year}
                      </option>
                    ))}

                  </select>
                )}

                {selectedAdvanced && (
                  <select
                    value={selectedExam}
                    onChange={(e) => {
                      setSelectedExam(e.target.value);
                      setSelectedSubjectFilter("All");
                      setSelectedSubtopic("All");
                      setSelectedSubSubtopic("All");
                    }}
                    className="w-full sm:w-auto rounded-2xl border border-indigo-500/30 bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-indigo-100 outline-none transition font-medium focus:border-indigo-400 hover:border-indigo-400/60"
                  >
                    <option value="All">All Exams (TIFR & JEST)</option>
                    {availableExams.map((examTag) => (
                      <option key={examTag} value={examTag}>
                        {examTag}
                      </option>
                    ))}
                  </select>
                )}

                {selectedSubject && (
                  <select
                    value={isPro ? selectedSubtopic : "All"}
                    onMouseDown={(e) => handleProFilterMouseDown(e, "Topic-wise Filter")}
                    onChange={(e) => {
                      if (!isPro) {
                        openUpgradeModal("Topic-wise Filter");
                        return;
                      }
                      setSelectedSubtopic(e.target.value);
                      setSelectedSubSubtopic("All");
                    }}
                    className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium max-w-full sm:max-w-[200px] truncate ${!isPro
                        ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                        : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                      }`}
                  >
                    <option value="All">
                      {isPro ? "All Subtopics" : "🔒 All Subtopics (Pro)"}
                    </option>

                    {subjectModeOptions.subtopics.map(
                      (topic) => (
                        <option
                          key={topic}
                          value={topic}
                        >
                          {topic}
                        </option>
                      )
                    )}
                  </select>
                )}

                {selectedSubject && (
                  <select
                    value={isPro ? selectedSubSubtopic : "All"}
                    onMouseDown={(e) => handleProFilterMouseDown(e, "Topic-wise Filter")}
                    onChange={(e) => {
                      if (!isPro) {
                        openUpgradeModal("Topic-wise Filter");
                        return;
                      }
                      setSelectedSubSubtopic(e.target.value);
                    }}
                    className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium max-w-full sm:max-w-[230px] truncate ${!isPro
                        ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                        : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                      }`}
                  >
                    <option value="All">{isPro ? "All Sub-subtopics" : "🔒 All Sub-subtopics (Pro)"}</option>
                    {subjectModeOptions.subSubtopics.map((subSub) => (
                      <option key={subSub} value={subSub}>
                        {subSub}
                      </option>
                    ))}
                  </select>
                )}

                {(selectedBrowseYear || selectedAdvanced) && (
                  <>
                    <select
                      value={isPro ? selectedSubjectFilter : "All"}
                      onMouseDown={(e) => handleProFilterMouseDown(e, "Topic-wise Filter")}
                      onChange={(e) => {
                        if (!isPro) {
                          openUpgradeModal("Topic-wise Filter");
                          return;
                        }
                        setSelectedSubjectFilter(e.target.value);
                        setSelectedSubtopic("All");
                        setSelectedSubSubtopic("All");
                      }}
                      className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium max-w-full sm:max-w-[200px] truncate ${!isPro
                          ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                          : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                        }`}
                    >
                      <option value="All">{isPro ? "All Subjects" : "🔒 All Subjects (Pro)"}</option>
                      {yearModeOptions.subjects.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>

                    <select
                      value={isPro ? selectedSubtopic : "All"}
                      onMouseDown={(e) => handleProFilterMouseDown(e, "Topic-wise Filter")}
                      onChange={(e) => {
                        if (!isPro) {
                          openUpgradeModal("Topic-wise Filter");
                          return;
                        }
                        setSelectedSubtopic(e.target.value);
                        setSelectedSubSubtopic("All");
                      }}
                      className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium max-w-full sm:max-w-[200px] truncate ${!isPro
                          ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                          : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                        }`}
                    >
                      <option value="All">{isPro ? "All Subtopics" : "🔒 All Subtopics (Pro)"}</option>
                      {selectedSubjectFilter === "All"
                        ? yearModeOptions.subtopicGroups.map((group) => (
                          <optgroup key={group.subjectId} label={group.subjectName}>
                            {group.subtopics.map((topic) => (
                              <option key={topic} value={topic}>{topic}</option>
                            ))}
                          </optgroup>
                        ))
                        : yearModeOptions.subtopicGroups.flatMap((group) =>
                          group.subtopics.map((topic) => (
                            <option key={topic} value={topic}>{topic}</option>
                          ))
                        )}
                    </select>

                    <select
                      value={isPro ? selectedSubSubtopic : "All"}
                      onMouseDown={(e) => handleProFilterMouseDown(e, "Topic-wise Filter")}
                      onChange={(e) => {
                        if (!isPro) {
                          openUpgradeModal("Topic-wise Filter");
                          return;
                        }
                        setSelectedSubSubtopic(e.target.value);
                      }}
                      className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium max-w-full sm:max-w-[230px] truncate ${!isPro
                          ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                          : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                        }`}
                    >
                      <option value="All">{isPro ? "All Sub-subtopics" : "🔒 All Sub-subtopics (Pro)"}</option>
                      {selectedSubtopic === "All"
                        ? yearModeOptions.subSubtopicGroups.map((group) => (
                          <optgroup key={group.subtopic} label={group.subtopic}>
                            {group.items.map((subSub) => (
                              <option key={`${group.subtopic}-${subSub}`} value={subSub}>{subSub}</option>
                            ))}
                          </optgroup>
                        ))
                        : yearModeOptions.subSubtopicGroups.flatMap((group) =>
                          group.items.map((subSub) => (
                            <option key={`${group.subtopic}-${subSub}`} value={subSub}>{subSub}</option>
                          ))
                        )}
                    </select>
                  </>
                )}

                <select
                  value={isPro ? selectedType : "All"}
                  onMouseDown={(e) => handleProFilterMouseDown(e, "Question Type Filter")}
                  onChange={(e) => {
                    if (!isPro) {
                      openUpgradeModal("Question Type Filter");
                      return;
                    }
                    setSelectedType(e.target.value);
                  }}
                  className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium ${!isPro
                      ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                      : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                    }`}
                >
                  <option value="All">{isPro ? "All Types" : "🔒 All Types (Pro)"}</option>
                  <option value="MCQ">MCQ</option>
                  {!selectedAdvanced && <option value="MSQ">MSQ</option>}
                  <option value="NAT">NAT</option>
                </select>

                <select
                  value={isPro ? selectedDifficulty : "All"}
                  onMouseDown={(e) => handleProFilterMouseDown(e, "Difficulty Filter")}
                  onChange={(e) => {
                    if (!isPro) {
                      openUpgradeModal("Difficulty Filter");
                      return;
                    }
                    setSelectedDifficulty(e.target.value);
                  }}
                  className={`w-full sm:w-auto rounded-2xl border bg-zinc-950 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white outline-none transition font-medium ${!isPro
                      ? "border-amber-500/25 text-zinc-400 cursor-pointer hover:border-amber-500/50"
                      : "border-zinc-800 focus:border-zinc-600 hover:border-zinc-700"
                    }`}
                >
                  <option value="All">{isPro ? "All Difficulties" : "🔒 All Difficulties (Pro)"}</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>

                {isPro ? (
                  <button
                    onClick={() => {
                      setSelectedYear("All");
                      setSelectedExam("All");
                      setSelectedSubtopic("All");
                      setSelectedSubSubtopic("All");
                      setSelectedSubjectFilter("All");
                      setSelectedType("All");
                      setSelectedDifficulty("All");
                    }}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm text-white hover:bg-zinc-800 transition font-medium"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <button
                    onClick={() => openUpgradeModal("Advanced Question Filters")}
                    className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-3 text-sm text-amber-300 hover:bg-amber-500/20 transition font-semibold cursor-pointer"
                  >
                    Unlock All Filters · ₹499
                  </button>
                )}

              </div>

              {isAdvancedTab && !isPro && (
                <div className="mb-6 rounded-2xl border border-indigo-400/25 bg-indigo-500/[0.07] backdrop-blur-xl px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    <span className="font-semibold text-indigo-300">Advanced Questions (TIFR & JEST):</span>{" "}
                    First {FREE_ADVANCED_LIMIT} questions are free to preview. Unlock all {advancedQuestionsList.length} verified TIFR GS & JEST problems with Jamphy Pro.
                  </div>
                  <button
                    type="button"
                    onClick={() => openUpgradeModal("Advanced Questions (TIFR & JEST)")}
                    className="self-start sm:self-auto shrink-0 px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-zinc-200 transition cursor-pointer"
                  >
                    Unlock All · ₹499
                  </button>
                </div>
              )}

              <div className="mb-6 text-zinc-400 text-sm font-medium">
                Showing{" "}
                <span className="text-white font-bold">
                  {filteredQuestions.length}
                </span>{" "}
                {isAdvancedTab ? "advanced (TIFR & JEST) questions" : "questions"}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:gap-6">

                {shownQuestions.map((question, qIdx) => {
                  const isLockedAdvanced = isAdvancedTab && !isPro && qIdx >= FREE_ADVANCED_LIMIT;
                  return (

                  <div
                    key={`${question.year}-${question.id}`}
                    className="relative"
                  >
                    <button
                      onClick={() => {
                        if (isLockedAdvanced) {
                          openUpgradeModal("Advanced Questions (TIFR & JEST)");
                          return;
                        }
                        setActiveQuestion(question);
                        resetQuestionState();
                      }}
                      className={`w-full rounded-2xl sm:rounded-3xl border p-5 sm:p-8 text-left active:scale-[0.995] transition ${isLockedAdvanced
                          ? "border-zinc-800/80 bg-zinc-950/70 hover:border-amber-500/40 hover:bg-zinc-900/60"
                          : "border-zinc-800 bg-zinc-950 hover:bg-zinc-900"
                        } ${isAdmin ? "pr-14 sm:pr-16" : ""}`}
                    >

                      <div className="mb-3 flex items-center gap-2 text-xs text-zinc-400 sm:hidden">
                          <span className="min-w-0 truncate">
                            {[
                              question.examTag ? `${question.examTag} · ${question.sourceId}` : question.year,
                              question.type,
                              question.marks && `${question.marks} ${question.marks === 1 ? "mark" : "marks"}`,
                              question.subject,
                            ].filter(Boolean).join(" · ")}
                          </span>
                          {question.difficulty && (
                            <span className={`ml-auto shrink-0 ${question.difficulty === "Easy" ? "text-emerald-400" : question.difficulty === "Medium" ? "text-amber-400" : "text-rose-400"}`}>
                              {question.difficulty}
                            </span>
                          )}
                          {isLockedAdvanced && <ProLockBadge />}
                        </div>

                      <div className="hidden sm:flex gap-2 mb-4 flex-wrap items-center">

                        {question.examTag ? (
                          <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold tracking-wide ${question.exam === "TIFR"
                              ? "bg-indigo-500/15 border-indigo-400/30 text-indigo-300"
                              : "bg-sky-500/15 border-sky-400/30 text-sky-300"
                            }`}>
                            {question.examTag} · {question.sourceId}
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-zinc-400">
                            {question.year}
                          </span>
                        )}

                        <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-zinc-400">
                          {question.subject}
                        </span>

                        {question.subSubtopic && (
                          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-medium text-zinc-300">
                            {question.subSubtopic}
                          </span>
                        )}

                        <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-zinc-400">
                          {question.type}
                        </span>

                        {question.marks && (
                          <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-zinc-400">
                            {question.marks} {question.marks === 1 ? 'Mark' : 'Marks'}
                          </span>
                        )}

                        {question.difficulty && (
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${question.difficulty === 'Easy'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : question.difficulty === 'Medium'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}>
                            {question.difficulty}
                          </span>
                        )}

                        {isLockedAdvanced && <ProLockBadge className="ml-auto" />}

                      </div>

                      <MathText className={`question-preview text-base sm:text-lg leading-relaxed question-clip ${isLockedAdvanced ? "text-zinc-400" : "text-zinc-200"}`}>
                        {question.question}
                      </MathText>

                    </button>

                    {isAdmin && (
                      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
                        <AdminQuestionMenu onEdit={() => setEditingQuestion(question)} />
                      </div>
                    )}
                  </div>

                  );
                })}

              </div>

              {shownQuestions.length < filteredQuestions.length && (
                <button
                  type="button"
                  onClick={() => setShown({ list: filteredQuestions, count: shownCount + 20 })}
                  className="mt-4 flex min-h-[52px] w-full items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 text-sm font-medium text-white active:bg-zinc-900"
                >
                  Show more ({filteredQuestions.length - shownQuestions.length} left)
                </button>
              )}

            </motion.section>

          )}
          {activeQuestion && (

            <motion.section
              key={activeQuestion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="max-w-7xl mx-auto px-4 md:px-6 py-6"
            >

              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <button
                  onClick={() => setActiveQuestion(null)}
                  className="text-zinc-500 hover:text-white transition-colors text-sm"
                >
                  ← Back to Questions
                </button>

                <div className="flex items-center flex-wrap gap-2">
                  <SoundToggleButton />
                  <button
                    type="button"
                    onClick={() => setIsCalcOpen((prev) => !prev)}
                    title="IIT JAM Scientific Virtual Calculator"
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm tracking-wide transition-all cursor-pointer ${isCalcOpen
                        ? "border-white bg-white text-black font-medium"
                        : "border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 font-light"
                      }`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="2" width="16" height="20" rx="2" />
                      <line x1="8" y1="6" x2="16" y2="6" />
                      <line x1="8" y1="11" x2="8" y2="11.01" />
                      <line x1="12" y1="11" x2="12" y2="11.01" />
                      <line x1="16" y1="11" x2="16" y2="11.01" />
                      <line x1="8" y1="15" x2="8" y2="15.01" />
                      <line x1="12" y1="15" x2="12" y2="15.01" />
                      <line x1="16" y1="15" x2="16" y2="15.01" />
                    </svg>
                    <span>Calc</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsConstantsOpen(true)}
                    title="Official Constants & Formula Sheet"
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 text-xs sm:text-sm font-light tracking-wide transition-all cursor-pointer"
                  >
                    <span className="font-serif italic text-sm leading-none">ħ</span>
                    <span>Formulas</span>
                  </button>
                  <button
                    onClick={handleShareQuestion}
                    disabled={isSharing}
                    className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full border text-xs sm:text-sm tracking-wide transition-all ${copiedImage
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-medium"
                        : "border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 font-light"
                      }`}
                  >
                    {copiedImage ? (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span>Image Copied!</span>
                      </>
                    ) : isSharing ? (
                      <>
                        <span className="w-4 h-4 border border-white/20 border-t-white rounded-full animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                          <polyline points="16 6 12 2 8 6"></polyline>
                          <line x1="12" y1="2" x2="12" y2="15"></line>
                        </svg>
                        <span>Share Image</span>
                      </>
                    )}
                  </button>
                  {isAdmin && (
                    <AdminQuestionMenu onEdit={() => setEditingQuestion(activeQuestion)} />
                  )}
                </div>
              </div>

              {/* Hidden Capture Area for Sharing */}
              <div className="fixed top-0 left-0 -z-50 pointer-events-none opacity-0 overflow-hidden">
                <div
                  ref={captureRef}
                  className="bg-zinc-950 p-10 border border-zinc-800 rounded-3xl flex flex-col w-[800px]"
                  style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
                >
                  <div className="flex items-center gap-3 mb-6 pb-6 border-b border-zinc-800/50">
                    <img src="/jamphy2sized.png" alt="Jamphy" className="h-8 object-contain" />
                  </div>

                  <div className="flex gap-2 flex-wrap mb-5">
                    <span className="px-3 py-1 rounded-full bg-zinc-800 text-xs font-semibold text-white">
                      {activeQuestion.examTag ? `${activeQuestion.examTag} · ${activeQuestion.sourceId}` : activeQuestion.year}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-zinc-800 text-xs font-semibold text-white">
                      {activeQuestion.subject}
                    </span>
                    {activeQuestion.subSubtopic && (
                      <span className="px-3 py-1 rounded-full bg-zinc-800/80 border border-zinc-700/60 text-xs font-medium text-zinc-200">
                        {activeQuestion.subSubtopic}
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full bg-zinc-800 text-xs font-semibold text-white">
                      {activeQuestion.type}
                    </span>
                  </div>

                  <MathText className="text-[20px] leading-[1.8] text-white font-normal">
                    {activeQuestion.question}
                  </MathText>

                  {(activeQuestion.imageUrl || activeQuestion.questionImage || activeQuestion.image) && (
                    <div className="flex mt-6">
                      <img
                        src={activeQuestion.imageUrl || activeQuestion.questionImage || activeQuestion.image}
                        alt="Question diagram"
                        className="max-h-[400px] w-auto rounded-xl border border-zinc-800"
                      />
                    </div>
                  )}

                  {(activeQuestion.type === "MCQ" || activeQuestion.type === "MSQ") && activeQuestion.options && (
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      {activeQuestion.options.map((option, index) => (
                        <div key={index} className="flex gap-4 items-start rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
                          <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-[15px] font-bold text-white bg-zinc-800">
                            {String.fromCharCode(65 + index)}
                          </div>
                          <div className="flex-1 min-w-0">
                            {activeQuestion.optionImages?.[index] && (
                              <img
                                src={activeQuestion.optionImages[index]}
                                alt={`Option ${index + 1}`}
                                className="rounded-xl border border-zinc-700 mb-3 h-auto max-w-full object-contain"
                              />
                            )}
                            <MathText className="text-[16px] leading-relaxed text-zinc-300 break-words font-normal">
                              {option}
                            </MathText>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-[32px] border border-zinc-800 bg-zinc-950 p-5 md:p-7">

                <div className="flex gap-2 flex-wrap mb-5 items-center">

                  {activeQuestion.examTag ? (
                    <span className={`px-2.5 py-0.5 rounded-full border text-xs font-semibold tracking-wide ${activeQuestion.exam === "TIFR"
                        ? "bg-indigo-500/15 border-indigo-400/30 text-indigo-300"
                        : "bg-sky-500/15 border-sky-400/30 text-sky-300"
                      }`}>
                      {activeQuestion.examTag} · {activeQuestion.sourceId}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300">
                      {activeQuestion.year}
                    </span>
                  )}

                  <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300">
                    {activeQuestion.subject}
                  </span>

                  {activeQuestion.subSubtopic && (
                    <span className="hidden sm:inline px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-xs font-medium text-zinc-200">
                      {activeQuestion.subSubtopic}
                    </span>
                  )}

                  <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300">
                    {activeQuestion.type}
                  </span>

                  {activeQuestion.marks && (
                    <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-400">
                      {activeQuestion.marks} {activeQuestion.marks === 1 ? 'Mark' : 'Marks'}
                    </span>
                  )}

                  {activeQuestion.difficulty && (
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${activeQuestion.difficulty === 'Easy'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : activeQuestion.difficulty === 'Medium'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                      {activeQuestion.difficulty}
                    </span>
                  )}

                </div>

                <MathText className="question-copy text-[16px] sm:text-[18px] md:text-[20px] leading-[1.7] sm:leading-[1.8] text-zinc-100 font-normal overflow-x-auto">
                  {activeQuestion.question}
                </MathText>

                {(activeQuestion.imageUrl || activeQuestion.questionImage || activeQuestion.image) && (

                  <div className="flex justify-center mt-6">

                    <img
                      src={activeQuestion.imageUrl || activeQuestion.questionImage || activeQuestion.image}
                      alt="Question diagram"
                      className="h-auto max-w-full rounded-2xl border border-zinc-800"
                    />

                  </div>

                )}

                {isNAT ? (

                  <div className="mt-8">

                    <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">

                      <input
                        type="number"
                        value={natAnswer}
                        onChange={(e) =>
                          setNatAnswer(e.target.value)
                        }
                        disabled={isCorrect !== null}
                        placeholder="Enter answer"
                        className="w-full rounded-2xl border border-zinc-700 bg-black px-5 py-4 text-xl text-white outline-none"
                      />

                      <button
                        onClick={submitNATAnswer}
                        disabled={
                          isCorrect !== null ||
                          natAnswer.trim() === ""
                        }
                        className="mt-5 rounded-2xl bg-white px-6 py-4 text-lg font-bold text-black disabled:opacity-40"
                      >
                        Submit Answer
                      </button>

                    </div>

                  </div>

                ) : (

                  <>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-8">

                      {activeQuestion.options.map(
                        (option, index) => {

                          const correct =
                            getCorrectOptions(
                              activeQuestion
                            ).includes(index);

                          const isSelected =
                            Array.isArray(selectedAnswer)
                              ? selectedAnswer.includes(index)
                              : selectedAnswer === index;

                          let style =
                            "border-zinc-700 bg-zinc-900 hover:bg-zinc-800";

                          if (isCorrect !== null) {

                            if (correct) {

                              style =
                                "border-green-500 bg-green-500/20";

                            }

                            if (
                              isSelected &&
                              !correct
                            ) {

                              style =
                                "border-red-500 bg-red-500/20";

                            }
                          }

                          return (

                            <button
                              key={index}
                              disabled={
                                !isMSQ &&
                                isCorrect !== null
                              }
                              onClick={() => {

                                if (isMSQ) {

                                  handleMultipleAnswer(index);

                                } else {

                                  handleSingleAnswer(index);

                                }

                              }}
                              className={`
    w-full
    rounded-2xl sm:rounded-3xl
    border
    p-3.5 sm:p-5 md:p-6
    text-left
    transition
    overflow-hidden
    min-h-[76px] sm:min-h-[120px]
    ${style}
  `}
                            >

                              <div className="flex gap-3 sm:gap-4 items-start w-full min-w-0 overflow-hidden">

                                <div
                                  className={`
      w-9 h-9 sm:w-12 sm:h-12 shrink-0
      ${isMSQ ? "rounded-xl sm:rounded-[16px]" : "rounded-full"}
      flex items-center justify-center
      text-base sm:text-xl text-white
      ${isSelected
                                      ? "bg-blue-600"
                                      : "bg-zinc-700"
                                    }
    `}
                                >
                                  {String.fromCharCode(65 + index)}
                                </div>

                                <div className="flex-1 min-w-0 overflow-hidden">

                                  {activeQuestion.optionImages?.[index] && (

                                    <img
                                      src={activeQuestion.optionImages[index]}
                                      alt={`Option ${index + 1}`}
                                      className="rounded-2xl border border-zinc-700 mb-4 h-auto w-full object-contain"
                                    />

                                  )}

                                  <div className="overflow-x-auto overflow-y-hidden max-w-full">

                                    <MathText className="option-copy w-full text-[14px] sm:text-[15px] md:text-[17px] leading-relaxed text-white break-words">
                                      {option}
                                    </MathText>

                                  </div>

                                </div>

                              </div>

                            </button>

                          );
                        }
                      )}

                    </div>

                    {(isMSQ || activeQuestion?.type === "MCQ") && (

                      <button
                        onClick={activeQuestion?.type === "MCQ" ? submitSingleAnswer : submitMultipleAnswer}
                        disabled={
                          isCorrect !== null ||
                          (isMSQ ? (!Array.isArray(selectedAnswer) || selectedAnswer.length === 0) : selectedAnswer === null)
                        }
                        className="mt-5 sm:mt-6 w-full sm:w-auto rounded-2xl bg-white px-6 py-3.5 sm:py-4 text-base sm:text-lg font-bold text-black disabled:opacity-40"
                      >
                        Submit Answer
                      </button>

                    )}

                  </>

                )}

                <div className="mt-6 sm:mt-8 flex items-center justify-between gap-2.5 sm:gap-4">

                  <div className="flex items-center gap-2 sm:gap-4">
                    <button
                      onClick={() =>
                        goToQuestion(currentQuestionIndex - 1)
                      }
                      disabled={!hasPreviousQuestion}
                      className="rounded-2xl border border-zinc-700 px-3.5 py-3 sm:px-6 sm:py-4 text-sm sm:text-lg font-bold text-white hover:bg-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      ← Prev<span className="hidden sm:inline">ious Question</span>
                    </button>

                    <button
                      onClick={toggleVault}
                      className={`flex items-center justify-center w-12 h-[46px] sm:w-16 sm:h-[60px] rounded-2xl border transition-all shrink-0 ${vaultItems.has(`${activeQuestion.year}-${activeQuestion.id}`) || vaultItems.has(String(activeQuestion.id))
                          ? "bg-amber-500/20 border-amber-500 text-amber-500 hover:bg-amber-500/30"
                          : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        }`}
                      title="Save Question"
                    >
                      {vaultItems.has(`${activeQuestion.year}-${activeQuestion.id}`) || vaultItems.has(String(activeQuestion.id)) ? (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                          <path fillRule="evenodd" d="M6.32 2.577a49.255 49.255 0 0 1 11.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 0 1-1.085.67L12 18.089l-7.165 3.583A.75.75 0 0 1 3.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93Z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
                        </svg>
                      )}
                    </button>
                  </div>

                  <button
                    onClick={() =>
                      goToQuestion(currentQuestionIndex + 1)
                    }
                    disabled={!hasNextQuestion}
                    className="rounded-2xl bg-white px-4 py-3 sm:px-6 sm:py-4 text-sm sm:text-lg font-bold text-black disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Next<span className="hidden sm:inline"> Question</span> →
                  </button>

                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={() => setIsReportModalOpen(true)}
                    className="text-sm text-zinc-500 hover:text-red-400 transition underline decoration-zinc-700 underline-offset-4"
                  >
                    Report an error with this question
                  </button>
                </div>

                {isCorrect !== null && (

                  <div
                    className={`mt-6 rounded-2xl border p-5 text-lg font-bold ${isCorrect
                      ? "border-green-500 bg-green-500/20 text-green-200"
                      : "border-red-500 bg-red-500/20 text-red-200"
                      }`}
                  >

                    {isCorrect ? (

                      "Correct answer"

                    ) : (

                      <div className="flex flex-wrap items-center gap-2">

                        <span>
                          Correct answer is:
                        </span>

                        <div className="text-white">

                          {isNAT ? (

                            activeQuestion.correctAnswerMin !== undefined ? (

                              <span>
                                {activeQuestion.correctAnswerMin} to{" "}
                                {activeQuestion.correctAnswerMax}
                              </span>

                            ) : (

                              activeQuestion.correctAnswer

                            )

                          ) : (

                            <MathText className="inline-block">
                              {getCorrectOptions(activeQuestion).map(idx => String.fromCharCode(65 + Number(idx))).join(", ")}
                            </MathText>

                          )}

                        </div>

                      </div>

                    )}

                  </div>

                )}

                {(isCorrect === false || isCorrect === true) && (activeQuestion.solution || activeQuestion.detailedSolution) && (
                  <div className="mt-6 flex flex-col items-center">
                    {!showSolution ? (
                      <button
                        onClick={() => setShowSolution(true)}
                        className="px-6 py-3 rounded-2xl bg-zinc-800 text-white font-bold hover:bg-zinc-700 transition"
                      >
                        Check Detailed Solution
                      </button>
                    ) : (
                      <div className="w-full mt-4 p-6 rounded-2xl border border-zinc-700 bg-zinc-900">
                        <h4 className="text-xl font-bold text-white mb-4">Detailed Solution</h4>
                        <MathText className="text-zinc-300 leading-relaxed text-sm md:text-base break-words">
                          {activeQuestion.solution || activeQuestion.detailedSolution}
                        </MathText>
                      </div>
                    )}
                  </div>
                )}

                {/* Comments Section */}
                <div className="mt-12 border-t border-zinc-800 pt-8">
                  <div className="text-xl font-bold text-white mb-6">
                    Comments {commentsData?.comments ? `(${commentsData.comments.length})` : ""}
                  </div>

                  <div className="space-y-6">
                    {status === "authenticated" ? (
                      <div className="flex gap-4 items-start">
                        <div className="w-10 h-10 shrink-0 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-sm overflow-hidden">
                          {session.user.image ? (
                            <Image src={session.user.image} alt="User" width={40} height={40} className="object-cover" />
                          ) : (
                            session.user.name?.[0].toUpperCase() || "U"
                          )}
                        </div>
                        <div className="flex-1">
                          <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add a comment or ask a question..."
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-4 text-white placeholder:text-zinc-500 focus:outline-none focus:border-cyan-500 resize-none h-24"
                          />
                          <div className="flex justify-end mt-2">
                            <button
                              onClick={handlePostComment}
                              disabled={isSubmittingComment || !newComment.trim()}
                              className="px-6 py-2 bg-white text-black font-bold rounded-xl disabled:opacity-50 transition"
                            >
                              {isSubmittingComment ? "Posting..." : "Post"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-center text-zinc-400">
                        Please <button onClick={() => signIn()} className="text-cyan-400 font-bold hover:underline">sign in</button> to join the discussion.
                      </div>
                    )}

                    <div className="space-y-4">
                      {!commentsData ? (
                        <div className="text-center py-4 text-zinc-500">Loading comments...</div>
                      ) : commentsData.error ? (
                        <div className="text-center py-4 text-red-500">Failed to load comments: {commentsData.error}</div>
                      ) : !commentsData.comments || commentsData.comments.length === 0 ? (
                        <div className="text-center py-8 text-zinc-500">No comments yet. Be the first!</div>
                      ) : (
                        commentsData.comments.map(comment => {
                          const isOwner = comment.userId === session?.user?.id;
                          const isWithin5Mins = (new Date() - new Date(comment.createdAt)) / 1000 / 60 <= 5;
                          const isAdmin = session?.user?.email === "jamphy.admin@gmail.com";
                          const canEdit = isOwner && isWithin5Mins;
                          const canDelete = (isOwner && isWithin5Mins) || isAdmin;
                          const isEditing = editingCommentId === comment.id;

                          return (
                            <div key={comment.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex gap-4">
                              <div className="w-10 h-10 shrink-0 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-sm overflow-hidden">
                                {comment.user.image ? (
                                  <Image src={comment.user.image} alt={comment.user.name} width={40} height={40} className="object-cover" />
                                ) : (
                                  comment.user.name?.[0].toUpperCase() || "U"
                                )}
                              </div>
                              {isEditing ? (
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-white">{comment.user.name || "Anonymous"}</span>
                                    <span className="text-xs text-zinc-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                  </div>
                                  <textarea
                                    value={editingCommentText}
                                    onChange={e => setEditingCommentText(e.target.value)}
                                    className="w-full bg-black border border-zinc-750 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500 text-sm mt-1"
                                    rows={3}
                                  />
                                  <div className="flex gap-2 mt-2">
                                    <button
                                      onClick={() => handleUpdateComment(comment.id)}
                                      disabled={isUpdatingComment || !editingCommentText.trim()}
                                      className="px-3 py-1.5 text-xs font-bold text-black bg-white rounded-lg hover:bg-zinc-200 transition disabled:opacity-50"
                                    >
                                      Save
                                    </button>
                                    <button
                                      onClick={() => { setEditingCommentId(null); setEditingCommentText(""); }}
                                      className="px-3 py-1.5 text-xs font-bold text-zinc-400 bg-zinc-800 rounded-lg hover:bg-zinc-750 transition"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex-1">
                                  <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-bold text-white">{comment.user.name || "Anonymous"}</span>
                                      {comment.user.username && (
                                        <span className="text-xs text-zinc-500">@{comment.user.username}</span>
                                      )}
                                      <span className="text-xs text-zinc-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex gap-2">
                                      {canEdit && (
                                        <button
                                          onClick={() => { setEditingCommentId(comment.id); setEditingCommentText(comment.text); }}
                                          className="text-xs text-zinc-500 hover:text-cyan-400 transition"
                                        >
                                          Edit
                                        </button>
                                      )}
                                      {canDelete && (
                                        <button
                                          onClick={() => handleDeleteComment(comment.id)}
                                          className="text-xs text-zinc-500 hover:text-red-400 transition"
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-zinc-300 whitespace-pre-wrap text-sm leading-relaxed mt-1">{comment.text}</p>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

              </div>

            </motion.section>

          )}

          {practiceActive && (
            <PracticeManager
              allQuestions={questionsList}
              advancedQuestions={advancedQuestionsList}
              isPro={isPro}
              onOpenUpgrade={openUpgradeModal}
              attemptedIds={attemptedIds}
              vaultItems={vaultItems}
              onToggleBookmark={toggleVaultForQuestion}
              onAttemptSaved={(qid) => {
                setAttemptedIds((prev) => new Set(prev).add(qid));
                fetchGoalData();
              }}
              onClose={() => setPracticeActive(false)}
            />
          )}

          {testActive && isPro && (
            <TestManager
              allQuestions={questionsList}
              presetPaperYear={mockPaperYear}
              onClose={() => {
                setTestActive(false);
                setMockPaperYear(null);
              }}
            />
          )}

          {liveRoomActive && isPro && (
            <TestModal
              title="Create Live Room"
              onClose={() => setLiveRoomActive(false)}
              onGenerate={async (config) => {
                try {
                  const res = await fetch('/api/room/create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(config)
                  });
                  const data = await res.json();
                  if (res.status === 403 && data.code === "PRO_REQUIRED") {
                    setLiveRoomActive(false);
                    openUpgradeModal("Live Study Rooms");
                    return;
                  }
                  if (res.ok) {
                    window.location.href = `/room/${data.roomId}`;
                  } else {
                    alert(data.error || "Failed to create Live Room");
                  }
                } catch (err) {
                  alert("An error occurred");
                }
              }}
            />
          )}
        </AnimatePresence>
      )}

      {isReportModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-lg w-full">
            <h3 className="text-2xl font-bold text-white mb-4">Report Question Error</h3>
            <p className="text-zinc-400 mb-6">
              Found a mistake in the question, options, or answer? Let us know and we&apos;ll fix it.
            </p>
            <textarea
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              placeholder="Describe the error..."
              className="w-full h-32 bg-black border border-zinc-700 rounded-2xl p-4 text-white outline-none mb-6 resize-none focus:border-zinc-500 transition"
            />
            <div className="flex gap-4 justify-end">
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="px-6 py-3 rounded-2xl border border-zinc-700 text-white hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleReportQuestion}
                disabled={isReporting || !reportDescription.trim()}
                className="px-6 py-2 bg-red-600/20 text-red-400 font-bold rounded-xl border border-red-500/30 hover:bg-red-600/40 transition disabled:opacity-50"
              >
                {isReporting ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </div>
        </div>
      )}
      {isGoalModalOpen && (
        <GoalSettingsModal
          currentTarget={goalData.target}
          streak={goalData.streak}
          bestStreak={goalData.bestStreak}
          completed={goalData.completed}
          onClose={() => setIsGoalModalOpen(false)}
          onSave={handleSaveGoal}
        />
      )}
      {isAdmin && editingQuestion && (
        <AdminEditQuestionModal
          question={editingQuestion}
          onClose={() => setEditingQuestion(null)}
          onSaved={handleQuestionEdited}
        />
      )}
      <JamCalculator isOpen={isCalcOpen} onClose={() => setIsCalcOpen(false)} />
      <ConstantsFormulaDrawer
        isOpen={isConstantsOpen}
        onClose={() => setIsConstantsOpen(false)}
        initialSubjectId={activeQuestion?.subjectId || selectedSubject?.id || "math"}
      />
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-zinc-900 border border-zinc-700 text-white px-6 py-3 rounded-full font-medium shadow-2xl z-[99999] animate-in fade-in slide-in-from-bottom-4">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

const PHONE = "(max-width: 639px)";
const isPhoneNow = () => window.matchMedia(PHONE).matches;
const watchPhone = (onChange) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export default function QuestionsHubClient(props) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-transparent text-white flex items-center justify-center relative z-0">
          <div
            className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat pointer-events-none"
            style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.66)), url('/bgpicdarker.png')" }}
          />
          <div className="w-8 h-8 border border-white/20 border-t-white rounded-full animate-spin"></div>
        </div>
      }
    >
      <IITJamPhysicsHubInner {...props} />
    </Suspense>
  );
}