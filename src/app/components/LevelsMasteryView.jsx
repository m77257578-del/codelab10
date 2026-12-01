'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  EyeOff,
  HelpCircle,
  ListChecks,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';

export default function LevelsMasteryView({
  langId,
  langMeta,
  locale = 'ar',
  curriculumSummary,
  activeLevel,
  currentLevelNum,
  completedSet,
  maxUnlockedLevel,
  exerciseState,
  gradeResult,
  lockNotice,
  onSelectLevel,
  onUpdateExerciseState,
  onGradeFullLevel,
  onInsertIntoIde,
}) {
  const { t } = useI18n();
  const isEn = locale === 'en';

  const [levelWindowPage, setLevelWindowPage] = useState(0);
  const [jumpInput, setJumpInput] = useState(String(currentLevelNum));
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    setJumpInput(String(currentLevelNum));
    setLevelWindowPage(Math.floor((currentLevelNum - 1) / 30));
    setActiveDrillIdx(0);
    setShowHint(false);
    setShowSolution(false);
  }, [langId, currentLevelNum]);

  const pageSize = 30;
  const totalPages = Math.ceil(curriculumSummary.totalLevels / pageSize);
  const pageStart = levelWindowPage * pageSize + 1;
  const pageEnd = Math.min(curriculumSummary.totalLevels, pageStart + pageSize - 1);

  const visibleLevelNums = useMemo(() => {
    const arr = [];
    for (let i = pageStart; i <= pageEnd; i++) arr.push(i);
    return arr;
  }, [pageStart, pageEnd]);

  const mcqAnswers = exerciseState?.mcqAnswers || {};
  const tfAnswers = exerciseState?.tfAnswers || {};
  const drillCodes = exerciseState?.drillCodes || {};

  const drills = activeLevel?.drills || [];
  const currentDrill = drills[activeDrillIdx] || drills[0];
  const currentDrillCode =
    typeof drillCodes[currentDrill?.id] === 'string'
      ? drillCodes[currentDrill.id]
      : currentDrill?.starter || '';

  const isCurrentDone = completedSet.has(currentLevelNum);
  const canOpenNext = currentLevelNum < curriculumSummary.totalLevels && currentLevelNum + 1 <= maxUnlockedLevel;

  const setMcqPick = (qId, optionIdx) => {
    onUpdateExerciseState({
      ...exerciseState,
      mcqAnswers: { ...mcqAnswers, [qId]: optionIdx },
    });
  };

  const setTfPick = (qId, val) => {
    onUpdateExerciseState({
      ...exerciseState,
      tfAnswers: { ...tfAnswers, [qId]: val },
    });
  };

  const setDrillCode = (drillId, codeVal) => {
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
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/30 text-slate-400 dark:text-slate-500'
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

      {/* Strict Lock Inline Banner */}
      {lockNotice && (
        <div
          data-testid="level-lock-notice"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-200"
        >
          <Lock className="w-4 h-4 text-amber-500 shrink-0" />
          <span>{lockNotice}</span>
        </div>
      )}

      {/* Level Navigator & Strictly Locked Grid */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={levelWindowPage <= 0}
              onClick={() => setLevelWindowPage((p) => Math.max(0, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
              aria-label={isEn ? 'Previous group' : 'المجموعة السابقة'}
            >
              <ChevronRight className={`w-3.5 h-3.5 ${isEn ? 'rotate-180' : ''}`} />
            </button>
            <span className="text-xs font-mono text-slate-600 dark:text-slate-300 px-1.5">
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
            <span className="hidden sm:inline-block text-[10px] text-amber-600 dark:text-amber-400 font-semibold ms-2">
              {isEn ? '★ = Cumulative Exam (Every 6th level)' : '★ = اختبار تراكمي كل 6 مستويات'}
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
            <label className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn ? 'Unlocked up to' : 'المفتوح حالياً:'}{' '}
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">{maxUnlockedLevel}</strong>
            </label>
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
              {isEn ? 'Go' : 'فتح'}
            </button>
          </form>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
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
                      ? `Level ${num} — Click to inspect content`
                      : `المستوى ${num} — انقر للاطلاع على المحتوى والشرح`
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
      </div>

      {/* Focused Single-Topic Lesson OR Cumulative Exam Card */}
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
          </div>
          {isCurrentDone && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <Award className="w-3.5 h-3.5" />
              <span>{isEn ? 'Completed' : 'تم الاجتياز'}</span>
            </span>
          )}
        </div>

        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
          {activeLevel.title}
        </h3>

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
      </div>

      {/* Section A: Multiple-Choice Questions (3 or 5) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
          <ListChecks className="w-4 h-4 text-sky-500" />
          <span>
            {isEn
              ? `Part 1: Multiple Choice (${activeLevel.mcq?.length || 0} Questions)`
              : `أولاً: أسئلة الاختيار من متعدد (${activeLevel.mcq?.length || 0} أسئلة مركزة على هذا المستوى)`}
          </span>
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
                    if (showOutcome && isRightOpt) {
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

      {/* Section B: True / False Questions (3 or 4) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>
            {isEn
              ? `Part 2: True or False (${activeLevel.tf?.length || 0} Statements)`
              : `ثانياً: أسئلة الصواب والخطأ (${activeLevel.tf?.length || 0} عبارات)`}
          </span>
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
                      if (showOutcome && isRightVal) {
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

      {/* Section C: 3 Interactive Coding / Bug-Fix Drills */}
      {currentDrill && (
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
              <button
                type="button"
                onClick={() => setDrillCode(currentDrill.id, currentDrill.starter)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-slate-500 text-[11px] text-slate-300"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isEn ? 'Reset' : 'إعادة'}</span>
              </button>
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

          {showHint && (
            <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 text-xs text-amber-300">
              {activeLevel.hint}
            </div>
          )}

          <textarea
            dir="ltr"
            spellCheck={false}
            value={currentDrillCode}
            onChange={(e) => setDrillCode(currentDrill.id, e.target.value)}
            rows={7}
            className="w-full p-4 bg-[#0d1117] text-slate-100 font-mono text-xs leading-relaxed outline-none resize-y"
          />

          {showSolution && (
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
              <button
                type="button"
                onClick={() => {
                  if (confirm(isEn ? 'Reset progress and replay this level?' : 'هل تريد إعادة تعيين هذا المستوى وإعادة التدريبات من الصفر؟')) {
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
            </div>
          </div>
        </div>
      )}

      {/* Comprehensive Multi-Format Grading Result Card */}
      {gradeResult && (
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
    </div>
  );
}
