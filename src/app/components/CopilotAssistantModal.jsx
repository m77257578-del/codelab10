'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  FileCode2,
  KeyRound,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import {
  AI_PROVIDERS,
  callUserAiApi,
  loadAiKeysMap,
  loadUserAiCredentials,
  runAiAutoFixer,
  runAiCodeReviewer,
  runAiUnitTestGenerator,
  saveActiveAiProvider,
} from '../lib/aiPluginsEngine';
import { detectLang } from '../lib/workspaces';

function buildLocalCopilotCompletion({ code = '', lang = 'js', prompt = '', isEn = false }) {
  const l = String(lang || 'js').toLowerCase();
  const q = String(prompt || '').trim();
  const qLower = q.toLowerCase();

  if (l === 'html' || l === 'tailwind' || l === 'bootstrap') {
    if (/form|login|signup|contact|نموذج|تسجيل|دخول/i.test(qLower)) {
      return `<!-- Copilot Suggestion: Responsive Form Section -->
<section style="max-width:440px;margin:24px auto;padding:24px;border-radius:16px;background:#0f172a;color:#f8fafc;border:1px solid #1e293b;font-family:system-ui,sans-serif">
  <h2 style="margin:0 0 8px;font-size:20px">${q || (isEn ? 'Quick Contact Form' : 'نموذج تواصل سريع')}</h2>
  <form onsubmit="event.preventDefault();alert('${isEn ? 'Submitted successfully!' : 'تم الإرسال بنجاح!'}')" style="display:grid;gap:12px">
    <input type="text" required placeholder="${isEn ? 'Full Name' : 'الاسم الكامل'}" style="padding:10px 12px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff" />
    <input type="email" required placeholder="email@example.com" style="padding:10px 12px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff" />
    <button type="submit" style="padding:10px 16px;border-radius:10px;border:0;background:#0ea5e9;color:#fff;font-weight:700;cursor:pointer">${isEn ? 'Send' : 'إرسال'}</button>
  </form>
</section>`;
    }
    return `<!-- Copilot Suggestion: Modern Interactive Card Grid -->
<section style="padding:24px;font-family:system-ui,sans-serif">
  <h2 style="margin:0 0 12px">${q || (isEn ? 'Featured Highlights' : 'قسم البطاقات المميزة')}</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
    <article style="padding:16px;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#e2e8f0">
      <h3 style="margin:0 0 6px;color:#38bdf8">${isEn ? 'Fast Execution' : 'تنفيذ فوري'}</h3>
      <p style="margin:0;font-size:13px;opacity:0.85">${isEn ? 'Generated cleanly by Copilot Assistant.' : 'تم إنشاؤه بواسطة مساعد Copilot الذكي.'}</p>
    </article>
    <article style="padding:16px;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#e2e8f0">
      <h3 style="margin:0 0 6px;color:#34d399">${isEn ? 'Responsive Grid' : 'تصميم متجاوب'}</h3>
      <p style="margin:0;font-size:13px;opacity:0.85">${isEn ? 'Adapts cleanly to phone and desktop screens.' : 'يتكيّف تلقائياً مع الهاتف والكمبيوتر.'}</p>
    </article>
  </div>
</section>`;
  }

  if (l === 'css' || l === 'scss') {
    return `/* Copilot Suggestion: Smooth Card & Glass Utilities */
.copilot-card {
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(56, 189, 248, 0.35);
  border-radius: 16px;
  padding: 20px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.copilot-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(14, 165, 233, 0.2);
}`;
  }

  if (l === 'python' || l === 'fastapi' || l === 'django' || l === 'flask') {
    return `# Copilot Suggestion for Python
from dataclasses import dataclass
from typing import List

@dataclass
class TaskResult:
    title: str
    score: int

def summarize_tasks(items: List[TaskResult]) -> dict:
    total = sum(item.score for item in items)
    avg = round(total / len(items), 2) if items else 0
    return {"count": len(items), "total": total, "average": avg}

if __name__ == "__main__":
    sample = [TaskResult("Copilot", 95), TaskResult("IDE", 98)]
    print("Summary:", summarize_tasks(sample))`;
  }

  if (['sql', 'postgresql', 'mysql', 'sqlite', 'duckdb'].includes(l)) {
    return `-- Copilot SQL Suggestion
WITH ranked_items AS (
  SELECT
    id,
    name,
    score,
    ROW_NUMBER() OVER (ORDER BY score DESC) AS rank_pos
  FROM items
)
SELECT *
FROM ranked_items
WHERE rank_pos <= 10;`;
  }

  if (l === 'jsx' || l === 'tsx' || l === 'nextjs') {
    return `// Copilot React Component Suggestion
export function CopilotWidget({ title = '${q || 'Smart Assistant'}' }) {
  const [count, setCount] = React.useState(0);
  return (
    <div className="p-4 rounded-xl border border-sky-500/30 bg-slate-900 text-white space-y-2">
      <h3 className="text-sm font-bold text-sky-400">{title}</h3>
      <button
        type="button"
        onClick={() => setCount((c) => c + 1)}
        className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold"
      >
        Clicks: {count}
      </button>
    </div>
  );
}`;
  }

  // Default JS / TS smart suggestion based on context
  if (/fetch|api|request|بيانات|اتصال/i.test(qLower) || code.includes('fetch')) {
    return `// Copilot Async API Helper
export async function fetchJsonSafe(url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return { ok: true, data: await res.json() };
  } catch (error) {
    console.error('Fetch failed:', error);
    return { ok: false, error: error.message };
  }
}`;
  }

  return `// Copilot Contextual Helper (${q || (isEn ? 'Smart Snippet' : 'دالة مساعدة ذكية')})
export function processWorkspaceItems(items = []) {
  return items
    .filter(Boolean)
    .map((item, index) => ({
      index: index + 1,
      value: typeof item === 'string' ? item.trim() : item,
      processedAt: new Date().toISOString(),
    }));
}

console.log(processWorkspaceItems(['CodeLab', 'Copilot']));`;
}

export default function CopilotAssistantModal({
  open,
  onClose,
  activeFile = 'index.html',
  activeCode = '',
  installedExtensions = {},
  allExtensions = [],
  onApplyCode,
  onInsertCode,
  onOpenAiKeys,
  isEn = false,
}) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [modeLabel, setModeLabel] = useState('');
  const [outputCode, setOutputCode] = useState('');
  const [explanationText, setExplanationText] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const [providerTick, setProviderTick] = useState(0);
  const lang = useMemo(() => detectLang(activeFile), [activeFile]);
  const creds = useMemo(() => (open ? loadUserAiCredentials() : { provider: 'gemini', apiKey: '', keysMap: {} }), [open, providerTick]);
  const keysMap = useMemo(() => (open ? loadAiKeysMap() : {}), [open, providerTick]);
  const activeProviderMeta = useMemo(
    () => AI_PROVIDERS.find((p) => p.id === creds.provider) || AI_PROVIDERS[0],
    [creds.provider]
  );

  const installedAiExts = useMemo(
    () =>
      allExtensions.filter(
        (ext) =>
          installedExtensions[ext.id] &&
          (ext.category === 'ai' || /copilot|codeium|tabnine|cody|continue|cline|gemini|chatgpt|blackbox/i.test(ext.id))
      ),
    [allExtensions, installedExtensions]
  );

  if (!open) return null;

  const runCopilotTask = async (taskType) => {
    setLoading(true);
    setError('');
    setOutputCode('');
    setExplanationText('');

    try {
      if (taskType === 'complete') {
        setModeLabel(isEn ? 'Copilot Code Suggestion' : 'اقتراح إكمال الكود (Copilot)');
        if (creds.apiKey) {
          const resText = await callUserAiApi({
            provider: creds.provider,
            apiKey: creds.apiKey,
            prompt: `You are GitHub Copilot inside an IDE. Continue or add useful code to this ${lang} file (${activeFile}). User prompt: "${prompt || 'Suggest clean next code section'}". Current code:\n\`\`\`${lang}\n${activeCode.slice(0, 4000)}\n\`\`\`\nReturn ONLY runnable code inside one code block or plain code.`,
            systemInstruction: 'Respond concisely with clean, production-ready code.',
            locale: isEn ? 'en' : 'ar',
          });
          if (typeof resText === 'string' && resText.trim()) {
            const cleaned = resText.replace(/^```[\w-]*\n?/i, '').replace(/```$/i, '').trim();
            setOutputCode(cleaned);
            return;
          }
        }
        setOutputCode(buildLocalCopilotCompletion({ code: activeCode, lang, prompt, isEn }));
      } else if (taskType === 'fix') {
        setModeLabel(isEn ? 'Fix & Refactor (Copilot)' : 'إصلاح وتحسين الكود (Copilot)');
        const fixed = await runAiAutoFixer({
          provider: creds.provider,
          apiKey: creds.apiKey,
          code: activeCode,
          lang,
          filePath: activeFile,
          locale: isEn ? 'en' : 'ar',
        });
        if (fixed.fixedCode) {
          setOutputCode(fixed.fixedCode);
          setExplanationText(fixed.explanation || fixed.fixedLineSummary || '');
        } else {
          setExplanationText(fixed.explanation || (isEn ? 'No issues detected!' : 'الكود يبدو سليماً بدون أخطاء واضحة!'));
        }
      } else if (taskType === 'explain') {
        setModeLabel(isEn ? 'Copilot Code Explanation' : 'شرح الكود (Copilot Chat)');
        const review = await runAiCodeReviewer({
          provider: creds.provider,
          apiKey: creds.apiKey,
          code: activeCode,
          lang,
          filePath: activeFile,
          locale: isEn ? 'en' : 'ar',
        });
        const linesCount = String(activeCode || '').split('\n').length;
        const formatted = [
          review.summary,
          ...(Array.isArray(review.securityFindings) && review.securityFindings.length
            ? ['', isEn ? 'Security Notes:' : 'ملاحظات الأمان:', ...review.securityFindings.map((f) => `• [L${f.line || '?'}] ${f.title}: ${f.advice}`)]
            : []),
          ...(Array.isArray(review.performanceTips) && review.performanceTips.length
            ? ['', isEn ? 'Tips:' : 'نصائح التحسين:', ...review.performanceTips.map((t) => `• ${t}`)]
            : []),
        ]
          .filter(Boolean)
          .join('\n');
        setExplanationText(
          formatted ||
            (isEn
              ? `File \`${activeFile}\` (${lang}) has ${linesCount} lines. Ready for execution.`
              : `الملف ${activeFile} (${lang}) يحتوي على ${linesCount} سطراً.`)
        );
      } else if (taskType === 'tests') {
        setModeLabel(isEn ? 'Copilot Test Generator' : 'توليد اختبارات (Copilot Tests)');
        const testRes = await runAiUnitTestGenerator({
          provider: creds.provider,
          apiKey: creds.apiKey,
          code: activeCode,
          lang,
          filePath: activeFile,
          locale: isEn ? 'en' : 'ar',
        });
        setOutputCode(testRes.testCode || buildLocalCopilotCompletion({ code: activeCode, lang, prompt: 'tests', isEn }));
      }
    } catch (err) {
      setError(err?.message || (isEn ? 'Copilot encountered an issue' : 'تعذر تنفيذ طلب Copilot'));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'GitHub Copilot Assistant' : 'مساعد GitHub Copilot الذكي'}
      onClick={onClose}
    >
      <div
        data-testid="copilot-assistant-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full min-w-0 max-w-full sm:max-w-3xl max-h-[86dvh] sm:h-[88vh] rounded-xl sm:rounded-2xl border border-violet-500/40 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-violet-600/15 via-sky-600/10 to-transparent">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold truncate">
                  {installedAiExts[0]?.name || 'GitHub Copilot'}
                </h2>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[10px] font-bold">
                  {isEn ? 'Active' : 'نشط الآن'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono" dir="ltr">
                {activeFile} · {lang} {creds.apiKey ? `· ${activeProviderMeta.name}` : '· Built-in Smart Engine'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="copilot-close-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Connected AI Provider Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">
              {isEn ? 'AI Model:' : 'نموذج الذكاء:'}
            </span>
            {AI_PROVIDERS.map((prov) => {
              const isSelected = creds.provider === prov.id;
              const isConnected = Boolean(String(keysMap[prov.id] || '').trim());
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => {
                    saveActiveAiProvider(prov.id);
                    setProviderTick((t) => t + 1);
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-semibold transition-colors ${
                    isSelected
                      ? 'bg-violet-600 text-white border-violet-500'
                      : isConnected
                        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                        : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <span>{prov.name}</span>
                  {isConnected && <span>✓</span>}
                </button>
              );
            })}
          </div>

          {/* Installed AI extensions bar */}
          {installedAiExts.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-500 dark:text-slate-400 font-semibold">
                {isEn ? 'Installed AI:' : 'إضافات AI المثبتة:'}
              </span>
              {installedAiExts.map((ext) => (
                <span
                  key={ext.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-500 border border-violet-500/30 font-semibold"
                >
                  <Sparkles className="w-3 h-3" />
                  {ext.name}
                </span>
              ))}
            </div>
          )}

          {/* Prompt Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCopilotTask('complete');
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                isEn
                  ? 'Ask Copilot to write, complete, or build something for this file...'
                  : 'اطلب من Copilot كتابة دالة أو قسم جديد أو إكمال الكود...'
              }
              className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold shrink-0"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{isEn ? 'Ask Copilot' : 'توليد بالكوبيلوت'}</span>
            </button>
          </form>

          {/* 4 Instant Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => runCopilotTask('complete')}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/20 text-violet-500 text-xs font-bold transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Suggest Code' : 'اقتراح وإكمال'}</span>
            </button>
            <button
              type="button"
              onClick={() => runCopilotTask('fix')}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-xs font-bold transition-colors"
            >
              <Wrench className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Fix & Refactor' : 'إصلاح وتحسين'}</span>
            </button>
            <button
              type="button"
              onClick={() => runCopilotTask('explain')}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 text-xs font-bold transition-colors"
            >
              <FileCode2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Explain File' : 'شرح الملف'}</span>
            </button>
            <button
              type="button"
              onClick={() => runCopilotTask('tests')}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-xs font-bold transition-colors"
            >
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Generate Tests' : 'توليد اختبارات'}</span>
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs">
              {error}
            </div>
          )}

          {/* Output Area */}
          {(outputCode || explanationText) ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900">
                <span className="text-xs font-bold text-violet-500 flex items-center gap-1.5">
                  <Code2 className="w-4 h-4" />
                  {modeLabel}
                </span>
                {outputCode && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(outputCode)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy' : 'نسخ'}</span>
                    </button>
                    {onInsertCode && (
                      <button
                        type="button"
                        onClick={() => {
                          onInsertCode(outputCode);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                      >
                        <span>{isEn ? 'Insert into File' : 'إدراج في الملف'}</span>
                      </button>
                    )}
                    {onApplyCode && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyCode(outputCode);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                      >
                        <span>{isEn ? 'Replace File' : 'تطبيق بالكامل'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {explanationText && (
                <div className="p-3.5 text-xs leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  {explanationText}
                </div>
              )}

              {outputCode && (
                <pre
                  dir="ltr"
                  className="p-4 text-xs font-mono bg-[#0d1117] text-slate-100 overflow-x-auto max-h-72 leading-relaxed"
                >
                  <code>{outputCode}</code>
                </pre>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-violet-500 mx-auto" />
              <div className="text-xs font-bold">
                {isEn
                  ? 'GitHub Copilot is ready! Click any action above or type a request.'
                  : 'GitHub Copilot جاهز للعمل على ملفك الآن! اختر إجراءً من الأعلى أو اكتب طلبك.'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn
                  ? 'Tip: Inline Copilot completions also appear automatically inside the code editor while typing.'
                  : 'نصيحة: اقتراحات Copilot التلقائية تظهر أيضاً داخل محرر الأكواد مباشرة أثناء الكتابة.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">
            {creds.apiKey
              ? isEn
                ? `Connected to ${activeProviderMeta.name}`
                : `متصل بمزود الذكاء: ${activeProviderMeta.name}`
              : isEn
                ? 'Running built-in Copilot engine (optional AI keys available)'
                : 'يعمل الآن بمحرك Copilot الفوري (ويمكنك ربط مفتاح AI إضافي)'}
          </span>
          {onOpenAiKeys && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAiKeys();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-violet-500 font-semibold text-violet-500"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{isEn ? 'AI Provider Keys' : 'مفاتيح AI'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
