'use client';

import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Code2,
  FileCode2,
  FolderGit2,
  Play,
  Send,
  XCircle,
} from 'lucide-react';
import { getCapstoneProjects, gradeCapstoneSubmission } from '../lib/capstoneProjects';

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

  const handleFetchAndGrade = (project) => {
    const res = gradeCapstoneSubmission(project, workspaceFiles, locale);
    setLiveResults((prev) => ({ ...prev, [project.id]: res }));
    if (res.totalChars > 0 && onSaveCapstoneSubmission) {
      onSaveCapstoneSubmission(project, res);
    }
  };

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
              ? 'Click "Start in Real IDE" to open clean empty target files in the main CodeLab editor. When finished, return and click "Fetch & Grade Real IDE Files" to import and validate your live code.'
              : 'اضغط «ابدأ في المحرر الحقيقي» لإنشاء ملفات المشروع فارغة داخل المحرر الرئيسي، وعندما تنتهي من برمجتها عد هنا واضغط «جلب وتسليم ملفات المحرر الحقيقي» لسحب ملفاتك وتقييمها وحفظها في قاعدة البيانات المحلية.'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {projects.map((project) => {
          const savedSub = capstoneSubmissions?.[project.id] || null;
          const result = liveResults[project.id] || savedSub;
          const isPassed = Boolean(result?.passed);

          return (
            <div
              key={project.id}
              data-testid={`capstone-card-${project.index}`}
              className={`rounded-2xl border p-4 sm:p-5 space-y-3.5 transition-colors ${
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
                    <span>{isEn ? 'Fetch & Grade Real IDE Files' : 'جلب وتسليم ملفات المحرر الحقيقي'}</span>
                  </button>
                </div>
              </div>

              {/* Target Real IDE Files */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  {isEn ? 'Real IDE Files:' : 'ملفات المشروع في المحرر:'}
                </span>
                {project.starterFiles.map((fname) => {
                  const hasContent = typeof workspaceFiles[fname] === 'string' && workspaceFiles[fname].trim().length > 0;
                  return (
                    <span
                      key={fname}
                      dir="ltr"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-[11px] ${
                        hasContent
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <FileCode2 className="w-3 h-3" />
                      <span>{fname}</span>
                      {hasContent && <span className="text-[10px]">({workspaceFiles[fname].trim().length}c)</span>}
                    </span>
                  );
                })}
              </div>

              {/* Requirements Checklist */}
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
                        <Code2 className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                      )}
                      <span>{isEn ? req.en : req.ar}</span>
                    </div>
                  );
                })}
              </div>

              {/* Feedback & Saved Snapshot */}
              {result && (
                <div
                  className={`rounded-xl border p-3 space-y-2 ${
                    result.passed
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-amber-500/40 bg-amber-500/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className={result.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}>
                      {result.feedback}
                    </span>
                    <span className="font-mono px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-100">
                      {result.score}%
                    </span>
                  </div>

                  {result.submittedFiles && Object.keys(result.submittedFiles).length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                      <span>{isEn ? 'Captured Files:' : 'الملفات المرفقة:'}</span>
                      {Object.entries(result.submittedFiles).map(([fn, code]) => (
                        <span
                          key={fn}
                          dir="ltr"
                          className="px-2 py-0.5 rounded bg-white/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          {fn} ({String(code).length} chars)
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
