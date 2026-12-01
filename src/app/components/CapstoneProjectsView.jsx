'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Eye,
  FolderGit2,
  MonitorPlay,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { getCapstoneProjects, gradeCapstoneSubmission } from '../lib/capstoneProjects';
import {
  buildCapstoneExpectedPreviewHtml,
  buildCapstoneUserPreviewHtml,
} from '../lib/capstonePreviewBuilder';

export default function CapstoneProjectsView({
  langId,
  langMeta,
  locale = 'ar',
  workspaceFiles = {},
  capstoneSubmissions = {},
  onStartCapstoneProject,
  onSaveCapstoneSubmission,
}) {
  const isEn = locale === 'en';
  const projects = useMemo(() => getCapstoneProjects(langId, locale), [langId, locale]);
  const [liveResults, setLiveResults] = useState({});
  // Per-project preview mode: 'expected' (final target preview) | 'mine' (user's live rendered result)
  const [previewTabByProj, setPreviewTabByProj] = useState({});
  const [userPreviewHtmlByProj, setUserPreviewHtmlByProj] = useState({});
  const [loadingUserPreview, setLoadingUserPreview] = useState({});

  const refreshUserPreview = useCallback(
    async (project, overrideFiles = null) => {
      const pid = project.id;
      setLoadingUserPreview((prev) => ({ ...prev, [pid]: true }));
      try {
        const savedSub = capstoneSubmissions?.[pid];
        const sourceFiles =
          overrideFiles ||
          (Object.keys(workspaceFiles || {}).some((fn) =>
            (project.starterFiles || []).includes(fn) &&
            typeof workspaceFiles[fn] === 'string' &&
            workspaceFiles[fn].trim().length > 0
          )
            ? workspaceFiles
            : savedSub?.submittedFiles || workspaceFiles);
        const html = await buildCapstoneUserPreviewHtml(project, sourceFiles, locale);
        setUserPreviewHtmlByProj((prev) => ({ ...prev, [pid]: html }));
      } finally {
        setLoadingUserPreview((prev) => ({ ...prev, [pid]: false }));
      }
    },
    [capstoneSubmissions, locale, workspaceFiles]
  );

  // Auto-generate user live result preview when opening or switching language if user has written code
  useEffect(() => {
    let active = true;
    (async () => {
      for (const proj of projects) {
        if (!active) break;
        const savedSub = capstoneSubmissions?.[proj.id];
        const hasLiveFiles = (proj.starterFiles || []).some(
          (fn) => typeof workspaceFiles?.[fn] === 'string' && workspaceFiles[fn].trim().length > 0
        );
        if (hasLiveFiles || savedSub?.submittedFiles) {
          await refreshUserPreview(proj);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [projects, langId, locale, capstoneSubmissions, workspaceFiles, refreshUserPreview]);

  const handleFetchAndGrade = async (project) => {
    const res = gradeCapstoneSubmission(project, workspaceFiles, locale);
    setLiveResults((prev) => ({ ...prev, [project.id]: res }));
    if (res.totalChars > 0 && onSaveCapstoneSubmission) {
      onSaveCapstoneSubmission(project, res);
    }
    setPreviewTabByProj((prev) => ({ ...prev, [project.id]: 'mine' }));
    await refreshUserPreview(project, workspaceFiles);
  };

  const expectedHtmlByProj = useMemo(() => {
    const map = {};
    for (const proj of projects) {
      map[proj.id] = buildCapstoneExpectedPreviewHtml(proj, locale);
    }
    return map;
  }, [projects, locale]);

  const loadingPreviewHtml = useMemo(() => {
    const dir = isEn ? 'ltr' : 'rtl';
    const msg = isEn ? 'Running your project to render final output…' : 'جاري تشغيل مشروعك وعرض النتيجة النهائية…';
    return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1120;color:#94a3b8;font-family:system-ui,sans-serif;font-size:12.5px}</style></head><body><div>${msg}</div></body></html>`;
  }, [isEn]);

  const emptyMineHtml = useMemo(() => {
    const dir = isEn ? 'ltr' : 'rtl';
    const title = isEn ? 'No project output yet' : 'لا توجد نتيجة معاينة لمشروعك بعد';
    const sub = isEn
      ? 'Write your code in the Real IDE first, then return here to see your final rendered result.'
      : 'اكتب مشروعك في المحرر الحقيقي أولاً، وستظهر هنا النتيجة النهائية لمعاينة عملك بدون عرض الأكواد.';
    return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8"><style>body{margin:0;padding:20px;min-height:100vh;display:grid;place-items:center;background:#0b1120;color:#e2e8f0;font-family:system-ui,sans-serif}.empty{max-width:480px;padding:18px;border-radius:12px;background:#111827;border:1px dashed #334155;text-align:center}h3{margin:0 0 6px;font-size:13.5px;color:#f8fafc}p{margin:0;font-size:12px;color:#94a3b8;line-height:1.6}</style></head><body><div class="empty"><h3>${title}</h3><p>${sub}</p></div></body></html>`;
  }, [isEn]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <FolderGit2 className="w-4 h-4 text-sky-500" />
            <span>
              {isEn
                ? `3 Real End-of-Language Capstone Projects (${langMeta?.label || langId})`
                : `3 مشاريع تطبيقية حقيقية في ختام مسار ${langMeta?.label || langId}`}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {isEn
              ? 'Preview the final expected visual/output result directly below without seeing any source code. Build your project in the Real IDE, then return to view your live output preview and submit.'
              : 'شاهد النتيجة النهائية للمشروع عبر المعاينة الحية أدناه بدون إظهار أي أكواد، ثم نفّذ المشروع في المحرر الحقيقي وعد هنا لمعاينة نتيجتك النهائية وتسليم المشروع.'}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {projects.map((project) => {
          const savedSub = capstoneSubmissions?.[project.id] || null;
          const result = liveResults[project.id] || savedSub;
          const isPassed = Boolean(result?.passed);

          const hasUserWork =
            (project.starterFiles || []).some(
              (fn) => typeof workspaceFiles?.[fn] === 'string' && workspaceFiles[fn].trim().length > 0
            ) || Boolean(savedSub?.submittedFiles && Object.keys(savedSub.submittedFiles).length > 0);

          const activePreviewTab =
            previewTabByProj[project.id] || (hasUserWork ? 'mine' : 'expected');

          const expectedHtml = expectedHtmlByProj[project.id] || '';
          const userHtml = userPreviewHtmlByProj[project.id];
          const resolvedMineHtml = loadingUserPreview[project.id] && !userHtml
            ? loadingPreviewHtml
            : userHtml || emptyMineHtml;

          return (
            <div
              key={project.id}
              data-testid={`capstone-card-${project.index}`}
              className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                isPassed
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[11px] font-bold">
                      {project.levelBadge}
                    </span>
                    {isPassed && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                        <Award className="w-3.5 h-3.5" />
                        <span>
                          {isEn ? `Submitted (${result.score}%)` : `تم التسليم والاعتماد (${result.score}%)`}
                        </span>
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {project.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid={`start-capstone-${project.index}`}
                    onClick={() => onStartCapstoneProject?.(project, langMeta)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Start in Real IDE' : 'ابدأ في المحرر الحقيقي'}</span>
                  </button>
                  <button
                    type="button"
                    data-testid={`submit-capstone-${project.index}`}
                    onClick={() => handleFetchAndGrade(project)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Preview & Grade My Result' : 'معاينة وتقييم نتيجتي النهائية'}</span>
                  </button>
                </div>
              </div>

              {/* Live Final Result Preview Panel (Zero Source Code Displayed) */}
              <div
                data-testid={`capstone-preview-panel-${project.index}`}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1120] overflow-hidden shadow-sm"
              >
                <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <MonitorPlay className="w-4 h-4 text-sky-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {isEn ? 'Final Result Preview' : 'معاينة النتيجة النهائية'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`capstone-preview-expected-${project.index}`}
                      onClick={() =>
                        setPreviewTabByProj((prev) => ({ ...prev, [project.id]: 'expected' }))
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        activePreviewTab === 'expected'
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-violet-400'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{isEn ? 'Expected Final Result' : 'النتيجة النهائية المطلوبة'}</span>
                    </button>

                    <button
                      type="button"
                      data-testid={`capstone-preview-mine-${project.index}`}
                      onClick={async () => {
                        setPreviewTabByProj((prev) => ({ ...prev, [project.id]: 'mine' }));
                        await refreshUserPreview(project);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        activePreviewTab === 'mine'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>{isEn ? 'My Live Output' : 'معاينة ناتج مشروعي'}</span>
                    </button>

                    {activePreviewTab === 'mine' && (
                      <button
                        type="button"
                        onClick={() => refreshUserPreview(project)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-500"
                        title={isEn ? 'Refresh live output' : 'تحديث المعاينة'}
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${loadingUserPreview[project.id] ? 'animate-spin' : ''}`}
                        />
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative bg-slate-950">
                  <iframe
                    title={`${project.title} Preview`}
                    sandbox="allow-scripts"
                    srcDoc={
                      activePreviewTab === 'mine'
                        ? resolvedMineHtml
                        : expectedHtml
                    }
                    className="w-full h-64 sm:h-72 border-0 bg-white dark:bg-[#0b1120]"
                  />
                </div>
              </div>

              {/* Requirements Checklist (Pure functional goals without code spoilers) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {project.requirements.map((req) => {
                  const reqRes = result?.requirementResults?.find((r) => r.id === req.id);
                  return (
                    <div
                      key={req.id}
                      className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs ${
                        reqRes
                          ? reqRes.passed
                            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                            : 'border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {reqRes ? (
                        reqRes.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        )
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-sky-500/60 shrink-0 mt-0.5" />
                      )}
                      <span>{isEn ? req.en : req.ar}</span>
                    </div>
                  );
                })}
              </div>

              {/* Outcome Feedback */}
              {result && (
                <div
                  className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold ${
                    result.passed
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  <span>{result.feedback}</span>
                  <span className="font-mono px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-100">
                    {result.score}%
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
