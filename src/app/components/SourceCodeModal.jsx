'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderPlus,
  Globe,
  Layers,
  Link2,
  Loader2,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';
import { formatWithPrettier } from '../lib/formatter';
import { formatCode } from '../lib/diagnostics';

function formatBytes(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SourceCodeModal({
  open,
  onClose,
  initialUrl = '',
  onImportFilesToEditor,
  onEmbedUrl,
}) {
  const { t, dir, locale } = useI18n();
  const [urlInput, setUrlInput] = useState(initialUrl || '');
  const [multiMode, setMultiMode] = useState(false);
  const [includeAssets, setIncludeAssets] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [activeTabKey, setActiveTabKey] = useState('');
  const [formattedMap, setFormattedMap] = useState({});
  const [formatting, setFormatting] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchSource = useCallback(
    async (targetInput) => {
      const raw = String(targetInput ?? urlInput).trim();
      if (!raw) {
        setError(t('sourceInvalidUrl'));
        return;
      }

      setLoading(true);
      setError('');
      setCopied(false);

      const lines = raw
        .split(/[\r\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      try {
        const res = await fetch('/api/source-fetch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: lines.length === 1 ? lines[0] : '',
            urls: lines.length > 1 ? lines : undefined,
            includeAssets,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.ok) {
          setError(data?.error || t('sourceFetchError'));
          setLoading(false);
          return;
        }
        setResult(data);
        setFormattedMap({});
        const firstKey = Object.keys(data.mergedFiles || {})[0] || 'index.html';
        setActiveTabKey(firstKey);
      } catch {
        setError(t('sourceNetworkError'));
      } finally {
        setLoading(false);
      }
    },
    [urlInput, includeAssets, t]
  );

  useEffect(() => {
    if (!open) return;
    if (initialUrl) {
      setUrlInput(initialUrl);
      fetchSource(initialUrl);
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialUrl, onClose]);

  const tabs = useMemo(() => {
    if (!result?.mergedFiles) return [];
    const list = [];
    for (const [filePath, fileContent] of Object.entries(result.mergedFiles)) {
      const ext = filePath.split('.').pop()?.toLowerCase() || 'html';
      const kind = ['js', 'mjs', 'cjs'].includes(ext) ? 'js' : ['css', 'scss', 'less'].includes(ext) ? 'css' : 'html';
      list.push({
        key: filePath,
        label: filePath,
        kind,
        content: formattedMap[filePath] ?? fileContent ?? '',
        rawContent: fileContent ?? '',
        byteLength: Buffer.byteLength(fileContent || '', 'utf8'),
      });
    }
    return list;
  }, [result, formattedMap]);

  const currentTab = useMemo(
    () => tabs.find((item) => item.key === activeTabKey) || tabs[0] || null,
    [tabs, activeTabKey]
  );

  const handleBeautifyCurrent = async () => {
    if (!currentTab || formatting) return;
    setFormatting(true);
    try {
      const lang = currentTab.kind === 'js' ? 'js' : currentTab.kind === 'css' ? 'css' : 'html';
      const prettierRes = await formatWithPrettier(currentTab.content, lang);
      const nextCode = prettierRes?.ok
        ? prettierRes.formatted
        : formatCode(currentTab.content, lang);
      setFormattedMap((prev) => ({ ...prev, [currentTab.key]: nextCode }));
    } catch {
      // keep existing
    } finally {
      setFormatting(false);
    }
  };

  const handleCopyCurrent = async () => {
    if (!currentTab?.content) return;
    try {
      await navigator.clipboard.writeText(currentTab.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleDownloadCurrent = () => {
    if (!currentTab?.content) return;
    const blob = new Blob([currentTab.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentTab.label.split('/').pop() || 'source.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportSingle = () => {
    if (!currentTab || !onImportFilesToEditor) return;
    onImportFilesToEditor({ [currentTab.label]: currentTab.content }, currentTab.label);
    onClose?.();
  };

  const handleImportAll = () => {
    if (!tabs.length || !onImportFilesToEditor) return;
    const bundle = {};
    for (const tab of tabs) {
      bundle[tab.label] = tab.content;
    }
    const entryName = tabs[0].label;
    onImportFilesToEditor(bundle, entryName);
    onClose?.();
  };

  if (!open) return null;

  const lineCount = currentTab ? currentTab.content.split('\n').length : 0;
  const successPagesCount = result?.pages?.filter((p) => !p.error)?.length || 0;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-label={t('sourceModalTitle')}
      onClick={onClose}
    >
      <div
        data-testid="source-code-modal"
        className="w-full min-w-0 max-w-full sm:max-w-5xl max-h-[86dvh] sm:h-[90vh] flex flex-col rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileCode2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('sourceModalTitle')}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {t('sourceModalSubtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="source-close-btn"
            onClick={onClose}
            aria-label={t('closeAria')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-500 hover:text-white text-xs font-bold transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{locale === 'en' ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* URL / Multi-Path Input Form */}
        <div className="shrink-0 p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchSource();
            }}
            className="space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {multiMode ? t('sourceMultiModeTitle') : t('sourceSingleModeTitle')}
              </span>
              <button
                type="button"
                onClick={() => setMultiMode((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>{multiMode ? t('sourceSwitchSingleBtn') : t('sourceSwitchMultiBtn')}</span>
              </button>
            </div>

            {multiMode ? (
              <div className="relative">
                <textarea
                  dir="ltr"
                  rows={3}
                  data-testid="source-multi-textarea"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={t('sourceMultiPlaceholder')}
                  className="w-full p-2.5 text-xs sm:text-sm font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 resize-y"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 h-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus-within:border-emerald-500 min-w-0">
                <Globe className="w-4 h-4 text-emerald-500 shrink-0" />
                <input
                  type="text"
                  dir="ltr"
                  autoFocus
                  data-testid="source-url-input"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={t('sourceUrlPlaceholder')}
                  className="w-full min-w-0 bg-transparent text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none"
                />
                {urlInput && (
                  <button
                    type="button"
                    onClick={() => setUrlInput('')}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none min-w-0">
                <input
                  type="checkbox"
                  checked={includeAssets}
                  onChange={(e) => setIncludeAssets(e.target.checked)}
                  className="rounded border-slate-400 text-emerald-600 focus:ring-emerald-500 shrink-0"
                />
                <span className="leading-snug">{t('sourceIncludeAssetsLabel')}</span>
              </label>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">{t('sourceExamplesLabel')}</span>
                  {['https://example.com', 'https://info.cern.ch'].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      dir="ltr"
                      onClick={() => {
                        setUrlInput(sample);
                        fetchSource(sample);
                      }}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/15 hover:text-emerald-600 dark:hover:text-emerald-400 text-[11px] font-mono text-slate-600 dark:text-slate-300 transition-colors"
                    >
                      {sample.replace('https://', '')}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  data-testid="source-fetch-submit"
                  className="inline-flex items-center justify-center gap-2 px-4 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0 shadow-sm"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Code2 className="w-4 h-4" />}
                  <span>{loading ? t('sourceFetchingBtn') : t('sourceFetchBtn')}</span>
                </button>
              </div>
            </div>
          </form>

          {error && (
            <div className="px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}
        </div>

        {/* Result Area */}
        {result && currentTab ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Metadata & Summary */}
            <div className="shrink-0 px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                  {successPagesCount} {locale === 'en' ? 'pages merged' : 'صفحات مدمجة'}
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-mono">
                  {tabs.length} {locale === 'en' ? 'total files' : 'إجمالي الملفات'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-mono shrink-0">
                <span>{lineCount} {locale === 'en' ? 'lines' : 'سطر'}</span>
                <span>·</span>
                <span>{formatBytes(currentTab.byteLength)}</span>
              </div>
            </div>

            {/* Extracted File Tabs + Action Bar */}
            <div className="shrink-0 px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#111827] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
                {tabs.map((tab) => {
                  const isActive = tab.key === currentTab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      dir="ltr"
                      onClick={() => setActiveTabKey(tab.key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'bg-sky-600 text-white font-semibold'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-sky-500'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleBeautifyCurrent}
                  disabled={formatting}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Wand2 className="w-3.5 h-3.5 text-sky-500" />
                  <span>{t('sourceBeautifyBtn')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyCurrent}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? t('copied') : t('sourceCopyBtn')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCurrent}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('sourceDownloadBtn')}</span>
                </button>

                {onEmbedUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      onEmbedUrl(result.finalUrl || result.url);
                      onClose?.();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-medium text-emerald-700 dark:text-emerald-300 transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{t('sourceEmbedPreviewBtn')}</span>
                  </button>
                )}

                {tabs.length > 1 ? (
                  <button
                    type="button"
                    data-testid="source-import-bundle-btn"
                    onClick={handleImportAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors shadow-sm"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>{t('sourceImportAllBtn', tabs.length)}</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  data-testid="source-open-editor-btn"
                  onClick={handleImportSingle}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('sourceOpenInEditorBtn')}</span>
                </button>
              </div>
            </div>

            {/* Source Code Viewer */}
            <div className="flex-1 min-h-0 bg-[#0d1117] overflow-auto">
              <pre
                dir="ltr"
                data-testid="source-code-viewer-pre"
                className="m-0 p-4 font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap break-words select-text"
              >
                {currentTab.content}
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-6 text-center gap-3 text-slate-500 dark:text-slate-400">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <FileCode2 className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-md">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {t('sourceEmptyHeading')}
              </p>
              <p className="text-xs leading-relaxed">
                {t('sourceEmptyHint')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
