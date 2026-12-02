'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  EyeOff,
  GitCompare,
  HelpCircle,
  LayoutGrid,
  List,
  ListChecks,
  Lock,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';
import { computeSmartDiff } from '../lib/smartDiffEngine';

export default function LevelsMasteryView({
  langId,
  langMeta,
  locale = 'ar',
  curriculumSummary,
  allLevelSummaries = [],
  activeLevel,
  currentLevelNum,
  completedSet,
  quickPassedSet = new Set(),
  explanationViewedSet = new Set(),
  quickTestFailedSet = new Set(),
  maxUnlockedLevel,
  exerciseState,
  gradeResult,
  lockNotice,
  onSelectLevel,
  onUpdateExerciseState,
  onGradeFullLevel,
  onRevealExplanation,
  onSubmitQuickBlindTest,
  onInsertIntoIde,
}) {
  const { t } = useI18n();
  const isEn = locale === 'en';

  const [levelWindowPage, setLevelWindowPage] = useState(0);
  const [navMode, setNavMode] = useState('paged'); // 'paged' | 'allGrid' | 'syllabus'
  const [syllabusQuery, setSyllabusQuery] = useState('');
  const [syllabusFilter, setSyllabusFilter] = useState('all'); // 'all' | 'unlocked' | 'completed' | 'exams'
  const [jumpInput, setJumpInput] = useState(String(currentLevelNum));
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showSmartDiff, setShowSmartDiff] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  // Quick Blind Test overlay state (no explanations, no examples, no hints, no solutions)
  const [blindTestOpen, setBlindTestOpen] = useState(false);
  const [blindMcqAnswers, setBlindMcqAnswers] = useState({});
  const [blindTfAnswers, setBlindTfAnswers] = useState({});
  const [blindResult, setBlindResult] = useState(null);

  useEffect(() => {
    setJumpInput(String(currentLevelNum));
    setLevelWindowPage(Math.floor((currentLevelNum - 1) / 30));
    setActiveDrillIdx(0);
    setShowHint(false);
    setShowSolution(false);
    setShowSmartDiff(false);
    setBlindTestOpen(false);
    setBlindMcqAnswers({});
    setBlindTfAnswers({});
    setBlindResult(null);
  }, [langId, currentLevelNum]);

  const pageSize = 30;
  const totalPages = Math.ceil(curriculumSummary.totalLevels / pageSize);
  const pageStart = levelWindowPage * pageSize + 1;
  const pageEnd = Math.min(curriculumSummary.totalLevels, pageStart + pageSize - 1);

  const visibleLevelNums = useMemo(() => {
    const arr = [];
    if (navMode === 'allGrid') {
      for (let i = 1; i <= curriculumSummary.totalLevels; i++) arr.push(i);
    } else {
      for (let i = pageStart; i <= pageEnd; i++) arr.push(i);
    }
    return arr;
  }, [navMode, pageStart, pageEnd, curriculumSummary.totalLevels]);

  const filteredSyllabus = useMemo(() => {
    const q = syllabusQuery.trim().toLowerCase();
    return allLevelSummaries.filter((item) => {
      if (syllabusFilter === 'completed' && !completedSet.has(item.levelNumber)) return false;
      if (syllabusFilter === 'unlocked' && item.levelNumber > maxUnlockedLevel) return false;
      if (syllabusFilter === 'exams' && !item.isExam) return false;
      if (!q) return true;
      return (
        String(item.levelNumber) === q ||
        item.title.toLowerCase().includes(q) ||
        String(item.syntaxTag || '').toLowerCase().includes(q) ||
        String(item.tierLabel || '').toLowerCase().includes(q)
      );
    });
  }, [allLevelSummaries, syllabusQuery, syllabusFilter, completedSet, maxUnlockedLevel]);

  const mcqAnswers = exerciseState?.mcqAnswers || {};
  const tfAnswers = exerciseState?.tfAnswers || {};
  const drillCodes = exerciseState?.drillCodes || {};

  const drills = activeLevel?.drills || [];
  const currentDrill = drills[activeDrillIdx] || drills[0];
  const currentDrillCode =
    typeof drillCodes[currentDrill?.id] === 'string'
      ? drillCodes[currentDrill.id]
      : currentDrill?.starter || '';

  const drillSmartDiff = useMemo(() => {
    if (!showSmartDiff || !currentDrill?.solution) return null;
    return computeSmartDiff(currentDrillCode, currentDrill.solution, locale);
  }, [showSmartDiff, currentDrillCode, currentDrill?.solution, locale]);

  const isLockedView = currentLevelNum > maxUnlockedLevel;
  const isCurrentDone = completedSet.has(currentLevelNum);
  const isQuickPassed = quickPassedSet.has(currentLevelNum);
  const hasViewedExplanation = explanationViewedSet.has(currentLevelNum);
  const hasFailedQuickTest = quickTestFailedSet.has(currentLevelNum);
  const canOpenNext = currentLevelNum < curriculumSummary.totalLevels && currentLevelNum + 1 <= maxUnlockedLevel;

  const blindTotalQuestions = (activeLevel?.mcq?.length || 0) + (activeLevel?.tf?.length || 0);
  const blindAnsweredCount =
    (activeLevel?.mcq || []).filter((q) => typeof blindMcqAnswers[q.id] === 'number').length +
    (activeLevel?.tf || []).filter((q) => typeof blindTfAnswers[q.id] === 'boolean').length;

  // Quick Blind Test eligibility: ONLY on current unlocked uncompleted level with quiz questions before viewing explanation
  const canTakeQuickBlindTest =
    blindTotalQuestions > 0 && !isLockedView && !isCurrentDone && !hasViewedExplanation && !hasFailedQuickTest;

  // Whether the full lesson content & exercises are currently revealed:
  // - Completed levels: always visible
  // - Locked future levels: visible in read-only preview mode!
  // - Levels with 0 blind questions (e.g. drill-only custom levels): always visible
  // - Current uncompleted level: visible once user chooses to view explanation (or after failing blind test)
  const isStudyContentVisible =
    blindTotalQuestions === 0 || isCurrentDone || isLockedView || hasViewedExplanation || hasFailedQuickTest;

  const setMcqPick = (qId, optionIdx) => {
    if (isLockedView) return;
    onUpdateExerciseState({
      ...exerciseState,
      mcqAnswers: { ...mcqAnswers, [qId]: optionIdx },
    });
  };

  const setTfPick = (qId, val) => {
    if (isLockedView) return;
    onUpdateExerciseState({
      ...exerciseState,
      tfAnswers: { ...tfAnswers, [qId]: val },
    });
  };

  const setDrillCode = (drillId, codeVal) => {
    if (isLockedView) return;
    onUpdateExerciseState({
      ...exerciseState,
      drillCodes: { ...drillCodes, [drillId]: codeVal },
    });
  };

  const handleCopy = async (txt, key) => {
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1500);
    } catch {}
  };

  const handleOpenBlindTest = () => {
    if (!canTakeQuickBlindTest) return;
    setBlindMcqAnswers({});
    setBlindTfAnswers({});
    setBlindResult(null);
    setBlindTestOpen(true);
  };

  const handleSubmitBlindTest = () => {
    if (!onSubmitQuickBlindTest || blindAnsweredCount < blindTotalQuestions) return;
    const res = onSubmitQuickBlindTest({
      mcqAnswers: blindMcqAnswers,
      tfAnswers: blindTfAnswers,
    });
    if (res) setBlindResult(res);
  };

  return (
    <div className="space-y-4">
      {/* Track Tiers Bar with Strict Lock Indicator */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {curriculumSummary.tiers.map((tier) => {
          const isCurrentTier = activeLevel.tier === tier.id;
          const isTierLocked = tier.from > maxUnlockedLevel;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => onSelectLevel(tier.from)}
              className={`p-2.5 rounded-xl border text-start transition-colors ${
                isCurrentTier
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : isTierLocked
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/30 text-slate-400 dark:text-slate-500 hover:border-sky-500'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-sky-500'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs font-bold">
                <span className="truncate">{tier.label}</span>
                {isTierLocked && <Lock className="w-3 h-3 shrink-0" />}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                {isEn ? `Levels ${tier.from}–${tier.to}` : `المستويات ${tier.from}–${tier.to}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Read-Only Preview Banner for Locked Future Levels */}
      {(isLockedView || lockNotice) && (
        <div
          data-testid="level-lock-notice"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-amber-800 dark:text-amber-200"
        >
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              {lockNotice ||
                (isEn
                  ? `Preview Mode — Level ${currentLevelNum} content is visible, but solving is locked until levels ${maxUnlockedLevel}–${currentLevelNum - 1} are completed.`
                  : `وضع المعاينة فقط — يمكنك مشاهدة محتويات المستوى ${currentLevelNum} كاملة، لكن الحل والتصحيح مقفلان حتى تجتاز المستويات من ${maxUnlockedLevel} إلى ${currentLevelNum - 1}.`)}
            </span>
          </div>
          {isLockedView && (
            <button
              type="button"
              onClick={() => onSelectLevel(maxUnlockedLevel)}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold shrink-0"
            >
              {isEn ? `Back to Level ${maxUnlockedLevel}` : `العودة لمستواي الحالي (${maxUnlockedLevel})`}
            </button>
          )}
        </div>
      )}

      {/* Level Navigator: Paged (30), Full Grid (All Levels), or Full Syllabus Index */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="nav-mode-paged"
              onClick={() => setNavMode('paged')}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                navMode === 'paged'
                  ? 'bg-sky-600 border-sky-500 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {isEn ? 'Pages (30)' : 'صفحات (30)'}
            </button>
            <button
              type="button"
              data-testid="nav-mode-all"
              onClick={() => setNavMode('allGrid')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                navMode === 'allGrid'
                  ? 'bg-sky-600 border-sky-500 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-3 h-3" />
              <span>
                {isEn
                  ? `All Levels (${curriculumSummary.totalLevels})`
                  : `كل المستويات (${curriculumSummary.totalLevels})`}
              </span>
            </button>
            <button
              type="button"
              data-testid="nav-mode-syllabus"
              onClick={() => setNavMode('syllabus')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                navMode === 'syllabus'
                  ? 'bg-sky-600 border-sky-500 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <List className="w-3 h-3" />
              <span>{isEn ? 'Full Syllabus Titles' : 'فهرس المستويات الكامل'}</span>
            </button>

            {navMode === 'paged' && (
              <div className="flex items-center gap-1 ms-1">
                <button
                  type="button"
                  disabled={levelWindowPage <= 0}
                  onClick={() => setLevelWindowPage((p) => Math.max(0, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
                  aria-label={isEn ? 'Previous group' : 'المجموعة السابقة'}
                >
                  <ChevronRight className={`w-3.5 h-3.5 ${isEn ? 'rotate-180' : ''}`} />
                </button>
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 px-1">
                  {pageStart}–{pageEnd} / {curriculumSummary.totalLevels}
                </span>
                <button
                  type="button"
                  disabled={levelWindowPage >= totalPages - 1}
                  onClick={() => setLevelWindowPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
                  aria-label={isEn ? 'Next group' : 'المجموعة التالية'}
                >
                  <ChevronLeft className={`w-3.5 h-3.5 ${isEn ? 'rotate-180' : ''}`} />
                </button>
              </div>
            )}

            <span className="hidden xl:inline-block text-[10px] text-amber-600 dark:text-amber-400 font-semibold ms-1">
              {isEn ? '★ = Cumulative Exam (Every 6th)' : '★ = اختبار تراكمي كل 6 مستويات'}
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = parseInt(jumpInput, 10);
              if (!Number.isNaN(parsed)) onSelectLevel(parsed);
            }}
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => onSelectLevel(maxUnlockedLevel)}
              className="text-[11px] text-slate-500 dark:text-slate-400 hover:underline"
              title={isEn ? 'Jump to current unlocked level' : 'الانتقال لأحدث مستوى مفتوح'}
            >
              {isEn ? 'Unlocked:' : 'المفتوح حالياً:'}{' '}
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">{maxUnlockedLevel}</strong>
            </button>
            <input
              type="number"
              min={1}
              max={curriculumSummary.totalLevels}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              className="w-16 px-2 py-1 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-[11px] font-medium hover:bg-sky-600"
            >
              {isEn ? 'Open' : 'فتح'}
            </button>
          </form>
        </div>

        {navMode === 'syllabus' ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-2 pointer-events-none" />
                <input
                  type="text"
                  value={syllabusQuery}
                  onChange={(e) => setSyllabusQuery(e.target.value)}
                  placeholder={
                    isEn
                      ? `Search all ${curriculumSummary.totalLevels} levels by number or topic...`
                      : `ابحث في كل المستويات (${curriculumSummary.totalLevels}) بالرقم أو اسم الدرس...`
                  }
                  className="w-full ps-8 pe-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                />
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                {[
                  { id: 'all', ar: `الكل (${curriculumSummary.totalLevels})`, en: `All (${curriculumSummary.totalLevels})` },
                  { id: 'unlocked', ar: 'المفتوحة', en: 'Unlocked' },
                  { id: 'completed', ar: 'المجتازة', en: 'Completed' },
                  { id: 'exams', ar: 'الاختبارات ★', en: 'Exams ★' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSyllabusFilter(f.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium ${
                      syllabusFilter === f.id
                        ? 'bg-sky-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isEn ? f.en : f.ar}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1 pe-1">
              {filteredSyllabus.map((item) => {
                const isCur = item.levelNumber === currentLevelNum;
                const isDone = completedSet.has(item.levelNumber);
                const isLocked = item.levelNumber > maxUnlockedLevel;
                return (
                  <button
                    key={item.levelNumber}
                    type="button"
                    data-testid={`syllabus-level-${item.levelNumber}`}
                    onClick={() => onSelectLevel(item.levelNumber)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-start text-xs transition-colors ${
                      isCur
                        ? 'bg-sky-600 border-sky-500 text-white'
                        : isDone
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-800 dark:text-slate-100 hover:border-emerald-500'
                          : isLocked
                            ? 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-sky-500'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-sky-500'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold shrink-0 w-9 text-center">
                        #{item.levelNumber}
                      </span>
                      {item.isExam && <span className="text-amber-400 shrink-0">★</span>}
                      <span className="truncate font-semibold">{item.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 text-[10px]">
                      {item.syntaxTag && (
                        <code
                          dir="ltr"
                          className={`hidden sm:inline px-1.5 py-0.5 rounded font-mono ${
                            isCur ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.syntaxTag}
                        </code>
                      )}
                      {isDone ? (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">
                          <Check className="w-3 h-3" />
                          <span>{isEn ? 'Done' : 'مجتاز'}</span>
                        </span>
                      ) : isLocked ? (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                          <Lock className="w-2.5 h-2.5" />
                          <span>{isEn ? 'Preview' : 'معاينة'}</span>
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold">
                          {isEn ? 'Active' : 'متاح'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div
            className={`grid grid-cols-5 sm:grid-cols-10 gap-1 ${
              navMode === 'allGrid' ? 'max-h-64 overflow-y-auto pe-1' : ''
            }`}
          >
            {visibleLevelNums.map((num) => {
              const isCur = num === currentLevelNum;
              const isDone = completedSet.has(num);
              const isLocked = num > maxUnlockedLevel;
              const isExamNum = num % 6 === 0;
              return (
                <button
                  key={num}
                  type="button"
                  data-testid={`level-btn-${num}`}
                  onClick={() => onSelectLevel(num)}
                  title={
                    isLocked
                      ? isEn
                        ? `Level ${num} — Click to preview content (Locked for solving)`
                        : `المستوى ${num} — انقر لمعاينة المحتوى (مقفل للحل)`
                      : isExamNum
                        ? isEn
                          ? `Cumulative Exam #${num / 6}`
                          : `الاختبار التراكمي #${num / 6}`
                        : undefined
                  }
                  className={`h-7 rounded-md font-mono text-[11px] font-semibold border transition-colors flex items-center justify-center gap-0.5 ${
                    isCur
                      ? 'bg-sky-600 border-sky-500 text-white shadow-sm'
                      : isDone
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:border-emerald-500'
                        : isLocked
                          ? 'bg-slate-100 dark:bg-slate-900/40 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-sky-500'
                          : isExamNum
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:border-amber-400'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-500'
                  }`}
                >
                  <span>{num}</span>
                  {isExamNum && <span className="text-[9px]">★</span>}
                  {isDone && !isCur && <Check className="w-2.5 h-2.5" />}
                  {isLocked && <Lock className="w-2.5 h-2.5 opacity-60" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Focused Single-Topic Lesson OR Blind Entry Gate OR Read-Only Preview Card */}
      <div
        className={`rounded-xl border p-4 space-y-3 ${
          activeLevel.isExam
            ? 'border-amber-500/40 bg-amber-500/5'
            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {activeLevel.isExam ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                <Sparkles className="w-3 h-3" />
                <span>{isEn ? `Cumulative Exam #${activeLevel.examNumber}` : `اختبار تراكمي #${activeLevel.examNumber}`}</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                {activeLevel.tierLabel}
              </span>
            )}
            {activeLevel.syntaxTag && (
              <code dir="ltr" className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                {activeLevel.syntaxTag}
              </code>
            )}
            {isLockedView && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                <Eye className="w-3 h-3" />
                <span>{isEn ? 'Read-Only Preview' : 'معاينة المحتوى فقط'}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {isQuickPassed && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5" />
                <span>{isEn ? 'Passed via Quick Blind Test' : 'اجتياز باختبار سريع بدون شرح'}</span>
              </span>
            )}
            {isCurrentDone && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <Award className="w-3.5 h-3.5" />
                <span>{isEn ? 'Completed' : 'تم الاجتياز'}</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
          {activeLevel.title}
        </h3>

        {/* Blind Gate: On current uncompleted level before seeing explanation, choose Quick Blind Test OR Reveal Explanation */}
        {!isStudyContentVisible ? (
          <div
            data-testid="blind-gate-card"
            className="rounded-xl border border-violet-500/35 bg-gradient-to-br from-violet-500/10 via-sky-500/5 to-emerald-500/10 p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                  {isEn
                    ? `Explanation is hidden for Level ${currentLevelNum} — Choose how to advance`
                    : `الشرح والأمثلة مخفيّة للمستوى ${currentLevelNum} — اختر طريقة اجتيازه`}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {isEn
                    ? `You cannot advance to Level ${currentLevelNum + 1} without solving this level. If you already know this topic, pass a Quick Blind Test with ZERO explanation, examples, or hints shown — OR open the full lesson explanation and solve all exercises.`
                    : `لا يمكنك الانتقال إلى المستوى ${currentLevelNum + 1} إلا بعد حل هذا المستوى. إذا كنت متمكناً من هذا الموضوع مسبقاً، يمكنك اجتياز «اختبار سريع بدون شرح» دون رؤية أي شرح أو أمثلة أو تلميحات — أو افتح الشرح والأمثلة لحل التدريبات الكاملة.`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                data-testid="start-quick-blind-test-btn"
                onClick={handleOpenBlindTest}
                className="flex flex-col items-start gap-1 p-3 rounded-xl border border-violet-500/50 bg-violet-600 hover:bg-violet-500 text-white text-start transition-colors shadow-sm"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Zap className="w-4 h-4" />
                  <span>
                    {isEn
                      ? `Quick Blind Test (Skip to Lv ${currentLevelNum + 1})`
                      : `اختبار سريع بدون شرح (انتقال للمستوى التالي)`}
                  </span>
                </div>
                <span className="text-[11px] text-violet-100 leading-snug">
                  {isEn
                    ? `${blindTotalQuestions} rapid questions · No explanation or hints · 1 attempt`
                    : `${blindTotalQuestions} أسئلة سريعة · بدون أي شرح أو أمثلة أو تلميح · محاولة واحدة`}
                </span>
              </button>

              <button
                type="button"
                data-testid="reveal-explanation-btn"
                onClick={() => onRevealExplanation?.(currentLevelNum)}
                className="flex flex-col items-start gap-1 p-3 rounded-xl border border-emerald-500/40 bg-white dark:bg-slate-900 hover:border-emerald-500 text-slate-900 dark:text-slate-100 text-start transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <BookOpen className="w-4 h-4" />
                  <span>
                    {isEn
                      ? 'Show Explanation & Full Practice'
                      : 'عرض الشرح والأمثلة والتدريب الكامل'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  {isEn
                    ? 'View full lesson, examples, hints & drills (disables Quick Blind Test)'
                    : 'اقرأ الشرح والأمثلة وحل التمارين الكاملة (يُلغي خيار الاختبار السريع)'}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {!isCurrentDone && !isLockedView && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-3 py-1.5 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {hasFailedQuickTest
                    ? (isEn
                      ? 'Quick Blind Test attempt used — complete all exercises below to unlock the next level.'
                      : 'تم استخدام محاولة الاختبار السريع — أكمل حل التدريبات الكاملة أدناه لفتح المستوى التالي.')
                    : (isEn
                      ? 'Explanation revealed — complete the full level exercises below to unlock the next level.'
                      : 'تم فتح الشرح — يجب حل التدريبات الكاملة أدناه لاجتياز المستوى والانتقال للتالي.')}
                </span>
              </div>
            )}

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {activeLevel.explanation}
            </p>

            {!activeLevel.isExam && activeLevel.goodExpr && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-lg border border-rose-500/25 bg-[#0d1117] p-2.5">
                  <div className="text-[10px] font-bold text-rose-400 mb-1">
                    {isEn ? '✗ Anti-Pattern / Trap' : '✗ نمط خاطئ (فخ)'}
                  </div>
                  <pre dir="ltr" className="m-0 font-mono text-[11px] text-rose-200 whitespace-pre-wrap">
                    {activeLevel.badExpr}
                  </pre>
                </div>
                <div className="rounded-lg border border-emerald-500/25 bg-[#0d1117] p-2.5">
                  <div className="text-[10px] font-bold text-emerald-400 mb-1">
                    {isEn ? '✓ Clean Pattern' : '✓ الصياغة السليمة'}
                  </div>
                  <pre dir="ltr" className="m-0 font-mono text-[11px] text-emerald-200 whitespace-pre-wrap">
                    {activeLevel.goodExpr}
                  </pre>
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/20 text-xs text-sky-900 dark:text-sky-200 font-medium">
              {activeLevel.task}
            </div>
          </>
        )}
      </div>

      {/* Exercises Section: visible when explanation is revealed, completed, OR in read-only preview mode */}
      {isStudyContentVisible && (
        <>
          {/* Section A: Multiple-Choice Questions */}
          {(activeLevel.mcq?.length || 0) > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-sky-500" />
                <span>
                  {isEn
                    ? `Part 1: Multiple Choice (${activeLevel.mcq?.length || 0} Questions)`
                    : `أولاً: أسئلة الاختيار من متعدد (${activeLevel.mcq?.length || 0} أسئلة مركزة على هذا المستوى)`}
                </span>
              </div>
              {isLockedView && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px]">
                  <Lock className="w-3 h-3" />
                  <span>{isEn ? 'Locked (Preview Only)' : 'مقفل للحل (معاينة)'}</span>
                </span>
              )}
            </div>

            <div className="space-y-3">
              {(activeLevel.mcq || []).map((q, qIdx) => {
                const picked = mcqAnswers[q.id];
                const detail = gradeResult?.mcqDetails?.find((d) => d.id === q.id);
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-3 space-y-2"
                  >
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {qIdx + 1}. {q.question}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = picked === oIdx;
                        const showOutcome = Boolean(gradeResult);
                        const isRightOpt = oIdx === q.correctIndex;
                        let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500';
                        if (isLockedView) {
                          cls = 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-80';
                        } else if (showOutcome && isRightOpt) {
                          cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold';
                        } else if (showOutcome && isPicked && !isRightOpt) {
                          cls = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                        } else if (isPicked) {
                          cls = 'border-sky-500 bg-sky-500/15 text-sky-800 dark:text-sky-200 font-semibold';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={isLockedView}
                            onClick={() => setMcqPick(q.id, oIdx)}
                            className={`p-2 rounded-lg border text-start text-[11px] leading-relaxed transition-colors ${cls}`}
                          >
                            <span className="font-mono font-bold me-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                            <span dir="auto">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {detail && (
                      <div className={`text-[11px] px-2.5 py-1.5 rounded-lg ${detail.correct ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'}`}>
                        {detail.correct ? '✓ ' : '✗ '}{q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* Section B: True / False Questions */}
          {(activeLevel.tf?.length || 0) > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>
                  {isEn
                    ? `Part 2: True or False (${activeLevel.tf?.length || 0} Statements)`
                    : `ثانياً: أسئلة الصواب والخطأ (${activeLevel.tf?.length || 0} عبارات)`}
                </span>
              </div>
              {isLockedView && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px]">
                  <Lock className="w-3 h-3" />
                  <span>{isEn ? 'Locked' : 'مقفل للحل'}</span>
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {(activeLevel.tf || []).map((q, qIdx) => {
                const picked = tfAnswers[q.id];
                const detail = gradeResult?.tfDetails?.find((d) => d.id === q.id);
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-3 flex flex-col gap-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                        {qIdx + 1}. {q.statement}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {[true, false].map((boolVal) => {
                          const isPicked = picked === boolVal;
                          const showOutcome = Boolean(gradeResult);
                          const isRightVal = q.correctAnswer === boolVal;
                          let cls = 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200';
                          if (isLockedView) {
                            cls = 'border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/40 text-slate-400 cursor-not-allowed opacity-70';
                          } else if (showOutcome && isRightVal) {
                            cls = 'border-emerald-500 bg-emerald-600 text-white';
                          } else if (showOutcome && isPicked && !isRightVal) {
                            cls = 'border-rose-500 bg-rose-600 text-white';
                          } else if (isPicked) {
                            cls = 'border-sky-500 bg-sky-600 text-white';
                          }
                          return (
                            <button
                              key={String(boolVal)}
                              type="button"
                              disabled={isLockedView}
                              onClick={() => setTfPick(q.id, boolVal)}
                              className={`px-3 py-1 rounded-lg border text-xs font-bold transition-colors ${cls}`}
                            >
                              {boolVal ? (isEn ? 'True' : 'صح ✓') : (isEn ? 'False' : 'خطأ ✗')}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {detail && (
                      <div className={`text-[11px] px-2.5 py-1.5 rounded-lg ${detail.correct ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'}`}>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* Section C: Interactive Coding / Bug-Fix Drills */}
          {currentDrill ? (
            <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 bg-[#161b22] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  {drills.map((d, dIdx) => {
                    const dRes = gradeResult?.drillDetails?.find((x) => x.id === d.id);
                    const isAct = dIdx === activeDrillIdx;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setActiveDrillIdx(dIdx)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          isAct
                            ? 'bg-sky-600 border-sky-500 text-white'
                            : dRes?.passed
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-sky-500'
                        }`}
                      >
                        <span>{isEn ? d.titleEn : d.titleAr}</span>
                        {dRes?.passed && <Check className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {!isLockedView && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowHint((v) => !v)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-amber-500 text-[11px] text-amber-300"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>{isEn ? 'Hint' : 'تلميح'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSolution((v) => !v)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-sky-500 text-[11px] text-sky-300"
                      >
                        {showSolution ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{showSolution ? (isEn ? 'Hide Solution' : 'إخفاء الحل') : (isEn ? 'Model Solution' : 'الحل النموذجي')}</span>
                      </button>
                      {(showSolution || gradeResult) && currentDrill?.solution && (
                        <button
                          type="button"
                          data-testid="smart-diff-level-toggle"
                          onClick={() => setShowSmartDiff((v) => !v)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] transition-colors ${
                            showSmartDiff
                              ? 'border-emerald-500 bg-emerald-600 text-white'
                              : 'border-slate-700 bg-slate-800 hover:border-emerald-500 text-emerald-300'
                          }`}
                        >
                          <GitCompare className="w-3 h-3" />
                          <span>{isEn ? 'Smart Diff' : 'مقارنة ذكية'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDrillCode(currentDrill.id, currentDrill.starter)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-slate-500 text-[11px] text-slate-300"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{isEn ? 'Reset' : 'إعادة'}</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onInsertIntoIde?.(currentDrillCode)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700 bg-slate-800 hover:border-emerald-500 text-[11px] text-emerald-300"
                  >
                    <Play className="w-3 h-3" />
                    <span>{isEn ? 'Run in IDE' : 'جرب في المحرر'}</span>
                  </button>
                </div>
              </div>

              <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200">
                <span>{isEn ? currentDrill.promptEn : currentDrill.promptAr}</span>
                <span className="font-mono text-[10px] text-slate-400" dir="ltr">
                  drill_{activeDrillIdx + 1}.{langMeta?.ext || langId}
                </span>
              </div>

              {showHint && !isLockedView && (
                <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 text-xs text-amber-300">
                  {activeLevel.hint}
                </div>
              )}

              <textarea
                dir="ltr"
                spellCheck={false}
                readOnly={isLockedView}
                disabled={isLockedView}
                value={currentDrillCode}
                onChange={(e) => setDrillCode(currentDrill.id, e.target.value)}
                rows={7}
                className={`w-full p-4 bg-[#0d1117] font-mono text-xs leading-relaxed outline-none resize-y ${
                  isLockedView ? 'text-slate-400 cursor-not-allowed opacity-85' : 'text-slate-100'
                }`}
              />

              {showSolution && !isLockedView && (
                <div className="border-t border-sky-500/30 bg-sky-950/20 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-sky-300">
                      {isEn ? `Model Solution — Drill ${activeDrillIdx + 1}` : `الحل النموذجي — التمرين ${activeDrillIdx + 1}`}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(currentDrill.solution, `sol-${currentDrill.id}`)}
                        className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-[11px]"
                      >
                        {copiedKey === `sol-${currentDrill.id}` ? t('copied') : t('sourceCopyBtn')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDrillCode(currentDrill.id, currentDrill.solution)}
                        className="px-2 py-0.5 rounded bg-sky-600 text-white text-[11px] font-medium"
                      >
                        {isEn ? 'Apply to Drill' : 'تعبئة التمرين بالحل'}
                      </button>
                    </div>
                  </div>
                  <pre dir="ltr" className="m-0 p-2.5 rounded-lg bg-[#090d12] font-mono text-xs text-emerald-200 whitespace-pre-wrap overflow-x-auto">
                    {currentDrill.solution}
                  </pre>
                </div>
              )}

              {drillSmartDiff && !isLockedView && (
                <div
                  data-testid="level-smart-diff-panel"
                  className="border-t border-emerald-500/30 bg-[#0b131d] p-3 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                      <GitCompare className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Smart Diff Checker (Your Code vs Model)' : 'مُقارن الحلول الذكي (كودك مقابل النموذجي)'}</span>
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                      <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">
                        {drillSmartDiff.stats.similarityPct}% {isEn ? 'match' : 'تطابق'}
                      </span>
                      <span className="text-emerald-400">+{drillSmartDiff.stats.added}</span>
                      <span className="text-rose-400">-{drillSmartDiff.stats.removed}</span>
                    </div>
                  </div>
                  {drillSmartDiff.suggestions.length > 0 && (
                    <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-2 space-y-1 text-[11px] text-sky-200">
                      {drillSmartDiff.suggestions.map((tip, i) => (
                        <div key={i}>• {tip}</div>
                      ))}
                    </div>
                  )}
                  <div dir="ltr" className="rounded-lg bg-[#090d12] border border-slate-800 max-h-52 overflow-auto font-mono text-xs py-1">
                    {drillSmartDiff.lines.map((line, i) => (
                      <div
                        key={i}
                        className={`flex items-start gap-2 px-2.5 py-0.5 ${
                          line.type === 'added'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : line.type === 'removed'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'text-slate-400'
                        }`}
                      >
                        <span className="w-4 shrink-0 text-center">
                          {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                        </span>
                        <span className="whitespace-pre-wrap break-all">{line.text || ' '}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="px-4 py-2.5 border-t border-slate-800 bg-[#161b22] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentLevelNum <= 1}
                    onClick={() => onSelectLevel(currentLevelNum - 1)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  >
                    {isEn ? 'Prev Level' : 'المستوى السابق'}
                  </button>
                  <button
                    type="button"
                    disabled={!canOpenNext}
                    onClick={() => onSelectLevel(currentLevelNum + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  >
                    {!canOpenNext && currentLevelNum < curriculumSummary.totalLevels && <Lock className="w-3 h-3 text-amber-400" />}
                    <span>{isEn ? 'Next Level' : 'المستوى التالي'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {isLockedView ? (
                    <span
                      data-testid="locked-solve-badge"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-300 text-xs font-bold"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {isEn
                          ? `Locked — Solve Level ${maxUnlockedLevel} first`
                          : `مقفل للحل — اجتز المستوى ${maxUnlockedLevel} وما بعده أولاً`}
                      </span>
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(isEn ? 'Reset progress and replay this level?' : 'هل تريد إعادة تعيين إجابات هذا المستوى وإعادة التدريبات من الصفر؟')) {
                            onUpdateExerciseState({ mcqAnswers: {}, tfAnswers: {}, drillCodes: {} });
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-amber-500 text-xs text-slate-300 hover:text-amber-300 transition-colors"
                        title={isEn ? 'Reset level answers' : 'إعادة تعيين المستوى من الصفر'}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Reset Level' : 'إعادة المستوى'}</span>
                      </button>

                      <button
                        type="button"
                        data-testid="grade-full-level-btn"
                        onClick={onGradeFullLevel}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {activeLevel.isExam
                            ? isEn
                              ? 'Submit & Grade Cumulative Exam'
                              : 'تصحيح الاختبار التراكمي كاملاً'
                            : isEn
                              ? 'Grade Full Level (Quiz + 3 Drills)'
                              : 'تصحيح شامل للمستوى والتمارين'}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentLevelNum <= 1}
                  onClick={() => onSelectLevel(currentLevelNum - 1)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  {isEn ? 'Prev Level' : 'المستوى السابق'}
                </button>
                <button
                  type="button"
                  disabled={!canOpenNext}
                  onClick={() => onSelectLevel(currentLevelNum + 1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  {!canOpenNext && currentLevelNum < curriculumSummary.totalLevels && <Lock className="w-3 h-3 text-amber-500" />}
                  <span>{isEn ? 'Next Level' : 'المستوى التالي'}</span>
                </button>
              </div>
              {!isLockedView && (
                <button
                  type="button"
                  data-testid="grade-full-level-btn"
                  onClick={onGradeFullLevel}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEn ? 'Grade Level' : 'تصحيح المستوى'}</span>
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Comprehensive Multi-Format Grading Result Card */}
      {gradeResult && !isLockedView && (
        <div
          data-testid="full-grade-result"
          className={`rounded-xl border p-4 space-y-3 ${
            gradeResult.passed
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-rose-500/40 bg-rose-500/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {gradeResult.passed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-500" />
              )}
              <span className={`text-sm font-bold ${gradeResult.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                {gradeResult.feedback}
              </span>
            </div>
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100">
              {gradeResult.score}%
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-white/60 dark:bg-slate-900/60 p-2 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">{isEn ? 'MCQs' : 'الاختياري'}</div>
              <div className="font-mono font-bold text-slate-800 dark:text-slate-100">
                {gradeResult.mcqCorrect}/{gradeResult.mcqTotal}
              </div>
            </div>
            <div className="rounded-lg bg-white/60 dark:bg-slate-900/60 p-2 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">{isEn ? 'True/False' : 'صح/خطأ'}</div>
              <div className="font-mono font-bold text-slate-800 dark:text-slate-100">
                {gradeResult.tfCorrect}/{gradeResult.tfTotal}
              </div>
            </div>
            <div className="rounded-lg bg-white/60 dark:bg-slate-900/60 p-2 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">{isEn ? 'Coding Drills' : 'الأكواد'}</div>
              <div className="font-mono font-bold text-slate-800 dark:text-slate-100">
                {gradeResult.drillsPassed}/{gradeResult.drillsTotal}
              </div>
            </div>
          </div>

          {/* Drill Breakdown */}
          {gradeResult.drillDetails?.length > 0 && (
            <div className="space-y-1.5">
              {gradeResult.drillDetails.map((d) => (
                <div key={d.id} className="rounded-lg bg-white/50 dark:bg-slate-900/50 p-2 text-xs space-y-1 border border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-center justify-between font-semibold">
                    <span className={d.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>
                      {d.passed ? '✓' : '✗'} {d.title}
                    </span>
                    <span className="font-mono">{d.score}%</span>
                  </div>
                  {d.missingChecks?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-[11px] text-rose-600 dark:text-rose-400">
                      {d.missingChecks.map((m, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1">
                          <X className="w-3 h-3" /> {m}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {gradeResult.passed && currentLevelNum < curriculumSummary.totalLevels && (
            <button
              type="button"
              onClick={() => onSelectLevel(currentLevelNum + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm"
            >
              <span>
                {isEn
                  ? `Unlock & Continue to Level ${currentLevelNum + 1}`
                  : `فتح والانتقال إلى المستوى ${currentLevelNum + 1}`}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Full-Screen Quick Blind Test Modal Overlay (Zero explanations, zero examples, zero hints, zero peeking) */}
      {blindTestOpen && (
        <div
          data-testid="quick-blind-test-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center p-0 bg-slate-950/90"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full min-w-0 h-[100dvh] flex flex-col rounded-none border-0 bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-violet-600/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {isEn
                      ? `Quick Blind Test — ${activeLevel.title}`
                      : `الاختبار السريع بدون شرح — ${activeLevel.title}`}
                  </h4>
                  <p className="text-[11px] text-violet-700 dark:text-violet-300 font-medium truncate">
                    {isEn
                      ? 'Zero explanations · Zero hints · Answer all questions to unlock the next level immediately'
                      : 'بدون أي شرح أو أمثلة أو تلميحات · أجب عن كل الأسئلة لاجتياز المستوى فوراً'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBlindTestOpen(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
                aria-label={t('closeAria')}
              >
                <X className="w-4 h-4" />
                <span>{isEn ? 'Exit' : 'خروج'}</span>
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Blind MCQs */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {isEn ? '1. Multiple Choice' : 'أولاً: الاختيار من متعدد'}
                </div>
                {(activeLevel.mcq || []).map((q, qIdx) => {
                  const picked = blindMcqAnswers[q.id];
                  const detail = blindResult?.mcqDetails?.find((d) => d.id === q.id);
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-3 space-y-2"
                    >
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {qIdx + 1}. {q.question}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {q.options.map((opt, oIdx) => {
                          const isPicked = picked === oIdx;
                          const showOutcome = Boolean(blindResult);
                          const isRightOpt = oIdx === q.correctIndex;
                          let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-violet-500';
                          if (showOutcome && isRightOpt) {
                            cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold';
                          } else if (showOutcome && isPicked && !isRightOpt) {
                            cls = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                          } else if (isPicked) {
                            cls = 'border-violet-500 bg-violet-500/15 text-violet-800 dark:text-violet-200 font-semibold';
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={Boolean(blindResult)}
                              onClick={() =>
                                setBlindMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`p-2 rounded-lg border text-start text-[11px] leading-relaxed transition-colors ${cls}`}
                            >
                              <span className="font-mono font-bold me-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                              <span dir="auto">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                      {detail && (
                        <div className={`text-[11px] px-2.5 py-1.5 rounded-lg ${detail.correct ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'}`}>
                          {detail.correct ? '✓ ' : '✗ '}{q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Blind True/False */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {isEn ? '2. True or False' : 'ثانياً: صح أم خطأ'}
                </div>
                {(activeLevel.tf || []).map((q, qIdx) => {
                  const picked = blindTfAnswers[q.id];
                  const detail = blindResult?.tfDetails?.find((d) => d.id === q.id);
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-3 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-100">
                          {qIdx + 1}. {q.statement}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {[true, false].map((boolVal) => {
                            const isPicked = picked === boolVal;
                            const showOutcome = Boolean(blindResult);
                            const isRightVal = q.correctAnswer === boolVal;
                            let cls = 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200';
                            if (showOutcome && isRightVal) {
                              cls = 'border-emerald-500 bg-emerald-600 text-white';
                            } else if (showOutcome && isPicked && !isRightVal) {
                              cls = 'border-rose-500 bg-rose-600 text-white';
                            } else if (isPicked) {
                              cls = 'border-violet-500 bg-violet-600 text-white';
                            }
                            return (
                              <button
                                key={String(boolVal)}
                                type="button"
                                disabled={Boolean(blindResult)}
                                onClick={() =>
                                  setBlindTfAnswers((prev) => ({ ...prev, [q.id]: boolVal }))
                                }
                                className={`px-3 py-1 rounded-lg border text-xs font-bold transition-colors ${cls}`}
                              >
                                {boolVal ? (isEn ? 'True' : 'صح ✓') : (isEn ? 'False' : 'خطأ ✗')}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      {detail && (
                        <div className={`text-[11px] px-2.5 py-1.5 rounded-lg ${detail.correct ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'}`}>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {blindResult && (
                <div
                  data-testid="quick-blind-test-result"
                  className={`rounded-xl border p-4 space-y-2 ${
                    blindResult.passed
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-bold">
                    <span>{blindResult.feedback}</span>
                    <span className="font-mono">{blindResult.score}%</span>
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {blindAnsweredCount} / {blindTotalQuestions} {isEn ? 'answered' : 'تمت الإجابة'}
              </span>

              <div className="flex items-center gap-2">
                {!blindResult ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setBlindTestOpen(false)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      {isEn ? 'Cancel' : 'إلغاء'}
                    </button>
                    <button
                      type="button"
                      data-testid="submit-quick-blind-test-btn"
                      disabled={blindAnsweredCount < blindTotalQuestions}
                      onClick={handleSubmitBlindTest}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-45 text-white text-xs font-bold shadow-sm"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Submit Quick Test' : 'اعتماد نتيجة الاختبار السريع'}</span>
                    </button>
                  </>
                ) : blindResult.passed ? (
                  <button
                    type="button"
                    data-testid="blind-test-continue-btn"
                    onClick={() => {
                      setBlindTestOpen(false);
                      if (currentLevelNum < curriculumSummary.totalLevels) {
                        onSelectLevel(currentLevelNum + 1);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {currentLevelNum < curriculumSummary.totalLevels
                        ? (isEn
                          ? `Continue to Level ${currentLevelNum + 1}`
                          : `الانتقال الآن للمستوى ${currentLevelNum + 1}`)
                        : (isEn ? 'Close' : 'إغلاق')}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBlindTestOpen(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{isEn ? 'Study Explanation & Solve Full Level' : 'عرض الشرح وحل المستوى كاملاً'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
