'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  Copy,
  FileCode2,
  Filter,
  Languages,
  Search,
  Sparkles,
  Wand2,
  X,
  ArrowRight,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';
import { ALL_LANGUAGE_OPTIONS } from '../lib/workspaces';
import { getLanguageReference } from '../lib/languageReferences';
import LanguageIcon from './LanguageIcon';

export default function LanguageReferenceModal({
  open,
  onClose,
  initialLangId = 'html',
  onInsertCodeIntoEditor,
}) {
  const { t, dir, locale } = useI18n();
  const [selectedId, setSelectedId] = useState(initialLangId || 'html');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialLangId) {
      setSelectedId(initialLangId);
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, initialLangId, onClose]);

  const filteredLangs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_LANGUAGE_OPTIONS;
    return ALL_LANGUAGE_OPTIONS.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q) ||
        l.ext.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const currentLangMeta = useMemo(() => {
    return (
      ALL_LANGUAGE_OPTIONS.find((l) => l.id === selectedId) ||
      ALL_LANGUAGE_OPTIONS[0]
    );
  }, [selectedId]);

  const langRef = useMemo(() => {
    return getLanguageReference(selectedId, locale);
  }, [selectedId, locale]);

  const handleCopyCode = async () => {
    if (!langRef?.example) return;
    try {
      await navigator.clipboard.writeText(langRef.example);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleInsertCode = () => {
    if (!langRef?.example || !onInsertCodeIntoEditor) return;
    onInsertCodeIntoEditor(langRef.example, currentLangMeta);
    onClose?.();
  };

  if (!open) return null;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-label={t('langRefModalTitle')}
      onClick={onClose}
    >
      <div
        data-testid="language-reference-modal"
        className="w-full max-w-5xl h-[88vh] max-h-[800px] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('langRefModalTitle')}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {t('langRefModalSubtitle', ALL_LANGUAGE_OPTIONS.length)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative hidden sm:flex items-center w-56 md:w-64">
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
              onClick={onClose}
              aria-label={t('closeAria')}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        <div className="sm:hidden shrink-0 px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('langRefSearchPlaceholder')}
              className="w-full ps-8 pe-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />
          </div>
        </div>

        {/* Body: Language Sidebar + Detailed Cheat-Sheet */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Left Languages List Sidebar */}
          <div className="md:w-72 shrink-0 border-b md:border-b-0 md:border-e border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b1120] p-2 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto no-scrollbar">
            {filteredLangs.map((lang) => {
              const isSelected = lang.id === selectedId;
              return (
                <button
                  key={lang.id}
                  type="button"
                  data-testid={`lang-ref-item-${lang.id}`}
                  onClick={() => setSelectedId(lang.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-start text-xs font-medium transition-colors shrink-0 ${
                    isSelected
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <LanguageIcon lang={lang.id} size={18} />
                    <span className="truncate font-semibold" dir="ltr">
                      {lang.label}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                    dir="ltr"
                  >
                    .{lang.ext}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Language Guide & Cheat-Sheet */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5 bg-white dark:bg-[#0f172a]">
            {currentLangMeta && langRef ? (
              <>
                {/* Title & Badge */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {langRef.desc}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Key Features */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('langRefFeaturesHeading')}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {langRef.features?.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        <div className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords & Symbols */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('langRefKeywordsHeading')}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {langRef.keywords?.map((kw, idx) => (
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

                {/* Code Example & Actions */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {t('langRefExampleHeading')}
                    </h4>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? t('copied') : t('sourceCopyBtn')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleInsertCode}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors shadow-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t('langRefInsertBtn')}</span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] overflow-hidden">
                    <div className="px-4 py-2 border-b border-slate-800 bg-[#161b22] flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span dir="ltr">main.{currentLangMeta.ext}</span>
                      <span>{locale === 'en' ? 'Starter Cheat-Sheet' : 'مرجع جاهز للاستخدام'}</span>
                    </div>
                    <pre
                      dir="ltr"
                      className="m-0 p-4 font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto select-text"
                    >
                      {langRef.example}
                    </pre>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
