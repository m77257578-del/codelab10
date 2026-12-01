'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  GraduationCap,
  Layers,
  Play,
  Search,
  Table2,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';
import { getLanguageBook } from '../lib/w3BookBuilder';

export default function W3BookView({
  langId,
  locale = 'ar',
  onTryCode,
  onJumpToLevel,
}) {
  const { t } = useI18n();
  const isEn = locale === 'en';
  const book = useMemo(() => getLanguageBook(langId, locale), [langId, locale]);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [tocQuery, setTocQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    setPageNumber(1);
    setPageInput('1');
    setTocQuery('');
  }, [langId]);

  const goToPage = (num) => {
    const clamped = Math.max(1, Math.min(book.totalPages, Math.floor(Number(num) || 1)));
    setPageNumber(clamped);
    setPageInput(String(clamped));
  };

  const currentPage = book.pages[pageNumber - 1] || book.pages[0];

  const filteredChapters = useMemo(() => {
    const q = tocQuery.trim().toLowerCase();
    if (!q) return book.chapters;
    return book.chapters
      .map((ch) => ({
        ...ch,
        pages: ch.pages.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            String(p.syntaxTag || '').toLowerCase().includes(q) ||
            String(p.pageNumber) === q
        ),
      }))
      .filter((ch) => ch.pages.length > 0 || ch.title.toLowerCase().includes(q));
  }, [book.chapters, tocQuery]);

  const handleCopy = async (txt, key) => {
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1500);
    } catch {}
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 min-h-0">
      {/* Left W3Schools Chapters & Pages TOC */}
      <div className="lg:w-72 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0b1120] flex flex-col max-h-[340px] lg:max-h-[640px] overflow-hidden">
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
              <BookOpenCheck className="w-4 h-4 text-sky-500" />
              <span>{isEn ? `${book.label} Complete Book` : `كتاب ${book.label} الكامل`}</span>
            </div>
            <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400 font-mono text-[10px] font-bold">
              {book.totalPages} {isEn ? 'pages' : 'صفحة'}
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-2 pointer-events-none" />
            <input
              type="text"
              value={tocQuery}
              onChange={(e) => setTocQuery(e.target.value)}
              placeholder={isEn ? 'Filter chapters or pages...' : 'ابحث في فصول وصفحات الكتاب...'}
              className="w-full ps-8 pe-2.5 py-1.5 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-3">
          {filteredChapters.map((ch) => (
            <div key={ch.id} className="space-y-1">
              <div className="px-2 py-1 text-[11px] font-bold text-sky-700 dark:text-sky-400 bg-sky-500/5 rounded-md">
                {ch.title}
              </div>
              <div className="space-y-0.5">
                {ch.pages.map((p) => {
                  const active = p.pageNumber === currentPage?.pageNumber;
                  return (
                    <button
                      key={p.pageNumber}
                      type="button"
                      onClick={() => goToPage(p.pageNumber)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-start text-[11px] transition-colors ${
                        active
                          ? 'bg-sky-600 text-white font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span className="truncate">{p.title}</span>
                      <span className={`font-mono text-[10px] shrink-0 ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                        #{p.pageNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Interactive W3Schools Study Page */}
      {currentPage && (
        <div className="flex-1 min-w-0 space-y-4">
          {/* Pagination Top Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pageNumber <= 1}
                onClick={() => goToPage(pageNumber - 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-sky-500"
              >
                <ChevronRight className={`w-3.5 h-3.5 ${isEn ? 'rotate-180' : ''}`} />
                <span>{isEn ? 'Prev Page' : 'الصفحة السابقة'}</span>
              </button>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 px-2">
                {isEn
                  ? `Page ${currentPage.pageNumber} of ${book.totalPages}`
                  : `الصفحة ${currentPage.pageNumber} من ${book.totalPages}`}
              </span>
              <button
                type="button"
                disabled={pageNumber >= book.totalPages}
                onClick={() => goToPage(pageNumber + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-sky-500"
              >
                <span>{isEn ? 'Next Page' : 'الصفحة التالية'}</span>
                <ChevronLeft className={`w-3.5 h-3.5 ${isEn ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                goToPage(pageInput);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="number"
                min={1}
                max={book.totalPages}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="w-16 px-2 py-1 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-[11px] font-medium hover:bg-sky-600"
              >
                {isEn ? 'Open' : 'انتقال'}
              </button>
            </form>
          </div>

          {/* Page Header & Core Explanation */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 font-semibold">
                  <Layers className="w-3 h-3" />
                  <span>{currentPage.chapterTitle}</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 font-semibold">
                  {currentPage.tierLabel}
                </span>
                {currentPage.syntaxTag && (
                  <code dir="ltr" className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                    {currentPage.syntaxTag}
                  </code>
                )}
              </div>

              {currentPage.linkedLevel && onJumpToLevel && (
                <button
                  type="button"
                  onClick={() => onJumpToLevel(currentPage.linkedLevel)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>
                    {isEn ? `Practice Level ${currentPage.linkedLevel}` : `تدرّب في المستوى ${currentPage.linkedLevel}`}
                  </span>
                </button>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {currentPage.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {currentPage.summary}
            </p>

            {currentPage.pitfall && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-bold">
                    {isEn ? 'Important Rule & Common Pitfall' : 'ملاحظة هامة وفخ يجب تجنبه'}
                  </div>
                  <p className="leading-relaxed whitespace-pre-line">{currentPage.pitfall}</p>
                </div>
              </div>
            )}
          </div>

          {/* W3Schools Reference Syntax Table */}
          {currentPage.syntaxTable?.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Table2 className="w-3.5 h-3.5 text-sky-500" />
                <span>{isEn ? 'Syntax & Pattern Reference Table' : 'الجدول المرجعي للصياغة والقواعد'}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <tbody>
                    {currentPage.syntaxTable.map((row, idx) => (
                      <tr
                        key={idx}
                        className="border-b last:border-b-0 border-slate-200 dark:border-slate-800 odd:bg-white dark:odd:bg-slate-900/40 even:bg-slate-50/70 dark:even:bg-slate-900/70"
                      >
                        <td className="p-2.5 font-mono font-semibold text-sky-700 dark:text-sky-400 align-top whitespace-nowrap" dir="ltr">
                          {row.key}
                        </td>
                        <td className="p-2.5 text-slate-700 dark:text-slate-300 align-top font-mono text-[11px] whitespace-pre-wrap" dir="auto">
                          {row.value}
                        </td>
                        {row.note && (
                          <td className="p-2.5 text-slate-500 dark:text-slate-400 align-top text-[11px] whitespace-nowrap">
                            {row.note}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Bad vs Good Contrast + Try It Yourself Block */}
          {(currentPage.goodExample || currentPage.badExample) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentPage.badExample && (
                <div className="rounded-xl border border-rose-500/30 bg-[#0d1117] overflow-hidden">
                  <div className="px-3 py-1.5 bg-rose-950/50 border-b border-rose-500/20 text-[11px] font-bold text-rose-300">
                    {isEn ? '✗ Anti-Pattern / Buggy Usage' : '✗ خطأ شائع يجب تجنبه'}
                  </div>
                  <pre dir="ltr" className="m-0 p-3 font-mono text-xs text-rose-200 whitespace-pre-wrap overflow-x-auto">
                    {currentPage.badExample}
                  </pre>
                </div>
              )}
              {currentPage.goodExample && (
                <div className={`rounded-xl border border-emerald-500/30 bg-[#0d1117] overflow-hidden ${!currentPage.badExample ? 'md:col-span-2' : ''}`}>
                  <div className="px-3 py-1.5 bg-emerald-950/50 border-b border-emerald-500/20 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-emerald-300">
                      {isEn ? '✓ Clean Example / Best Practice' : '✓ التطبيق السليم والاحترافي'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(currentPage.tryCode || currentPage.goodExample, 'book-ex')}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-200 hover:bg-slate-700"
                      >
                        {copiedKey === 'book-ex' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedKey === 'book-ex' ? t('copied') : t('sourceCopyBtn')}</span>
                      </button>
                      {onTryCode && (
                        <button
                          type="button"
                          onClick={() => onTryCode(currentPage.tryCode || currentPage.goodExample)}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-[10px] font-semibold text-white"
                        >
                          <Play className="w-3 h-3" />
                          <span>{isEn ? 'Try in IDE' : 'جرب في المحرر'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <pre dir="ltr" className="m-0 p-3 font-mono text-xs text-emerald-200 whitespace-pre-wrap overflow-x-auto">
                    {currentPage.goodExample}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
