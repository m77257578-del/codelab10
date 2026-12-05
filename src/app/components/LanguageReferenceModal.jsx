'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Braces,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  Database,
  FileCode2,
  FolderGit2,
  GitBranch,
  GraduationCap,
  Languages,
  Layers,
  Library,
  Maximize2,
  Minimize2,
  Pencil,
  Play,
  Plus,
  Search,
  Shield,
  Sparkles,
  Terminal,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';
import { getAllLanguageOptions } from '../lib/workspaces';
import { getLanguageReference } from '../lib/languageReferences';
import {
  getAllCurriculumLevelSummaries,
  getCurriculumLevel,
  getCurriculumSummary,
  getMaxUnlockedLevel,
  gradeFullLevel,
  gradeQuickBlindTest,
} from '../lib/languageCurriculum';
import {
  loadDictionaryProgress,
  saveLanguageProgress,
} from '../lib/storage';
import {
  getOrCreateGuestCreatorId,
  issueLanguageCertificate,
  loadUserCurriculumFromFirestore,
  saveUserCurriculumToFirestore,
  syncUserStatsToFirestore,
} from '../lib/firebaseService';
import LanguageIcon from './LanguageIcon';
import W3BookView from './W3BookView';
import LevelsMasteryView from './LevelsMasteryView';
import CapstoneProjectsView from './CapstoneProjectsView';

const CATEGORY_IDS = ['all', 'community', 'web', 'systems', 'scripting', 'data', 'ai', 'cloud', 'mobile', 'web3'];

export default function LanguageReferenceModal({
  open,
  onClose,
  initialLangId = 'html',
  workspaceFiles = {},
  requestedTab = null,
  currentUser = null,
  customLanguages = [],
  onOpenAddCustomLang,
  onEditCustomLang,
  onOpenLeaderboard,
  onCertificateIssued,
  onInsertCodeIntoEditor,
  onStartCapstoneProject,
}) {
  const { t, dict, dir, locale } = useI18n();
  const isEn = locale === 'en';

  const [selectedId, setSelectedId] = useState(initialLangId || 'html');
  const [mobilePane, setMobilePane] = useState('content'); // 'list' | 'content'
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('encyclopedia'); // 'encyclopedia' | 'book' | 'levels' | 'capstones'
  const [sectionFilter, setSectionFilter] = useState('all');
  const [detailQuery, setDetailQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [lockNotice, setLockNotice] = useState('');

  // Persistent IndexedDB curriculum progress
  const [progressData, setProgressData] = useState({
    meta: { xp: 0, lastLangId: 'html', lastLevelByLang: {}, updatedAt: 0 },
    byLang: {},
  });
  const [progressLoaded, setProgressLoaded] = useState(false);

  // Active level workspace state
  const [currentLevelNum, setCurrentLevelNum] = useState(1);
  const [gradeResult, setGradeResult] = useState(null);

  // Hydrate persistent dictionary progress from IndexedDB on mount/open
  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      const saved = await loadDictionaryProgress();
      let merged = saved;
      if (currentUser?.uid) {
        const cloud = await loadUserCurriculumFromFirestore(currentUser.uid);
        if (cloud && (cloud.meta?.xp || 0) >= (saved?.meta?.xp || 0)) {
          merged = cloud;
        }
      }
      if (!active) return;
      if (merged) setProgressData(merged);
      setProgressLoaded(true);
    })();
    if (initialLangId) {
      setSelectedId(initialLangId);
    }
    if (requestedTab) {
      setActiveTab(requestedTab);
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, initialLangId, requestedTab, onClose]);

  const allLangOptions = useMemo(() => {
    void customLanguages;
    return getAllLanguageOptions();
  }, [customLanguages]);

  const currentCreatorId = currentUser?.uid || getOrCreateGuestCreatorId();

  const filteredLangs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLangOptions.filter((l) => {
      if (catFilter === 'community') {
        if (!l.isCustom) return false;
      } else if (catFilter !== 'all' && l.category !== catFilter) {
        return false;
      }
      if (!q) return true;
      return (
        l.label.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q) ||
        l.ext.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        (l.creatorName && l.creatorName.toLowerCase().includes(q))
      );
    });
  }, [allLangOptions, searchQuery, catFilter]);

  const currentLangMeta = useMemo(() => {
    return allLangOptions.find((l) => l.id === selectedId) || allLangOptions[0];
  }, [allLangOptions, selectedId]);

  useEffect(() => {
    if (currentLangMeta?.isCustom && (activeTab === 'book' || activeTab === 'capstones')) {
      setActiveTab('encyclopedia');
    }
  }, [currentLangMeta?.isCustom, activeTab]);

  const langRef = useMemo(() => {
    void customLanguages;
    return getLanguageReference(selectedId, locale);
  }, [selectedId, locale, customLanguages]);

  const curriculumSummary = useMemo(() => {
    void customLanguages;
    return getCurriculumSummary(selectedId, locale);
  }, [selectedId, locale, customLanguages]);

  const langProgress = useMemo(() => {
    return progressData?.byLang?.[selectedId] || {
      completedLevels: [],
      quickPassedLevels: [],
      explanationViewedLevels: [],
      quickTestFailedLevels: [],
      drafts: {},
      scores: {},
      exerciseStates: {},
      capstoneSubmissions: {},
    };
  }, [progressData, selectedId]);

  const maxUnlockedLevel = useMemo(
    () => getMaxUnlockedLevel(langProgress.completedLevels || [], curriculumSummary.totalLevels),
    [langProgress.completedLevels, curriculumSummary.totalLevels]
  );

  const allLevelSummaries = useMemo(() => {
    void customLanguages;
    return getAllCurriculumLevelSummaries(selectedId, locale);
  }, [selectedId, locale, customLanguages]);

  const syncedLangRef = useRef('');

  // Sync currentLevelNum when opening modal or switching language (never snap back when previewing locked levels)
  useEffect(() => {
    if (!open) {
      syncedLangRef.current = '';
      return;
    }
    setDetailQuery('');
    setLockNotice('');
    if (!progressLoaded) return;
    if (syncedLangRef.current === selectedId) return;
    syncedLangRef.current = selectedId;
    const savedLast = progressData?.meta?.lastLevelByLang?.[selectedId] || 1;
    const clamped = Math.max(1, Math.min(Math.max(1, maxUnlockedLevel), savedLast));
    setCurrentLevelNum(clamped);
    setGradeResult(null);
  }, [open, selectedId, progressLoaded, maxUnlockedLevel, progressData?.meta?.lastLevelByLang]);

  const activeLevel = useMemo(() => {
    void customLanguages;
    return getCurriculumLevel(selectedId, currentLevelNum, locale);
  }, [selectedId, currentLevelNum, locale, customLanguages]);

  const currentExerciseState = useMemo(() => {
    const savedEx = langProgress?.exerciseStates?.[String(currentLevelNum)];
    if (savedEx) return savedEx;
    const legacyDraft = langProgress?.drafts?.[String(currentLevelNum)];
    const firstId = activeLevel?.drills?.[0]?.id;
    return {
      mcqAnswers: {},
      tfAnswers: {},
      drillCodes: typeof legacyDraft === 'string' && firstId ? { [firstId]: legacyDraft } : {},
    };
  }, [langProgress, currentLevelNum, activeLevel]);

  const curriculumSyncTimerRef = useRef(null);

  const persistLangState = useCallback(
    (nextLangRecord, metaPatch = {}) => {
      let latestUpdated = null;
      let latestMeta = null;
      setProgressData((prev) => {
        const nextMeta = {
          ...(prev.meta || {}),
          ...metaPatch,
          lastLangId: selectedId,
          lastLevelByLang: {
            ...(prev.meta?.lastLevelByLang || {}),
            [selectedId]: currentLevelNum,
            ...(metaPatch.lastLevelByLang || {}),
          },
          updatedAt: Date.now(),
        };
        const updated = {
          meta: nextMeta,
          byLang: {
            ...(prev.byLang || {}),
            [selectedId]: nextLangRecord,
          },
        };
        saveLanguageProgress(selectedId, nextLangRecord, nextMeta);
        latestUpdated = updated;
        latestMeta = nextMeta;
        return updated;
      });
      if (currentUser?.uid) {
        if (curriculumSyncTimerRef.current) clearTimeout(curriculumSyncTimerRef.current);
        curriculumSyncTimerRef.current = setTimeout(() => {
          if (!latestUpdated || !latestMeta) return;
          saveUserCurriculumToFirestore(currentUser.uid, latestUpdated);
          const totalCompleted = Object.values(latestUpdated.byLang || {}).reduce(
            (sum, rec) => sum + (Array.isArray(rec?.completedLevels) ? rec.completedLevels.length : 0),
            0
          );
          syncUserStatsToFirestore(currentUser.uid, {
            xp: latestMeta.xp || 0,
            levelsCompletedCount: totalCompleted,
          });
        }, 3000);
      }
    },
    [selectedId, currentLevelNum, currentUser?.uid]
  );

  const checkAndIssueCertificate = useCallback(
    async (completedLevelsArr, nextXp) => {
      if (!currentUser?.uid) return;
      if (!Array.isArray(completedLevelsArr) || completedLevelsArr.length < curriculumSummary.totalLevels) {
        return;
      }
      try {
        const cert = await issueLanguageCertificate({
          uid: currentUser.uid,
          userName: currentUser.displayName || 'Coder',
          userPhoto: currentUser.photoURL || '',
          langId: selectedId,
          langLabel: currentLangMeta?.label || selectedId,
          totalLevels: curriculumSummary.totalLevels,
          xpEarned: nextXp,
        });
        if (cert) {
          onCertificateIssued?.(cert);
        }
      } catch {}
    },
    [currentUser, curriculumSummary.totalLevels, selectedId, currentLangMeta?.label, onCertificateIssued]
  );

  const handleUpdateExerciseState = useCallback(
    (nextExState) => {
      if (currentLevelNum > maxUnlockedLevel) return;
      setGradeResult(null);
      const firstId = activeLevel?.drills?.[0]?.id;
      const firstCode = nextExState?.drillCodes?.[firstId];
      const nextRecord = {
        ...langProgress,
        completedLevels: langProgress.completedLevels || [],
        quickPassedLevels: langProgress.quickPassedLevels || [],
        explanationViewedLevels: langProgress.explanationViewedLevels || [],
        quickTestFailedLevels: langProgress.quickTestFailedLevels || [],
        scores: langProgress.scores || {},
        drafts: typeof firstCode === 'string'
          ? { ...(langProgress.drafts || {}), [String(currentLevelNum)]: firstCode }
          : (langProgress.drafts || {}),
        exerciseStates: {
          ...(langProgress.exerciseStates || {}),
          [String(currentLevelNum)]: nextExState,
        },
        capstoneSubmissions: langProgress.capstoneSubmissions || {},
      };
      persistLangState(nextRecord);
    },
    [activeLevel, currentLevelNum, maxUnlockedLevel, langProgress, persistLangState]
  );

  const handleRevealExplanation = useCallback(
    (levelNum = currentLevelNum) => {
      if (levelNum > maxUnlockedLevel) return;
      const viewed = new Set(langProgress.explanationViewedLevels || []);
      if (viewed.has(levelNum)) return;
      viewed.add(levelNum);
      const nextRecord = {
        ...langProgress,
        completedLevels: langProgress.completedLevels || [],
        quickPassedLevels: langProgress.quickPassedLevels || [],
        explanationViewedLevels: Array.from(viewed).sort((a, b) => a - b),
        quickTestFailedLevels: langProgress.quickTestFailedLevels || [],
        scores: langProgress.scores || {},
        drafts: langProgress.drafts || {},
        exerciseStates: langProgress.exerciseStates || {},
        capstoneSubmissions: langProgress.capstoneSubmissions || {},
      };
      persistLangState(nextRecord);
    },
    [currentLevelNum, maxUnlockedLevel, langProgress, persistLangState]
  );

  const handleSubmitQuickBlindTest = useCallback(
    (submission) => {
      if (currentLevelNum > maxUnlockedLevel) return null;
      const prevCompleted = new Set(langProgress.completedLevels || []);
      const prevViewed = new Set(langProgress.explanationViewedLevels || []);
      const prevFailed = new Set(langProgress.quickTestFailedLevels || []);
      if (prevCompleted.has(currentLevelNum) || prevViewed.has(currentLevelNum) || prevFailed.has(currentLevelNum)) {
        return null;
      }

      const res = gradeQuickBlindTest(selectedId, activeLevel, submission, locale);
      const prevQuickPassed = new Set(langProgress.quickPassedLevels || []);

      if (res.passed) {
        prevCompleted.add(currentLevelNum);
        prevQuickPassed.add(currentLevelNum);
        setLockNotice('');
      } else {
        prevFailed.add(currentLevelNum);
        prevViewed.add(currentLevelNum);
      }

      const nextXp = (progressData?.meta?.xp || 0) + (res.passed ? (activeLevel.isExam ? 60 : 25) : 0);

      const completedArr = Array.from(prevCompleted).sort((a, b) => a - b);
      const nextRecord = {
        ...langProgress,
        completedLevels: completedArr,
        quickPassedLevels: Array.from(prevQuickPassed).sort((a, b) => a - b),
        explanationViewedLevels: Array.from(prevViewed).sort((a, b) => a - b),
        quickTestFailedLevels: Array.from(prevFailed).sort((a, b) => a - b),
        scores: {
          ...(langProgress.scores || {}),
          [String(currentLevelNum)]: Math.max(
            langProgress.scores?.[String(currentLevelNum)] || 0,
            res.score
          ),
        },
        drafts: langProgress.drafts || {},
        exerciseStates: langProgress.exerciseStates || {},
        capstoneSubmissions: langProgress.capstoneSubmissions || {},
      };
      persistLangState(nextRecord, { xp: nextXp });
      if (res.passed) {
        checkAndIssueCertificate(completedArr, nextXp);
      }
      return res;
    },
    [currentLevelNum, maxUnlockedLevel, langProgress, selectedId, activeLevel, locale, progressData?.meta?.xp, persistLangState, checkAndIssueCertificate]
  );

  const handleGradeFullLevel = useCallback(() => {
    if (currentLevelNum > maxUnlockedLevel) {
      setLockNotice(
        isEn
          ? `Level ${currentLevelNum} is locked for solving. Complete levels up to ${maxUnlockedLevel} first.`
          : `المستوى ${currentLevelNum} مقفل للحل. يمكنك الاطلاع على محتوياته فقط، ولا يمكنك حله حتى تجتاز المستويات من ${maxUnlockedLevel} إلى ${currentLevelNum - 1}.`
      );
      return;
    }
    const res = gradeFullLevel(selectedId, activeLevel, currentExerciseState, locale);
    setGradeResult(res);

    const prevCompleted = new Set(langProgress.completedLevels || []);
    const wasAlreadyDone = prevCompleted.has(currentLevelNum);
    if (res.passed) {
      prevCompleted.add(currentLevelNum);
      setLockNotice('');
    }
    const nextXp = (progressData?.meta?.xp || 0) + (res.passed && !wasAlreadyDone ? (activeLevel.isExam ? 60 : 25) : 0);

    const completedArr = Array.from(prevCompleted).sort((a, b) => a - b);
    const nextRecord = {
      ...langProgress,
      completedLevels: completedArr,
      quickPassedLevels: langProgress.quickPassedLevels || [],
      explanationViewedLevels: langProgress.explanationViewedLevels || [],
      quickTestFailedLevels: langProgress.quickTestFailedLevels || [],
      scores: {
        ...(langProgress.scores || {}),
        [String(currentLevelNum)]: Math.max(
          langProgress.scores?.[String(currentLevelNum)] || 0,
          res.score
        ),
      },
      drafts: langProgress.drafts || {},
      exerciseStates: {
        ...(langProgress.exerciseStates || {}),
        [String(currentLevelNum)]: currentExerciseState,
      },
      capstoneSubmissions: langProgress.capstoneSubmissions || {},
    };
    persistLangState(nextRecord, { xp: nextXp });
    if (res.passed) {
      checkAndIssueCertificate(completedArr, nextXp);
    }
  }, [selectedId, activeLevel, currentExerciseState, locale, langProgress, currentLevelNum, maxUnlockedLevel, isEn, progressData?.meta?.xp, persistLangState, checkAndIssueCertificate]);

  const handleSelectLevel = useCallback(
    (num) => {
      const clamped = Math.max(1, Math.min(curriculumSummary.totalLevels, Math.floor(Number(num) || 1)));
      const isLocked = clamped > maxUnlockedLevel;
      if (isLocked) {
        setLockNotice(
          isEn
            ? `Preview Mode — Level ${clamped} content is visible, but solving is locked until levels ${maxUnlockedLevel}–${clamped - 1} are completed.`
            : `وضع المعاينة فقط — يمكنك تصفح محتويات المستوى ${clamped} كاملة، لكن الحل والتصحيح مقفلان حتى تجتاز المستويات من ${maxUnlockedLevel} إلى ${clamped - 1}.`
        );
      } else {
        setLockNotice('');
      }
      setGradeResult(null);
      setCurrentLevelNum(clamped);
      persistLangState(
        {
          ...langProgress,
          completedLevels: langProgress.completedLevels || [],
          quickPassedLevels: langProgress.quickPassedLevels || [],
          explanationViewedLevels: langProgress.explanationViewedLevels || [],
          quickTestFailedLevels: langProgress.quickTestFailedLevels || [],
          scores: langProgress.scores || {},
          drafts: langProgress.drafts || {},
          exerciseStates: langProgress.exerciseStates || {},
          capstoneSubmissions: langProgress.capstoneSubmissions || {},
        },
        { lastLevelByLang: { [selectedId]: clamped <= maxUnlockedLevel ? clamped : maxUnlockedLevel } }
      );
    },
    [curriculumSummary.totalLevels, langProgress, isEn, maxUnlockedLevel, persistLangState, selectedId]
  );

  const handleSaveCapstoneSubmission = useCallback(
    (project, res) => {
      const prevSub = langProgress.capstoneSubmissions?.[project.id];
      const nextXp = (progressData?.meta?.xp || 0) + (res.passed && !prevSub?.passed ? 150 : 0);
      const nextRecord = {
        ...langProgress,
        completedLevels: langProgress.completedLevels || [],
        quickPassedLevels: langProgress.quickPassedLevels || [],
        explanationViewedLevels: langProgress.explanationViewedLevels || [],
        quickTestFailedLevels: langProgress.quickTestFailedLevels || [],
        scores: langProgress.scores || {},
        drafts: langProgress.drafts || {},
        exerciseStates: langProgress.exerciseStates || {},
        capstoneSubmissions: {
          ...(langProgress.capstoneSubmissions || {}),
          [project.id]: res,
        },
      };
      persistLangState(nextRecord, { xp: nextXp });
    },
    [langProgress, progressData?.meta?.xp, persistLangState]
  );

  const handleCopyText = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1600);
    } catch {}
  };

  const handleInsertIntoIde = (code) => {
    if (!code || !onInsertCodeIntoEditor) return;
    onInsertCodeIntoEditor(code, currentLangMeta);
    onClose?.();
  };

  const completedSet = useMemo(
    () => new Set(langProgress.completedLevels || []),
    [langProgress.completedLevels]
  );
  const quickPassedSet = useMemo(
    () => new Set(langProgress.quickPassedLevels || []),
    [langProgress.quickPassedLevels]
  );
  const explanationViewedSet = useMemo(
    () => new Set(langProgress.explanationViewedLevels || []),
    [langProgress.explanationViewedLevels]
  );
  const quickTestFailedSet = useMemo(
    () => new Set(langProgress.quickTestFailedLevels || []),
    [langProgress.quickTestFailedLevels]
  );
  const completionPct = Math.round(
    (completedSet.size / Math.max(1, curriculumSummary.totalLevels)) * 100
  );

  if (!open) return null;

  return (
    <div
      dir={dir}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 ${
        isFullscreen ? 'p-0' : 'p-2.5 sm:p-3'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={t('langRefModalTitle')}
      onClick={onClose}
    >
      <div
        data-testid="language-reference-modal"
        className={`w-full min-w-0 flex flex-col bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden ${
          isFullscreen
            ? 'h-[100dvh] rounded-none border-0'
            : 'max-h-[88dvh] sm:h-[93vh] sm:max-w-6xl rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('langRefModalTitle')}
              </h2>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="truncate">{t('langRefModalSubtitle', allLangOptions.length)}</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
                  <Database className="w-3 h-3" />
                  <span>
                    {currentUser
                      ? isEn
                        ? 'Synced with Firebase'
                        : 'متزامن مع Firebase'
                      : isEn
                        ? 'Saved in Local DB'
                        : 'محفوظ في قاعدة البيانات المحلية'}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenAddCustomLang && (
              <button
                type="button"
                onClick={() => onOpenAddCustomLang()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Add Language' : 'إضافة لغة'}</span>
              </button>
            )}
            {completionPct >= 100 && currentUser && curriculumSummary.totalLevels > 0 && (
              <button
                type="button"
                onClick={() => checkAndIssueCertificate(langProgress.completedLevels || [], progressData?.meta?.xp || 0)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEn ? 'Claim Certificate' : 'عرض الشهادة'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenLeaderboard?.()}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold transition-colors"
              title={isEn ? 'View Programmer Rankings' : 'ترتيب المتصدرين في المستويات'}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>{progressData?.meta?.xp || 0} XP · {isEn ? 'Rankings' : 'المتصدرين'}</span>
            </button>

            <div className="relative hidden sm:flex items-center w-52 md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('langRefSearchPlaceholder')}
                className="w-full ps-8 pe-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute end-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? (isEn ? 'Windowed' : 'تصغير') : isEn ? 'Fullscreen' : 'ملء الشاشة'}
              className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              data-testid="langref-close-btn"
              onClick={onClose}
              aria-label={t('closeAria')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-500 hover:text-white text-xs font-bold transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Exit' : 'خروج'}</span>
            </button>
          </div>
        </div>

        {/* Category Strip + Mobile Search */}
        <div className="shrink-0 px-3 sm:px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
          <div className="sm:hidden relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('langRefSearchPlaceholder')}
              className="w-full ps-8 pe-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CATEGORY_IDS.map((catId) => (
              <button
                key={catId}
                type="button"
                onClick={() => setCatFilter(catId)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  catFilter === catId
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-slate-700'
                }`}
              >
                {dict.langCategories[catId]}
              </button>
            ))}
          </div>
        </div>

        {/* Body: Sidebar + Encyclopedia / Interactive Curriculum */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Mobile Language List / Content Switcher */}
          <div className="md:hidden shrink-0 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobilePane('list')}
              className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold ${
                mobilePane === 'list'
                  ? 'bg-sky-600 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
              }`}
            >
              {isEn ? `All Languages (${filteredLangs.length})` : `قائمة اللغات (${filteredLangs.length})`}
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('content')}
              className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold truncate ${
                mobilePane === 'content'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
              }`}
            >
              {currentLangMeta.label}
            </button>
          </div>

          {/* Left Languages List Sidebar */}
          <div
            className={`${
              mobilePane === 'list' ? 'flex flex-1 md:flex-none' : 'hidden md:flex'
            } md:w-72 shrink-0 md:border-e border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b1120] p-2 flex-col gap-1 overflow-y-auto sidebar-scroll`}
          >
            {filteredLangs.map((lang) => {
              const isSelected = lang.id === selectedId;
              const doneCount = progressData?.byLang?.[lang.id]?.completedLevels?.length || 0;
              return (
                <button
                  key={lang.id}
                  type="button"
                  data-testid={`lang-ref-item-${lang.id}`}
                  onClick={() => {
                    setSelectedId(lang.id);
                    setMobilePane('content');
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-start text-xs font-medium transition-colors shrink-0 ${
                    isSelected
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <LanguageIcon lang={lang.id} size={18} />
                    <span className="truncate font-semibold" dir="ltr">
                      {lang.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {doneCount > 0 && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isSelected ? 'bg-emerald-400/25 text-white' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        ✓{doneCount}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                      dir="ltr"
                    >
                      .{lang.ext}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Pane */}
          <div
            className={`${
              mobilePane === 'content' ? 'flex' : 'hidden md:flex'
            } flex-1 min-h-0 flex-col overflow-hidden bg-white dark:bg-[#0f172a]`}
          >
            {/* Sub-header Navigation Tabs */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('encyclopedia')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeTab === 'encyclopedia'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Encyclopedia' : 'الشرح الشامل'}</span>
                </button>
                {!currentLangMeta?.isCustom && (
                  <button
                    type="button"
                    data-testid="tab-w3-book"
                    onClick={() => setActiveTab('book')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      activeTab === 'book'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700'
                    }`}
                  >
                    <BookOpenCheck className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Complete Book (100+ Pages)' : 'الكتاب الكامل (+100 صفحة)'}</span>
                  </button>
                )}
                <button
                  type="button"
                  data-testid="tab-levels-mastery"
                  onClick={() => setActiveTab('levels')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeTab === 'levels'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>
                    {isEn
                      ? `Levels & Exams (${curriculumSummary.totalLevels})`
                      : `المستويات والاختبارات (${curriculumSummary.totalLevels})`}
                  </span>
                </button>
                {!currentLangMeta?.isCustom && (
                  <button
                    type="button"
                    data-testid="tab-capstones"
                    onClick={() => setActiveTab('capstones')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      activeTab === 'capstones'
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700'
                    }`}
                  >
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>{isEn ? '3 Real Capstones' : '3 مشاريع حقيقية'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span>
                  {completedSet.size} / {curriculumSummary.totalLevels}
                </span>
                <div className="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${curriculumSummary.totalLevels > 0 ? completionPct : 0}%` }}
                  />
                </div>
                <span>{curriculumSummary.totalLevels > 0 ? completionPct : 0}%</span>
              </div>
            </div>

            {/* Tab Content Area */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
              {activeTab === 'encyclopedia' && currentLangMeta && langRef && (() => {
                const dq = detailQuery.trim().toLowerCase();
                const matchesQuery = (...parts) => {
                  if (!dq) return true;
                  return parts
                    .flat(Infinity)
                    .filter(Boolean)
                    .some((p) => String(p).toLowerCase().includes(dq));
                };
                const showSec = (id) => sectionFilter === 'all' || sectionFilter === id;

                const sectionPills = [
                  { id: 'all', ar: 'كل التفاصيل', en: 'All Details' },
                  { id: 'specs', ar: 'المواصفات والتاريخ', en: 'Specs & Identity' },
                  { id: 'types', ar: 'الأنواع والنطاق والفراغ', en: 'Types, Scope & Falsy' },
                  { id: 'operators', ar: 'المعاملات والهروب', en: 'Operators & Escapes' },
                  { id: 'flow', ar: 'التحكم والدوال والـ OOP', en: 'Flow, Functions & OOP' },
                  { id: 'stdlib', ar: 'المكتبة القياسية والدوال', en: 'Stdlib & Built-ins' },
                  { id: 'errors', ar: 'الأخطاء والتزامن', en: 'Errors & Concurrency' },
                  { id: 'quirks', ar: 'الحيل الخفية والأخطاء الشائعة', en: 'Gotchas & Edge Cases' },
                  { id: 'tooling', ar: 'المكتبات والأمان والأداء', en: 'Libraries, Security & Tools' },
                  { id: 'examples', ar: 'الكلمات المحجوزة والأمثلة', en: 'Keywords & Examples' },
                ];

                const specLabels = [
                  ['creator', isEn ? 'Creator / Org' : 'المبتكر / الجهة'],
                  ['year', isEn ? 'Release / Version' : 'سنة الظهور / الإصدار'],
                  ['typing', isEn ? 'Type System' : 'نظام الأنواع'],
                  ['memory', isEn ? 'Memory Model' : 'إدارة الذاكرة'],
                  ['execution', isEn ? 'Execution Model' : 'آلية التنفيذ'],
                  ['caseSensitive', isEn ? 'Case Sensitivity' : 'حساسية حالة الأحرف'],
                  ['comments', isEn ? 'Comment Syntax' : 'صيغ التعليقات'],
                  ['terminator', isEn ? 'Statements / Delimiters' : 'نهاية الأسطر والفواصل'],
                  ['entryPoint', isEn ? 'Entry Point' : 'نقطة البداية'],
                  ['packageManager', isEn ? 'Package Manager' : 'مدير الحزم والمستودع'],
                  ['configFiles', isEn ? 'Config Files' : 'ملفات الإعداد والتهيئة'],
                  ['encoding', isEn ? 'Encoding & Strings' : 'الترميز والملفات'],
                ];

                return (
                <>
                  {/* Language Header Card */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                          <LanguageIcon lang={currentLangMeta.id} size={28} />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100" dir="ltr">
                              {currentLangMeta.label}
                            </h3>
                            <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-xs font-mono font-medium" dir="ltr">
                              .{currentLangMeta.ext}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-medium">
                              {langRef.paradigm}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-xs font-semibold">
                              {langRef.totalLevels} {isEn ? 'Levels' : 'مستوى تدريبي'}
                            </span>
                            {currentLangMeta.isCustom && (
                              <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-semibold">
                                {isEn
                                  ? `By ${currentLangMeta.creatorName || 'Community'}`
                                  : `بواسطة ${currentLangMeta.creatorName || 'المجتمع'}`}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                            {langRef.desc}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                            {langRef.overview}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {currentLangMeta.isCustom &&
                          (currentLangMeta.creatorId === currentCreatorId || currentUser?.isAdmin) &&
                          onEditCustomLang && (
                            <button
                              type="button"
                              onClick={() => onEditCustomLang(currentLangMeta)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-300 text-xs font-semibold transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Edit Language' : 'تعديل اللغة / القاموس'}</span>
                            </button>
                          )}
                        {curriculumSummary.totalLevels > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('levels')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
                          >
                            <GraduationCap className="w-4 h-4" />
                            <span>{isEn ? 'Start Practice Levels' : 'ابدأ حل المستويات'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {currentLangMeta.isCustom && !langRef.hasCustomDictionary && (
                      <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/5 px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          {isEn
                            ? 'This community language was published without a custom dictionary (dictionaries are optional).'
                            : 'نُشرت هذه اللغة من المجتمع بدون قاموس مخصص حتى الآن (إضافة القاموس اختيارية).'}
                        </span>
                        {(currentLangMeta.creatorId === currentCreatorId || currentUser?.isAdmin) && onEditCustomLang && (
                          <button
                            type="button"
                            onClick={() => onEditCustomLang(currentLangMeta)}
                            className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold"
                          >
                            {isEn ? 'Add Dictionary Now' : 'إضافة قاموس الآن'}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Section Switcher & In-Language Detail Filter */}
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-2 pointer-events-none" />
                        <input
                          type="text"
                          value={detailQuery}
                          onChange={(e) => setDetailQuery(e.target.value)}
                          placeholder={
                            isEn
                              ? 'Search inside this language details (e.g. null, memory, async, escape, regex)...'
                              : 'ابحث داخل كل تفاصيل هذه اللغة (مثال: الذاكرة، الفواصل، null، الأخطاء، التزامن...)'
                          }
                          className="w-full ps-8 pe-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                        />
                        {detailQuery && (
                          <button
                            type="button"
                            onClick={() => setDetailQuery('')}
                            className="absolute end-2 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {!currentLangMeta.isCustom && (
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                          {sectionPills.map((sp) => (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => setSectionFilter(sp.id)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                                sectionFilter === sp.id
                                  ? 'bg-sky-600 text-white'
                                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-slate-700'
                              }`}
                            >
                              {isEn ? sp.en : sp.ar}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 1. Technical Specs & History (Big & Small) */}
                  {showSec('specs') && langRef.specs && matchesQuery(Object.values(langRef.specs)) && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-sky-500" />
                        <span>{isEn ? 'Full Technical Specifications & Anatomy' : 'الهوية والمواصفات الفنية الدقيقة (كل صغيرة وكبيرة)'}</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {specLabels.map(([field, titleText]) => {
                          const val = langRef.specs?.[field];
                          if (!val || (dq && !matchesQuery(titleText, val))) return null;
                          return (
                            <div
                              key={field}
                              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-1"
                            >
                              <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                                {titleText}
                              </div>
                              <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                                {val}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Use Cases & Features */}
                  {showSec('specs') && (langRef.features?.length > 0 || langRef.useCases?.length > 0) && matchesQuery(langRef.features, langRef.useCases) && (
                    <div className={`grid grid-cols-1 ${langRef.useCases?.length > 0 ? 'lg:grid-cols-2' : ''} gap-4`}>
                      {langRef.features?.length > 0 && (
                        <div className="space-y-2.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                            <span>{t('langRefFeaturesHeading')}</span>
                          </h4>
                          <div className="space-y-2">
                            {langRef.features.map((feat, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs text-slate-800 dark:text-slate-200"
                              >
                                <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {langRef.useCases?.length > 0 && (
                        <div className="space-y-2.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{isEn ? 'Practical Use Cases' : 'أهم الاستخدامات والمجالات العملية'}</span>
                          </h4>
                          <div className="space-y-2">
                            {langRef.useCases.map((uc, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs text-slate-800 dark:text-slate-200"
                              >
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                                <span>{uc}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. Data Types, Composites, Falsy/Null & Scoping Rules */}
                  {showSec('types') && langRef.dataTypes && matchesQuery(
                    langRef.dataTypes.primitives?.map((p) => [p.name, p.syntax, p.detail, p.example]),
                    langRef.dataTypes.composites?.map((c) => [c.name, c.syntax, c.detail, c.example]),
                    langRef.dataTypes.falsyValues,
                    langRef.dataTypes.scopingRules
                  ) && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Braces className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{isEn ? 'Data Types, Mutability, Null/Falsy & Scope' : 'أنواع البيانات، التعديل، القيم الفارغة، وقواعد النطاق'}</span>
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {[...(langRef.dataTypes.primitives || []), ...(langRef.dataTypes.composites || [])]
                          .filter((item) => !dq || matchesQuery(item.name, item.syntax, item.detail, item.example))
                          .map((item, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400" dir="ltr">
                                  {item.name}
                                </span>
                                <code className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate max-w-[60%]" dir="ltr">
                                  {item.syntax}
                                </code>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.detail}</p>
                              {item.example && (
                                <pre dir="ltr" className="p-2 rounded-lg bg-[#0d1117] text-slate-200 font-mono text-[11px] overflow-x-auto m-0">
                                  {item.example}
                                </pre>
                              )}
                            </div>
                          ))}
                      </div>

                      {langRef.dataTypes.falsyValues && (
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                          <div className="font-bold text-amber-600 dark:text-amber-400">
                            {isEn ? 'Truthy / Falsy & Null Equality Rules' : 'قواعد Truthy / Falsy والمقارنة الدقيقة'}
                          </div>
                          <p className="leading-relaxed">{langRef.dataTypes.falsyValues}</p>
                        </div>
                      )}

                      {langRef.dataTypes.scopingRules && (
                        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                          <div className="font-bold text-indigo-600 dark:text-indigo-400">
                            {isEn ? 'Variable Scope, Hoisting & Mutability' : 'قواعد النطاق (Scope) والتعديل والوصول'}
                          </div>
                          <p className="leading-relaxed">{langRef.dataTypes.scopingRules}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. Operators & Escape Sequences */}
                  {showSec('operators') && langRef.operators?.length > 0 && matchesQuery(
                    langRef.operators.map((g) => [g.group, g.items?.map((i) => [i.symbol, i.name, i.detail, i.example])])
                  ) && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <FileCode2 className="w-3.5 h-3.5 text-amber-500" />
                        <span>{isEn ? 'Operators, Symbols & Escape Sequences' : 'جميع المعاملات والرموز وتسلسلات الهروب'}</span>
                      </h4>
                      {langRef.operators.map((grp, gIdx) => (
                        <div key={gIdx} className="space-y-2">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">{grp.group}</div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {grp.items?.map((op, oIdx) => (
                              <div
                                key={oIdx}
                                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 p-3 space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{op.name}</span>
                                  <code className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[11px] font-bold" dir="ltr">
                                    {op.symbol}
                                  </code>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300">{op.detail}</p>
                                {op.example && (
                                  <pre dir="ltr" className="p-2 rounded-lg bg-[#0d1117] text-slate-200 font-mono text-[11px] overflow-x-auto m-0">
                                    {op.example}
                                  </pre>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 4. Control Flow & Functions / OOP / Modules */}
                  {showSec('flow') && (langRef.controlFlow?.length > 0 || langRef.functionsAndOop?.length > 0) && matchesQuery(langRef.controlFlow, langRef.functionsAndOop) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {langRef.controlFlow?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <GitBranch className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{isEn ? 'Control Flow, Loops & Patterns' : 'بُنى التحكم والحلقات وتدفق التنفيذ'}</span>
                          </h4>
                          <div className="space-y-2">
                            {langRef.controlFlow.map((item, idx) => (
                              <div
                                key={idx}
                                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                              >
                                {item}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {langRef.functionsAndOop?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-violet-500" />
                            <span>{isEn ? 'Functions, Closures, OOP & Modules' : 'الدوال والإغلاق والكائنات والوحدات'}</span>
                          </h4>
                          <div className="space-y-2">
                            {langRef.functionsAndOop.map((item, idx) => (
                              <div
                                key={idx}
                                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                              >
                                {item}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 5. Standard Library Categories + Built-in Functions */}
                  {showSec('stdlib') && (langRef.functions?.length > 0 || langRef.stdlibCategories?.length > 0) && matchesQuery(
                    langRef.functions?.map((f) => [f.name, f.signature, f.desc, f.example]),
                    langRef.stdlibCategories?.map((c) => [c.category, c.items?.map((i) => [i.name, i.desc, i.example])])
                  ) && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5 text-violet-500" />
                        <span>{isEn ? 'Standard Library & Core Built-in Functions' : 'المكتبة القياسية والدوال الأساسية بالتفصيل'}</span>
                      </h4>

                      {langRef.stdlibCategories?.map((catBlock, cIdx) => (
                        <div key={cIdx} className="space-y-2">
                          <div className="text-xs font-bold text-violet-600 dark:text-violet-400">{catBlock.category}</div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {catBlock.items?.map((item, iIdx) => (
                              <div
                                key={iIdx}
                                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-3 space-y-1.5"
                              >
                                <div className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400" dir="ltr">
                                  {item.name}
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                                {item.example && (
                                  <pre dir="ltr" className="p-2 rounded-lg bg-[#0d1117] text-slate-200 font-mono text-[11px] overflow-x-auto m-0">
                                    {item.example}
                                  </pre>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {langRef.functions?.map((fn, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400" dir="ltr">
                                {fn.name}
                              </span>
                              <code className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate max-w-[60%]" dir="ltr">
                                {fn.signature}
                              </code>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{fn.desc}</p>
                            <pre dir="ltr" className="p-2 rounded-lg bg-[#0d1117] text-slate-200 font-mono text-[11px] overflow-x-auto m-0">
                              {fn.example}
                            </pre>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 6. Invocation, Imports, Errors & Concurrency */}
                  {showSec('errors') && (langRef.invocation || langRef.errorAndConcurrency?.length > 0) && matchesQuery(langRef.invocation, langRef.errorAndConcurrency) && (
                    <div className="space-y-3">
                      {langRef.invocation && (
                        <div className="space-y-2.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Terminal className="w-3.5 h-3.5 text-amber-500" />
                            <span>{isEn ? 'Importing, Calling & Running' : 'الاستدعاء والتضمين وطرق التشغيل'}</span>
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-900/60 space-y-1.5">
                              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                {isEn ? 'Import / Include' : 'الاستيراد والتضمين (Import)'}
                              </div>
                              <pre dir="ltr" className="p-2 rounded-lg bg-[#0d1117] text-slate-200 font-mono text-[11px] whitespace-pre-wrap m-0">
                                {langRef.invocation.importSyntax}
                              </pre>
                            </div>
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-900/60 space-y-1.5">
                              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                {isEn ? 'Function / API Call' : 'استدعاء الدوال (Calling)'}
                              </div>
                              <pre dir="ltr" className="p-2 rounded-lg bg-[#0d1117] text-slate-200 font-mono text-[11px] whitespace-pre-wrap m-0">
                                {langRef.invocation.callSyntax}
                              </pre>
                            </div>
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-900/60 space-y-1.5">
                              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                {isEn ? 'Run / Compile' : 'أمر التشغيل / التجميع'}
                              </div>
                              <pre dir="ltr" className="p-2 rounded-lg bg-[#0d1117] text-slate-200 font-mono text-[11px] whitespace-pre-wrap m-0">
                                {langRef.invocation.runSyntax}
                              </pre>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2">
                            {langRef.invocation.notes}
                          </p>
                        </div>
                      )}

                      {langRef.errorAndConcurrency?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Terminal className="w-3.5 h-3.5 text-rose-500" />
                            <span>{isEn ? 'Error Handling, Debugging & Concurrency' : 'إدارة الأخطاء، التصحيح، والتزامن والذاكرة'}</span>
                          </h4>
                          <div className="space-y-2">
                            {langRef.errorAndConcurrency.map((item, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                              >
                                {item}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 7. Subtle Quirks, Edge Cases & Common Traps (Big & Small) */}
                  {showSec('quirks') && langRef.quirksAndGotchas?.length > 0 && matchesQuery(
                    langRef.quirksAndGotchas.map((q) => [q.title, q.detail, q.wrongExample, q.rightExample])
                  ) && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                        <span>{isEn ? 'Subtle Quirks, Traps & Edge Cases (Every Detail)' : 'الحيل الخفية، الفخاخ، والأخطاء الشائعة الدقيقة'}</span>
                      </h4>
                      <div className="space-y-2.5">
                        {langRef.quirksAndGotchas
                          .filter((q) => !dq || matchesQuery(q.title, q.detail, q.wrongExample, q.rightExample))
                          .map((q, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3.5 space-y-2"
                            >
                              <div className="text-xs font-bold text-rose-600 dark:text-rose-400">{q.title}</div>
                              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{q.detail}</p>
                              {(q.wrongExample || q.rightExample) && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {q.wrongExample && (
                                    <div className="rounded-lg border border-rose-500/30 bg-[#0d1117] p-2">
                                      <div className="text-[10px] font-bold text-rose-400 mb-1">
                                        {isEn ? '✗ Trap / Wrong' : '✗ خطأ شائع / فخ'}
                                      </div>
                                      <pre dir="ltr" className="m-0 font-mono text-[11px] text-rose-200 whitespace-pre-wrap">
                                        {q.wrongExample}
                                      </pre>
                                    </div>
                                  )}
                                  {q.rightExample && (
                                    <div className="rounded-lg border border-emerald-500/30 bg-[#0d1117] p-2">
                                      <div className="text-[10px] font-bold text-emerald-400 mb-1">
                                        {isEn ? '✓ Correct / Best Practice' : '✓ الحل الصحيح'}
                                      </div>
                                      <pre dir="ltr" className="m-0 font-mono text-[11px] text-emerald-200 whitespace-pre-wrap">
                                        {q.rightExample}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* 8. Libraries, Security, Performance & Tooling */}
                  {showSec('tooling') && (langRef.libraries?.length > 0 || langRef.toolingAndSecurity?.length > 0) && matchesQuery(langRef.libraries, langRef.toolingAndSecurity) && (
                    <div className="space-y-4">
                      {langRef.libraries?.length > 0 && (
                        <div className="space-y-2.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Library className="w-3.5 h-3.5 text-cyan-500" />
                            <span>{isEn ? 'Popular Libraries & Ecosystem' : 'أشهر المكتبات والأطر وأدوات البيئة'}</span>
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {langRef.libraries.map((lib, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 flex flex-col gap-1"
                              >
                                <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400" dir="ltr">
                                  {lib.name}
                                </span>
                                <span className="text-xs text-slate-600 dark:text-slate-300">{lib.role}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {langRef.toolingAndSecurity?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{isEn ? 'Tooling, Security & Performance Rules' : 'الأدوات، الفحص، الأمان، وأسرار الأداء'}</span>
                          </h4>
                          <div className="space-y-2">
                            {langRef.toolingAndSecurity.map((tip, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-2 p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                              >
                                <Wrench className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                <span>{tip}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 9. Complete Keywords & Progressive Examples */}
                  {showSec('examples') && (langRef.keywords?.length > 0 || langRef.examples?.length > 0) && matchesQuery(langRef.keywords, langRef.examples) && (
                    <div className="space-y-4">
                      {langRef.keywords?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {t('langRefKeywordsHeading')} ({langRef.keywords.length})
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {langRef.keywords.map((kw, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 font-mono text-xs text-sky-600 dark:text-sky-400"
                                dir="ltr"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {langRef.examples?.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {isEn ? 'Code Examples (Zero to Pro)' : 'أمثلة أكواد متدرجة (من الصفر إلى الاحتراف)'}
                          </h4>
                          <div className="space-y-3">
                            {langRef.examples.map((ex, idx) => {
                              const key = `ex-${idx}`;
                              return (
                                <div
                                  key={key}
                                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] overflow-hidden"
                                >
                                  <div className="px-4 py-2 border-b border-slate-800 bg-[#161b22] flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div className="flex items-center gap-2">
                                      <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold text-[11px]">
                                        {ex.level}
                                      </span>
                                      <span className="text-slate-200 font-medium">{ex.title}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleCopyText(ex.code, key)}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-sky-500 text-[11px] text-slate-200"
                                      >
                                        {copiedKey === key ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                        <span>{copiedKey === key ? t('copied') : t('sourceCopyBtn')}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleInsertIntoIde(ex.code)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-[11px] font-semibold text-white"
                                      >
                                        <Play className="w-3 h-3" />
                                        <span>{t('langRefInsertBtn')}</span>
                                      </button>
                                    </div>
                                  </div>
                                  <pre dir="ltr" className="m-0 p-3.5 font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto select-text">
                                    {ex.code}
                                  </pre>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {currentLangMeta.isCustom && langRef.example && (!langRef.examples || langRef.examples.length === 0) && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {isEn ? 'Starter Template' : 'قالب البداية'}
                      </h4>
                      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] overflow-hidden">
                        <div className="px-4 py-2 border-b border-slate-800 bg-[#161b22] flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-200 font-medium font-mono" dir="ltr">
                            main.{currentLangMeta.ext}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyText(langRef.example, 'custom-starter')}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-sky-500 text-[11px] text-slate-200"
                            >
                              {copiedKey === 'custom-starter' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedKey === 'custom-starter' ? t('copied') : t('sourceCopyBtn')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInsertIntoIde(langRef.example)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-[11px] font-semibold text-white"
                            >
                              <Play className="w-3 h-3" />
                              <span>{t('langRefInsertBtn')}</span>
                            </button>
                          </div>
                        </div>
                        <pre dir="ltr" className="m-0 p-3.5 font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto select-text">
                          {langRef.example}
                        </pre>
                      </div>
                    </div>
                  )}
                </>
                );
              })()}

              {activeTab === 'book' && (
                <W3BookView
                  langId={selectedId}
                  locale={locale}
                  onTryCode={handleInsertIntoIde}
                  onJumpToLevel={(lvNum) => {
                    setActiveTab('levels');
                    handleSelectLevel(lvNum);
                  }}
                />
              )}

              {activeTab === 'levels' && (
                currentLangMeta?.isCustom && curriculumSummary.totalLevels === 0 ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center space-y-3">
                    <GraduationCap className="w-10 h-10 text-emerald-500 mx-auto" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {isEn
                        ? 'No interactive levels added yet'
                        : 'لم يضف منشئ هذه اللغة مستويات بعد'}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                      {isEn
                        ? 'Adding levels and quizzes for community languages is completely optional.'
                        : 'إضافة المستويات والاختبارات للغات المجتمع اختيارية تماماً — يمكن للمنشئ إضافتها في أي وقت.'}
                    </p>
                    {(currentLangMeta.creatorId === currentCreatorId || currentUser?.isAdmin) && onEditCustomLang && (
                      <button
                        type="button"
                        onClick={() => onEditCustomLang(currentLangMeta)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isEn ? 'Add Levels to This Language' : 'إضافة مستويات لهذه اللغة'}</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <LevelsMasteryView
                    langId={selectedId}
                    langMeta={currentLangMeta}
                    locale={locale}
                    curriculumSummary={curriculumSummary}
                    allLevelSummaries={allLevelSummaries}
                    activeLevel={activeLevel}
                    currentLevelNum={currentLevelNum}
                    completedSet={completedSet}
                    quickPassedSet={quickPassedSet}
                    explanationViewedSet={explanationViewedSet}
                    quickTestFailedSet={quickTestFailedSet}
                    maxUnlockedLevel={maxUnlockedLevel}
                    exerciseState={currentExerciseState}
                    gradeResult={gradeResult}
                    lockNotice={lockNotice}
                    onSelectLevel={handleSelectLevel}
                    onUpdateExerciseState={handleUpdateExerciseState}
                    onGradeFullLevel={handleGradeFullLevel}
                    onRevealExplanation={handleRevealExplanation}
                    onSubmitQuickBlindTest={handleSubmitQuickBlindTest}
                    onInsertIntoIde={handleInsertIntoIde}
                  />
                )
              )}

              {activeTab === 'capstones' && (
                <CapstoneProjectsView
                  langId={selectedId}
                  langMeta={currentLangMeta}
                  locale={locale}
                  workspaceFiles={workspaceFiles}
                  capstoneSubmissions={langProgress.capstoneSubmissions || {}}
                  onStartCapstoneProject={(project, meta) => {
                    onStartCapstoneProject?.(project, meta);
                    onClose?.();
                  }}
                  onSaveCapstoneSubmission={handleSaveCapstoneSubmission}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
