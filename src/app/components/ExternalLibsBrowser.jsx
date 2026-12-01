'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  BookOpen,
  Check,
  ChevronsDown,
  ChevronsUp,
  Code2,
  Copy,
  FileCode2,
  Link2,
  Palette,
  Plus,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Wrench,
  X,
} from 'lucide-react';
import {
  EXTERNAL_LIBRARIES_100,
  EXTERNAL_LIB_CATEGORIES,
  GOOGLE_FONTS_CATALOG,
  GOOGLE_FONT_GROUPS,
  buildGoogleFontsBatchUrls,
  detectInstalledExternalLibs,
  extractCdnUrls,
  filterExternalLibraries,
  injectExternalLibCssImport,
  injectExternalLibSnippet,
  insertUsageSnippetIntoFiles,
  removeExternalLibSnippet,
} from '../lib/externalLibsCatalog';

const CATEGORY_ICON_MAP = {
  fonts: Type,
  icons: Shapes,
  css: Palette,
  animation: Sparkles,
  frameworks: Code2,
  charts3d: BarChart3,
  tools: Wrench,
};

const loadedPreviewCssUrls = new Set();

function ensurePreviewStylesheet(url) {
  if (typeof document === 'undefined' || !url || loadedPreviewCssUrls.has(url)) return;
  loadedPreviewCssUrls.add(url);
  const existing = Array.from(document.head.querySelectorAll('link[rel="stylesheet"]')).some(
    (el) => el.href === url
  );
  if (existing) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.setAttribute('data-codelab-preview-lib', '1');
  document.head.appendChild(link);
}

export default function ExternalLibsBrowser({
  files = {},
  activeFile = '',
  locale = 'ar',
  query = '',
  mobilePane = 'list',
  setMobilePane,
  onInjectFiles,
  onInsertSnippet,
  onNotify,
}) {
  const isEn = locale === 'en';
  const [category, setCategory] = useState('all');
  const [selectedId, setSelectedId] = useState(EXTERNAL_LIBRARIES_100[0]?.id || 'google-fonts');
  const [activeFontId, setActiveFontId] = useState(GOOGLE_FONTS_CATALOG[0]?.id || 'gf-cairo');
  const [fontGroup, setFontGroup] = useState('all');
  const [fontSearch, setFontSearch] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [iconQuery, setIconQuery] = useState('');
  const [fontSizePx, setFontSizePx] = useState(24);
  const [customFontSample, setCustomFontSample] = useState('');

  const sidebarListRef = useRef(null);
  const scrollHoldTimerRef = useRef(null);

  const stopHoldScroll = () => {
    if (scrollHoldTimerRef.current) {
      clearInterval(scrollHoldTimerRef.current);
      scrollHoldTimerRef.current = null;
    }
  };

  const scrollSidebarBy = (delta) => {
    sidebarListRef.current?.scrollBy({ top: delta, behavior: 'smooth' });
  };

  const scrollSidebarToEdge = (edge) => {
    const el = sidebarListRef.current;
    if (!el) return;
    el.scrollTo({ top: edge === 'top' ? 0 : el.scrollHeight, behavior: 'smooth' });
  };

  const startHoldScroll = (delta) => {
    stopHoldScroll();
    scrollSidebarBy(delta);
    scrollHoldTimerRef.current = setInterval(() => {
      if (sidebarListRef.current) sidebarListRef.current.scrollTop += delta * 0.45;
    }, 85);
  };

  useEffect(() => () => stopHoldScroll(), []);

  const joinedFilesText = useMemo(
    () =>
      Object.values(files || {})
        .filter((v) => typeof v === 'string')
        .join('\n'),
    [files]
  );

  const installedIds = useMemo(() => detectInstalledExternalLibs(files), [files]);

  const categoryCounts = useMemo(() => {
    const counts = { all: EXTERNAL_LIBRARIES_100.length };
    for (const item of EXTERNAL_LIBRARIES_100) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredLibs = useMemo(
    () => filterExternalLibraries(category, query),
    [category, query]
  );

  const selectedLib = useMemo(() => {
    return (
      filteredLibs.find((x) => x.id === selectedId) ||
      EXTERNAL_LIBRARIES_100.find((x) => x.id === selectedId) ||
      filteredLibs[0] ||
      EXTERNAL_LIBRARIES_100[0]
    );
  }, [filteredLibs, selectedId]);

  const fontCatalog = useMemo(
    () => (Array.isArray(selectedLib?.fontCatalog) ? selectedLib.fontCatalog : null),
    [selectedLib]
  );

  const fontGroupCounts = useMemo(() => {
    if (!fontCatalog) return {};
    const counts = { all: fontCatalog.length };
    for (const f of fontCatalog) {
      counts[f.fontGroup] = (counts[f.fontGroup] || 0) + 1;
    }
    return counts;
  }, [fontCatalog]);

  const filteredFonts = useMemo(() => {
    if (!fontCatalog) return [];
    const q = (fontSearch || '').trim().toLowerCase();
    return fontCatalog.filter((f) => {
      if (fontGroup !== 'all' && f.fontGroup !== fontGroup) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.descAr.toLowerCase().includes(q) ||
        f.descEn.toLowerCase().includes(q) ||
        f.fontGroup.toLowerCase().includes(q)
      );
    });
  }, [fontCatalog, fontGroup, fontSearch]);

  const activeFont = useMemo(() => {
    if (!fontCatalog) return null;
    return (
      fontCatalog.find((f) => f.id === activeFontId) ||
      filteredFonts[0] ||
      fontCatalog[0]
    );
  }, [fontCatalog, activeFontId, filteredFonts]);

  const effectiveLib = activeFont || selectedLib;

  // If global modal search matches a specific Google Font inside unified Google Fonts library, auto-focus it
  useEffect(() => {
    if (!fontCatalog) return;
    const q = String(query || '').trim().toLowerCase();
    if (!q || q === 'google fonts' || q === 'جوجل فونت') return;
    const match = fontCatalog.find((f) => f.name.toLowerCase().includes(q));
    if (match) {
      setActiveFontId(match.id);
    }
  }, [query, fontCatalog]);

  useEffect(() => {
    setIconQuery('');
    setCustomFontSample('');
  }, [selectedLib?.id]);

  // Dynamically load preview CSS for selected Font / Icon library (including all 66 Google Fonts batches)
  useEffect(() => {
    if (selectedLib?.previewCssUrl) {
      ensurePreviewStylesheet(selectedLib.previewCssUrl);
    }
    if (fontCatalog && fontCatalog.length > 0) {
      for (const batchUrl of buildGoogleFontsBatchUrls(fontCatalog, 14)) {
        ensurePreviewStylesheet(batchUrl);
      }
    }
  }, [selectedLib?.previewCssUrl, fontCatalog]);

  // Also preload Font Awesome & Google Material Symbols & Bootstrap Icons when browsing Icons tab
  useEffect(() => {
    if (category === 'icons' || selectedLib?.category === 'icons') {
      for (const item of EXTERNAL_LIBRARIES_100) {
        if (item.category === 'icons' && item.previewCssUrl) {
          ensurePreviewStylesheet(item.previewCssUrl);
        }
      }
    }
  }, [category, selectedLib?.category]);

  const cdnUrls = useMemo(() => extractCdnUrls(effectiveLib), [effectiveLib]);

  const totalIconsCount = useMemo(() => {
    if (Array.isArray(selectedLib?.iconSamples)) return selectedLib.iconSamples.length;
    if (Array.isArray(selectedLib?.materialSamples)) return selectedLib.materialSamples.length;
    return 0;
  }, [selectedLib]);

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (Array.isArray(selectedLib?.iconSamples)) {
      return selectedLib.iconSamples.filter(
        (ic) => !q || ic.name.toLowerCase().includes(q) || ic.cls.toLowerCase().includes(q)
      );
    }
    if (Array.isArray(selectedLib?.materialSamples)) {
      return selectedLib.materialSamples.filter((name) => !q || name.toLowerCase().includes(q));
    }
    return [];
  }, [selectedLib, iconQuery]);

  const copyText = async (txt, key, feedbackMsg) => {
    try {
      await navigator.clipboard?.writeText(String(txt || ''));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1500);
      if (feedbackMsg) onNotify?.(feedbackMsg);
    } catch {}
  };

  const handleLinkHtml = (libItem) => {
    const res = injectExternalLibSnippet(files, activeFile, libItem);
    if (res.changed) {
      onInjectFiles?.(res, libItem);
      onNotify?.(
        isEn
          ? `Linked ${libItem.name} inside ${res.targetFile}`
          : `تم ربط ${libItem.name} داخل ${res.targetFile} بنجاح`
      );
    } else if (res.alreadyPresent) {
      onNotify?.(
        isEn
          ? `${libItem.name} is already linked in ${res.targetFile}`
          : `${libItem.name} مربوطة بالفعل في ${res.targetFile}`
      );
    }
  };

  const handleLinkCss = (libItem) => {
    const res = injectExternalLibCssImport(files, activeFile, libItem);
    if (res.changed) {
      onInjectFiles?.(res, libItem);
      onNotify?.(
        isEn
          ? `Added CSS @import & rules for ${libItem.name} into ${res.targetFile}`
          : `تمت إضافة كود CSS (@import) لـ ${libItem.name} داخل ${res.targetFile}`
      );
    } else if (res.alreadyPresent) {
      onNotify?.(
        isEn
          ? `${libItem.name} is already in ${res.targetFile}`
          : `${libItem.name} مضافة بالفعل في ${res.targetFile}`
      );
    }
  };

  const handleInsertSnippet = (snippet, label) => {
    if (!snippet) return;
    if (onInsertSnippet) {
      onInsertSnippet(snippet, label);
    } else {
      const res = insertUsageSnippetIntoFiles(files, activeFile, snippet);
      if (res.changed) onInjectFiles?.(res, selectedLib);
    }
    onNotify?.(
      isEn
        ? `Inserted ${label || 'snippet'} into ${activeFile || 'project'}`
        : `تم إدراج ${label || 'الكود'} داخل ${activeFile || 'الملف الحالي'}`
    );
  };

  const handleRemoveLib = (libItem) => {
    const res = removeExternalLibSnippet(files, libItem);
    if (res.removedFrom?.length) {
      onInjectFiles?.({ files: res.files, targetFile: res.removedFrom[0] }, libItem);
      onNotify?.(
        isEn
          ? `Removed ${libItem.name} from ${res.removedFrom.join(', ')}`
          : `تمت إزالة ${libItem.name} من ${res.removedFrom.join('، ')}`
      );
    }
  };

  const isSelectedLinked = useMemo(() => {
    if (!effectiveLib) return false;
    if (activeFont && activeFont.detectRe) {
      return activeFont.detectRe.test(joinedFilesText);
    }
    return selectedLib ? installedIds.has(selectedLib.id) : false;
  }, [effectiveLib, activeFont, joinedFilesText, selectedLib, installedIds]);

  return (
    <div
      data-testid="external-libs-browser"
      className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden"
    >
      {/* SIDEBAR LIST */}
      <aside
        className={`${
          mobilePane === 'list' ? 'flex flex-1 md:flex-none' : 'hidden md:flex'
        } w-full md:w-[390px] lg:w-[430px] shrink-0 md:border-e border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f8f8f8] dark:bg-[#252526] flex-col min-h-0`}
      >
        {/* Categories */}
        <div className="shrink-0 p-2 border-b border-[#e5e5e5] dark:border-[#2b2b2b] flex flex-wrap items-center gap-1">
          {EXTERNAL_LIB_CATEGORIES.map((cat) => {
            const isActive = category === cat.id;
            const label =
              cat.id === 'all'
                ? isEn
                  ? `All (${categoryCounts.all})`
                  : `الكل (${categoryCounts.all})`
                : `${isEn ? cat.labelEn : cat.labelAr} (${categoryCounts[cat.id] || 0})`;
            return (
              <button
                key={cat.id}
                type="button"
                data-testid={`extlib-cat-${cat.id}`}
                onClick={() => {
                  setCategory(cat.id);
                  scrollSidebarToEdge('top');
                }}
                className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#007acc] text-white font-semibold'
                    : 'text-[#616161] dark:text-[#cccccc] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Library Items */}
        <div
          ref={sidebarListRef}
          data-testid="extlib-sidebar-list"
          className="flex-1 min-h-0 overflow-y-auto sidebar-scroll divide-y divide-[#ececec] dark:divide-[#2e2e32]"
        >
          {filteredLibs.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#858585]">
              {isEn ? 'No matching libraries found.' : 'لا توجد مكتبات مطابقة للبحث.'}
            </div>
          ) : (
            filteredLibs.map((item) => {
              const Icon = CATEGORY_ICON_MAP[item.category] || BookOpen;
              const isSel = selectedLib?.id === item.id;
              const isLinked = installedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  data-testid={`extlib-row-${item.id}`}
                  onClick={() => {
                    setSelectedId(item.id);
                    setMobilePane?.('detail');
                  }}
                  className={`px-3 py-2.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                    isSel
                      ? 'bg-[#094771]/12 dark:bg-[#094771]/45'
                      : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="w-9 h-9 rounded-md bg-[#007acc]/15 text-[#007acc] dark:text-sky-400 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1e1e1e] dark:text-white truncate">
                        {item.name}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          isLinked ? handleRemoveLib(item) : handleLinkHtml(item);
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                          isLinked
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-[#007acc] hover:bg-[#1f8ad2] text-white'
                        }`}
                      >
                        {isLinked
                          ? isEn
                            ? 'Linked ✓'
                            : 'مربوطة ✓'
                          : isEn
                            ? 'Link HTML'
                            : 'ربط بالملف'}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#616161] dark:text-[#9d9d9d] truncate mt-0.5">
                      {isEn ? item.descEn : item.descAr}
                    </p>
                    <div className="text-[10px] text-[#858585] font-mono tabular-nums mt-1 truncate">
                      {item.version} · {item.placement === 'body' ? '<body>' : '<head>'}
                      {Array.isArray(item.fontCatalog) ? ` · ${item.fontCatalog.length}+ fonts` : ''}
                      {item.iconSamples ? ` · ${item.iconSamples.length}+ icons` : ''}
                      {item.materialSamples ? ` · ${item.materialSamples.length}+ icons` : ''}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Sidebar Navigator */}
        <div className="shrink-0 px-2.5 py-1.5 border-t border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f0f0f0] dark:bg-[#1f1f23] flex items-center justify-between gap-2 text-[11px]">
          <span className="font-mono tabular-nums text-[#616161] dark:text-[#9d9d9d]">
            {isEn
              ? `${filteredLibs.length} / ${EXTERNAL_LIBRARIES_100.length} libraries`
              : `${filteredLibs.length} / ${EXTERNAL_LIBRARIES_100.length} مكتبة`}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollSidebarToEdge('top')}
              title={isEn ? 'Jump to Top' : 'أعلى القائمة'}
              className="inline-flex items-center gap-0.5 px-2 py-1 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] hover:border-[#007acc] hover:text-[#007acc]"
            >
              <ChevronsUp className="w-3.5 h-3.5" />
              <span>{isEn ? 'Top' : 'أعلى'}</span>
            </button>
            <button
              type="button"
              onPointerDown={() => startHoldScroll(-220)}
              onPointerUp={stopHoldScroll}
              onPointerLeave={stopHoldScroll}
              onPointerCancel={stopHoldScroll}
              className="p-1.5 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] hover:border-[#007acc]"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onPointerDown={() => startHoldScroll(220)}
              onPointerUp={stopHoldScroll}
              onPointerLeave={stopHoldScroll}
              onPointerCancel={stopHoldScroll}
              className="p-1.5 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] hover:border-[#007acc]"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollSidebarToEdge('bottom')}
              title={isEn ? 'Jump to Bottom' : 'أسفل القائمة'}
              className="inline-flex items-center gap-0.5 px-2 py-1 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] hover:border-[#007acc] hover:text-[#007acc]"
            >
              <ChevronsDown className="w-3.5 h-3.5" />
              <span>{isEn ? 'End' : 'أسفل'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT DETAIL PANE */}
      <main
        className={`${
          mobilePane === 'detail' ? 'block' : 'hidden md:block'
        } flex-1 min-w-0 min-h-0 overflow-y-auto sidebar-scroll p-4 sm:p-7 bg-white dark:bg-[#1e1e1e]`}
      >
        <div className="md:hidden mb-4 pb-3 border-b border-[#e5e5e5] dark:border-[#2b2b2b] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobilePane?.('list')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007acc]/15 text-[#007acc] dark:text-sky-400 text-xs font-bold"
          >
            {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            <span>{isEn ? 'Back to Libraries' : 'رجوع للمكتبات'}</span>
          </button>
        </div>

        {selectedLib && (
          <div className="max-w-3xl space-y-6">
            {/* Header & One-Click Link Actions */}
            <div className="flex flex-col gap-4 pb-5 border-b border-[#e5e5e5] dark:border-[#2b2b2b]">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-14 h-14 rounded-xl bg-[#007acc]/15 text-[#007acc] dark:text-sky-400 flex items-center justify-center shrink-0">
                    {(() => {
                      const Icon = CATEGORY_ICON_MAP[selectedLib.category] || BookOpen;
                      return <Icon className="w-7 h-7" />;
                    })()}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg sm:text-xl font-bold text-[#1e1e1e] dark:text-white">
                        {selectedLib.name}
                      </h3>
                      {activeFont && (
                        <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 text-[11px] font-bold">
                          {activeFont.name}
                        </span>
                      )}
                      {isSelectedLinked && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                          {isEn ? 'Linked in Project ✓' : 'مربوطة في المشروع ✓'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-[#616161] dark:text-[#9d9d9d]" dir="ltr">
                      {selectedLib.version} · Place in{' '}
                      <span className="text-[#007acc] dark:text-sky-400 font-semibold">
                        {effectiveLib.placement === 'body' ? '<body> (bottom)' : '<head>'}
                      </span>
                    </div>
                    <p className="text-xs text-[#444444] dark:text-[#cccccc] leading-relaxed pt-0.5">
                      {activeFont
                        ? isEn
                          ? `${activeFont.name}: ${activeFont.descEn}`
                          : `${activeFont.name}: ${activeFont.descAr}`
                        : isEn
                          ? selectedLib.descEn
                          : selectedLib.descAr}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="extlib-inject-html-btn"
                  onClick={() => handleLinkHtml(effectiveLib)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#007acc] hover:bg-[#1f8ad2] text-white text-xs font-semibold whitespace-nowrap shadow-sm"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>
                    {isSelectedLinked
                      ? isEn
                        ? `${effectiveLib.name} Linked ✓`
                        : `${effectiveLib.name} مربوط في HTML ✓`
                      : isEn
                        ? `Link ${activeFont ? activeFont.name : 'in HTML'} (${effectiveLib.placement === 'body' ? '<body>' : '<head>'})`
                        : `ربط ${activeFont ? activeFont.name : ''} في HTML (${effectiveLib.placement === 'body' ? 'قبل </body>' : 'داخل <head>'})`}
                  </span>
                </button>

                {effectiveLib.cssCode && (
                  <button
                    type="button"
                    data-testid="extlib-inject-css-btn"
                    onClick={() => handleLinkCss(effectiveLib)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold whitespace-nowrap shadow-sm"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Link via CSS (@import)' : 'ربط في ملف CSS (@import)'}</span>
                  </button>
                )}

                {effectiveLib.usageCode && (
                  <button
                    type="button"
                    data-testid="extlib-insert-usage-btn"
                    onClick={() =>
                      handleInsertSnippet(
                        effectiveLib.usageCode,
                        isEn ? `${effectiveLib.name} example` : `مثال ${effectiveLib.name}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Insert Usage Code into File' : 'إدراج كود الاستخدام بالملف'}</span>
                  </button>
                )}

                {isSelectedLinked && (
                  <button
                    type="button"
                    onClick={() => handleRemoveLib(effectiveLib)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Remove' : 'إزالة'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 1. UNIFIED GOOGLE FONTS STUDIO (All 66 Fonts inside 1 Google Fonts Library) */}
            {fontCatalog && activeFont && (
              <div
                data-testid="google-fonts-studio"
                className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 space-y-4"
              >
                {/* Top Controls: Group Tabs + Search + Font Size */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                    <Type className="w-4 h-4" />
                    <span>
                      {isEn
                        ? `Google Fonts Library (${filteredFonts.length} / ${fontCatalog.length} Fonts)`
                        : `متصفح خطوط جوجل فونت الكامل (${filteredFonts.length} / ${fontCatalog.length} خط)`}
                    </span>
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="text-[#616161] dark:text-[#9d9d9d]">
                      {isEn ? 'Preview Size:' : 'حجم المعاينة:'} {fontSizePx}px
                    </span>
                    <input
                      type="range"
                      min={14}
                      max={44}
                      value={fontSizePx}
                      onChange={(e) => setFontSizePx(Number(e.target.value))}
                      className="w-24 accent-[#007acc]"
                    />
                  </div>
                </div>

                {/* Font Category Filter Pills + Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    {GOOGLE_FONT_GROUPS.map((grp) => {
                      const isActive = fontGroup === grp.id;
                      const cnt = fontGroupCounts[grp.id] || 0;
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          data-testid={`gf-group-${grp.id}`}
                          onClick={() => setFontGroup(grp.id)}
                          className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                            isActive
                              ? 'bg-[#007acc] text-white font-semibold'
                              : 'bg-white dark:bg-[#1e1e1e] border border-[#dcdcdc] dark:border-[#3c3c3c] text-[#444444] dark:text-[#cccccc] hover:border-[#007acc]'
                          }`}
                        >
                          {isEn ? grp.labelEn : grp.labelAr} ({cnt})
                        </button>
                      );
                    })}
                  </div>
                  <div className="relative w-full sm:w-52 shrink-0">
                    <Search className="w-3.5 h-3.5 text-[#858585] absolute top-2 start-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={fontSearch}
                      onChange={(e) => setFontSearch(e.target.value)}
                      placeholder={isEn ? 'Search 66 fonts...' : 'ابحث في 66+ خط...'}
                      className="w-full ps-8 pe-6 py-1 rounded-md border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#1e1e1e] text-[11px] outline-none focus:border-[#007acc]"
                    />
                    {fontSearch && (
                      <button
                        type="button"
                        onClick={() => setFontSearch('')}
                        className="absolute top-1.5 end-2 text-[#858585]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Custom Sample Text Input */}
                <input
                  type="text"
                  value={customFontSample}
                  onChange={(e) => setCustomFontSample(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Type your own text to preview across all Google Fonts...'
                      : 'اكتب أي نص عربي أو إنجليزي لتجربة شكل جميع الخطوط مباشرة...'
                  }
                  className="w-full px-3 py-1.5 rounded-md border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#1e1e1e] text-xs outline-none focus:border-[#007acc]"
                />

                {/* Highlighted Live Preview Box for Active Font */}
                <div className="rounded-lg border border-sky-500/40 bg-white dark:bg-[#121212] p-4 space-y-2 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#ececec] dark:border-[#2a2a2a]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                        {activeFont.name}
                      </span>
                      <code dir="ltr" className="text-[10px] font-mono text-sky-600 dark:text-sky-400">
                        font-family: {activeFont.fontCssFamily};
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `font-family: ${activeFont.fontCssFamily};`,
                          `ff-${activeFont.id}`,
                          isEn ? 'Copied font-family CSS' : 'تم نسخ قاعدة font-family'
                        )
                      }
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] text-[10px]"
                    >
                      <Copy className="w-3 h-3" />
                      <span>
                        {copiedKey === `ff-${activeFont.id}`
                          ? isEn
                            ? 'Copied ✓'
                            : 'نُسخ ✓'
                          : isEn
                            ? 'Copy font-family'
                            : 'نسخ font-family'}
                      </span>
                    </button>
                  </div>
                  <div
                    dir="rtl"
                    style={{ fontFamily: activeFont.fontCssFamily, fontSize: `${fontSizePx}px` }}
                    className="text-[#1e1e1e] dark:text-white leading-snug break-words"
                  >
                    {customFontSample || activeFont.fontSampleAr}
                  </div>
                  <div
                    dir="ltr"
                    style={{
                      fontFamily: activeFont.fontCssFamily,
                      fontSize: `${Math.max(14, fontSizePx - 4)}px`,
                    }}
                    className="text-[#444444] dark:text-[#cccccc] leading-snug break-words"
                  >
                    {customFontSample || activeFont.fontSampleEn}
                  </div>
                </div>

                {/* All 66 Google Fonts Interactive Picker Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto sidebar-scroll pe-1">
                  {filteredFonts.map((font) => {
                    const isFontActive = activeFont.id === font.id;
                    const isFontLinked = font.detectRe?.test(joinedFilesText);
                    const previewLine =
                      customFontSample ||
                      (font.fontGroup === 'arabic' ? font.fontSampleAr : font.fontSampleEn);
                    return (
                      <div
                        key={font.id}
                        data-testid={`gf-card-${font.id}`}
                        onClick={() => setActiveFontId(font.id)}
                        className={`rounded-lg border p-3 cursor-pointer transition-all space-y-2 ${
                          isFontActive
                            ? 'border-[#007acc] bg-sky-500/10 ring-1 ring-[#007acc]/40'
                            : 'border-[#e0e0e0] dark:border-[#333333] bg-white dark:bg-[#18181b] hover:border-[#007acc]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#1e1e1e] dark:text-white truncate">
                              {font.name}
                            </span>
                            {isFontLinked && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold shrink-0">
                                {isEn ? 'Linked ✓' : 'مربوط ✓'}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveFontId(font.id);
                                handleLinkHtml(font);
                              }}
                              title={isEn ? `Link ${font.name} in HTML` : `ربط ${font.name} في HTML`}
                              className="px-1.5 py-0.5 rounded bg-[#007acc] hover:bg-[#1f8ad2] text-white text-[10px] font-semibold"
                            >
                              HTML
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveFontId(font.id);
                                handleLinkCss(font);
                              }}
                              title={isEn ? `Add ${font.name} to CSS` : `إضافة ${font.name} لملف CSS`}
                              className="px-1.5 py-0.5 rounded bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-semibold"
                            >
                              CSS
                            </button>
                          </div>
                        </div>
                        <div
                          dir={font.fontGroup === 'arabic' ? 'rtl' : 'ltr'}
                          style={{ fontFamily: font.fontCssFamily }}
                          className="text-base text-[#1e1e1e] dark:text-white truncate leading-snug"
                        >
                          {previewLine}
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10px] text-[#777777] dark:text-[#9d9d9d]">
                          <span className="truncate">{isEn ? font.descEn : font.descAr}</span>
                          <code dir="ltr" className="font-mono text-[9px] shrink-0 text-sky-600 dark:text-sky-400">
                            {font.fontGroup}
                          </code>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. INTERACTIVE ICONS CHEATSHEET (Font Awesome 294+, Bootstrap Icons, Material Symbols, Remix, Boxicons, Tabler, Devicon, Flags) */}
            {(Array.isArray(selectedLib.iconSamples) || Array.isArray(selectedLib.materialSamples)) && (
              <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                      <Shapes className="w-4 h-4" />
                      <span>
                        {isEn
                          ? `Interactive Icons (${filteredIcons.length} / ${totalIconsCount}) — Click to Copy or "+" to Insert`
                          : `أيقونات جاهزة (${filteredIcons.length} / ${totalIconsCount} أيقونة) — اضغط للنسخ أو + للإدراج`}
                      </span>
                    </h4>
                  </div>
                  <div className="relative w-full sm:w-52">
                    <Search className="w-3.5 h-3.5 text-[#858585] absolute top-2 start-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={iconQuery}
                      onChange={(e) => setIconQuery(e.target.value)}
                      placeholder={isEn ? 'Filter icons...' : 'بحث في الأيقونات...'}
                      className="w-full ps-8 pe-6 py-1 rounded-md border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#1e1e1e] text-[11px] outline-none focus:border-violet-500"
                    />
                    {iconQuery && (
                      <button
                        type="button"
                        onClick={() => setIconQuery('')}
                        className="absolute top-1.5 end-2 text-[#858585]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[460px] overflow-y-auto sidebar-scroll pe-1">
                  {Array.isArray(selectedLib.iconSamples)
                    ? filteredIcons.map((ic) => {
                        const snippet = ic.htmlTag || `<i class="${ic.cls}"></i>`;
                        const key = `ic-${ic.cls}`;
                        return (
                          <div
                            key={ic.cls}
                            className="group rounded-lg border border-[#e0e0e0] dark:border-[#333333] bg-white dark:bg-[#18181b] p-2.5 flex items-center justify-between gap-2 hover:border-[#007acc] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                copyText(
                                  snippet,
                                  key,
                                  isEn ? `Copied ${snippet}` : `تم نسخ ${snippet}`
                                )
                              }
                              className="flex items-center gap-2 min-w-0 text-start flex-1"
                              title={snippet}
                            >
                              <span className="w-7 h-7 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-base text-[#1e1e1e] dark:text-white shrink-0">
                                <i className={ic.cls} aria-hidden="true" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[11px] font-semibold text-[#1e1e1e] dark:text-white truncate">
                                  {copiedKey === key ? (isEn ? 'Copied ✓' : 'نُسخ ✓') : ic.name}
                                </span>
                                <span
                                  dir="ltr"
                                  className="block text-[9px] font-mono text-[#858585] truncate"
                                >
                                  {ic.cls}
                                </span>
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInsertSnippet(snippet, ic.name)}
                              title={isEn ? 'Insert into Active File' : 'إدراج في الملف المفتوح'}
                              className="p-1 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })
                    : filteredIcons.map((matName) => {
                        const snippet = `<span class="material-symbols-outlined">${matName}</span>`;
                        const key = `mat-${matName}`;
                        return (
                          <div
                            key={matName}
                            className="group rounded-lg border border-[#e0e0e0] dark:border-[#333333] bg-white dark:bg-[#18181b] p-2.5 flex items-center justify-between gap-2 hover:border-[#007acc] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                copyText(
                                  snippet,
                                  key,
                                  isEn ? `Copied ${snippet}` : `تم نسخ ${snippet}`
                                )
                              }
                              className="flex items-center gap-2 min-w-0 text-start flex-1"
                              title={snippet}
                            >
                              <span className="w-7 h-7 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#1e1e1e] dark:text-white shrink-0">
                                <span className="material-symbols-outlined text-[18px]">
                                  {matName}
                                </span>
                              </span>
                              <span className="min-w-0">
                                <span
                                  dir="ltr"
                                  className="block text-[11px] font-mono font-semibold text-[#1e1e1e] dark:text-white truncate"
                                >
                                  {copiedKey === key ? (isEn ? 'Copied ✓' : 'نُسخ ✓') : matName}
                                </span>
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInsertSnippet(snippet, matName)}
                              title={isEn ? 'Insert into Active File' : 'إدراج في الملف المفتوح'}
                              className="p-1 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                </div>
              </div>
            )}

            {/* 3. STEP-BY-STEP HOW TO LINK IN FILES */}
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                {isEn ? 'How to Link & Use in Your Files' : 'طريقة الربط والاستخدام في ملفات المشروع'}
              </div>
              <div className="text-xs text-[#333333] dark:text-[#dddddd] leading-relaxed whitespace-pre-line">
                {isEn ? effectiveLib.howEn : effectiveLib.howAr}
              </div>
            </div>

            {/* 4. DIRECT CDN LINKS */}
            {cdnUrls.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                  {isEn ? 'Direct CDN Link(s)' : 'الروابط المباشرة (CDN URLs)'}
                </div>
                <div className="space-y-1.5">
                  {cdnUrls.map((url, idx) => {
                    const key = `url-${effectiveLib.id}-${idx}`;
                    return (
                      <div
                        key={url}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#e0e0e0] dark:border-[#333333] bg-[#fafafa] dark:bg-[#16181d]"
                      >
                        <code
                          dir="ltr"
                          className="text-[11px] font-mono text-sky-700 dark:text-sky-300 truncate flex-1"
                        >
                          {url}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(url, key, isEn ? 'CDN URL copied' : 'تم نسخ رابط المكتبة')
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] bg-white dark:bg-[#252526] text-[11px] shrink-0"
                        >
                          {copiedKey === key ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>
                            {copiedKey === key
                              ? isEn
                                ? 'Copied'
                                : 'تم النسخ'
                              : isEn
                                ? 'Copy URL'
                                : 'نسخ الرابط'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. HTML LINK / SCRIPT TAG */}
            {effectiveLib.htmlTag && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                    {isEn
                      ? `HTML Tag (${effectiveLib.placement === 'body' ? 'Place before </body>' : 'Place inside <head>'})`
                      : `وسم الربط في HTML (${effectiveLib.placement === 'body' ? 'يوضع قبل </body>' : 'يوضع داخل <head>'})`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleLinkHtml(effectiveLib)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#007acc] hover:bg-[#1f8ad2] text-white text-[11px] font-semibold"
                    >
                      <Link2 className="w-3 h-3" />
                      <span>{isEn ? 'Inject in HTML' : 'ربط في HTML'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          effectiveLib.htmlTag,
                          'html-tag',
                          isEn ? 'HTML tag copied' : 'تم نسخ وسم HTML'
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] text-[11px]"
                    >
                      <Copy className="w-3 h-3" />
                      <span>
                        {copiedKey === 'html-tag'
                          ? isEn
                            ? 'Copied'
                            : 'تم النسخ'
                          : isEn
                            ? 'Copy'
                            : 'نسخ'}
                      </span>
                    </button>
                  </div>
                </div>
                <pre
                  dir="ltr"
                  className="p-3 rounded-lg bg-[#0d1117] text-sky-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap"
                >
                  {effectiveLib.htmlTag}
                </pre>
              </div>
            )}

            {/* 6. CSS @IMPORT & RULES */}
            {effectiveLib.cssCode && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                    {isEn ? 'CSS Linking (@import & Font Rule)' : 'طريقة الربط داخل ملف CSS'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleLinkCss(effectiveLib)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-semibold"
                    >
                      <FileCode2 className="w-3 h-3" />
                      <span>{isEn ? 'Add to CSS File' : 'إضافة لملف CSS'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          effectiveLib.cssCode,
                          'css-code',
                          isEn ? 'CSS code copied' : 'تم نسخ كود CSS'
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] text-[11px]"
                    >
                      <Copy className="w-3 h-3" />
                      <span>
                        {copiedKey === 'css-code'
                          ? isEn
                            ? 'Copied'
                            : 'تم النسخ'
                          : isEn
                            ? 'Copy'
                            : 'نسخ'}
                      </span>
                    </button>
                  </div>
                </div>
                <pre
                  dir="ltr"
                  className="p-3 rounded-lg bg-[#0d1117] text-violet-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap"
                >
                  {effectiveLib.cssCode}
                </pre>
              </div>
            )}

            {/* 7. ESM IMPORT (if available) */}
            {effectiveLib.esmImport && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                    {isEn ? 'JavaScript / ES Module Import' : 'الاستيراد داخل ملف JS / React'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        effectiveLib.esmImport,
                        'esm-code',
                        isEn ? 'ESM import copied' : 'تم نسخ كود الاستيراد'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] text-[11px]"
                  >
                    <Copy className="w-3 h-3" />
                    <span>
                      {copiedKey === 'esm-code'
                        ? isEn
                          ? 'Copied'
                          : 'تم النسخ'
                        : isEn
                          ? 'Copy'
                          : 'نسخ'}
                    </span>
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="p-3 rounded-lg bg-[#0d1117] text-amber-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap"
                >
                  {effectiveLib.esmImport}
                </pre>
              </div>
            )}

            {/* 8. READY USAGE CODE SNIPPET */}
            {effectiveLib.usageCode && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                    {isEn ? 'Usage Code Example' : 'كود الاستخدام الجاهز'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleInsertSnippet(
                          effectiveLib.usageCode,
                          isEn ? `${effectiveLib.name} snippet` : `كود ${effectiveLib.name}`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{isEn ? 'Insert into Active File' : 'إدراج في الملف المفتوح'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          effectiveLib.usageCode,
                          'usage-code',
                          isEn ? 'Usage code copied' : 'تم نسخ كود الاستخدام'
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] text-[11px]"
                    >
                      <Copy className="w-3 h-3" />
                      <span>
                        {copiedKey === 'usage-code'
                          ? isEn
                            ? 'Copied'
                            : 'تم النسخ'
                          : isEn
                            ? 'Copy'
                            : 'نسخ'}
                      </span>
                    </button>
                  </div>
                </div>
                <pre
                  dir="ltr"
                  className="p-3 rounded-lg bg-[#0d1117] text-emerald-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap"
                >
                  {effectiveLib.usageCode}
                </pre>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
