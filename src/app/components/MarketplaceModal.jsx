'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Blocks,
  Check,
  ChevronsDown,
  ChevronsUp,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Maximize2,
  Minimize2,
  Package,
  PackagePlus,
  Palette,
  Play,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  EDITOR_THEMES,
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_EXTENSIONS,
  browseOpenVsxRegistry,
  loadCustomMarketplaceExtensions,
  removeCustomMarketplaceExtension,
  resetAllInstalledExtensions,
  resolveExtensionAction,
  saveCustomMarketplaceExtension,
  searchOpenVsxRegistry,
} from '../lib/marketplaceCatalog';
import {
  CDN_CATALOG,
  CDN_CATEGORIES,
  browseNpmEcosystem,
  buildCustomCdnPackage,
  detectInstalledCdnPackages,
  injectCdnPackageIntoFiles,
  removeCdnPackageFromFiles,
  searchNpmRegistry,
} from '../lib/cdnPackageCatalog';
import {
  AI_PROVIDERS,
  detectProviderFromKey,
  loadActiveAiProvider,
  loadAiKeysMap,
  loadUserAiCredentials,
  saveActiveAiProvider,
  saveAiKeyForProvider,
} from '../lib/aiPluginsEngine';
import { EXTERNAL_LIBRARIES_100 } from '../lib/externalLibsCatalog';
import ExternalLibsBrowser from './ExternalLibsBrowser';

export default function MarketplaceModal({
  open,
  onClose,
  initialTab = 'extensions', // 'extensions' | 'libraries' | 'packages' | 'installed' | 'ai-keys'
  locale = 'ar',
  files = {},
  activeFile = '',
  installedExtensions = {},
  onToggleExtension,
  editorThemeId = 'default',
  onSelectEditorTheme,
  onRunExtensionAction,
  onOpenToolPlugin,
  onInjectCdnResult,
  onUninstallCdnPackage,
  onInsertCodeSnippet,
  onResetAllInstalled,
}) {
  const isEn = locale === 'en';
  const dir = isEn ? 'ltr' : 'rtl';

  const [modeTab, setModeTab] = useState(initialTab || 'extensions');
  const [mobilePane, setMobilePane] = useState('list'); // 'list' | 'detail'
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [query, setQuery] = useState('');
  const [extCategory, setExtCategory] = useState('all');
  const [pkgCategory, setPkgCategory] = useState('all');
  const [selectedExtId, setSelectedExtId] = useState(MARKETPLACE_EXTENSIONS[0]?.id || 'error-lens');
  const [selectedPkg, setSelectedPkg] = useState(CDN_CATALOG[0] || null);
  const [detailSubTab, setDetailSubTab] = useState('readme'); // 'readme' | 'features' | 'changelog'
  const [syncPackageJson, setSyncPackageJson] = useState(true);
  const [customPkgInput, setCustomPkgInput] = useState('');
  const [npmResults, setNpmResults] = useState([]);
  const [npmLoading, setNpmLoading] = useState(false);
  const [npmOffset, setNpmOffset] = useState(0);
  const [customExtensions, setCustomExtensions] = useState([]);
  const [openVsxResults, setOpenVsxResults] = useState([]);
  const [openVsxLoading, setOpenVsxLoading] = useState(false);
  const [openVsxOffset, setOpenVsxOffset] = useState(0);
  const [visibleCount, setVisibleCount] = useState(80);
  const [statusNotice, setStatusNotice] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Multi-provider BYOK AI Key state (8 providers, zero manual model selection)
  const [activeProvider, setActiveProvider] = useState('gemini');
  const [keysMap, setKeysMap] = useState({});
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keySavedToast, setKeySavedToast] = useState(false);

  const sidebarListRef = useRef(null);
  const scrollHoldTimerRef = useRef(null);

  const stopHoldScroll = () => {
    if (scrollHoldTimerRef.current) {
      clearInterval(scrollHoldTimerRef.current);
      scrollHoldTimerRef.current = null;
    }
  };

  const scrollSidebarBy = (delta) => {
    const el = sidebarListRef.current;
    if (!el) return;
    el.scrollBy({ top: delta, behavior: 'smooth' });
  };

  const scrollSidebarToEdge = (edge) => {
    const el = sidebarListRef.current;
    if (!el) return;
    el.scrollTo({
      top: edge === 'top' ? 0 : el.scrollHeight,
      behavior: 'smooth',
    });
  };

  const startHoldScroll = (delta) => {
    stopHoldScroll();
    scrollSidebarBy(delta);
    scrollHoldTimerRef.current = setInterval(() => {
      if (sidebarListRef.current) {
        sidebarListRef.current.scrollTop += delta * 0.45;
      }
    }, 85);
  };

  useEffect(() => () => stopHoldScroll(), []);

  useEffect(() => {
    if (!open) return;
    setModeTab(initialTab || 'extensions');
    setMobilePane('list');
    setIsFullscreen(true);
    setCustomExtensions(loadCustomMarketplaceExtensions());
    const creds = loadUserAiCredentials();
    const map = loadAiKeysMap();
    const prov = creds.provider || loadActiveAiProvider();
    setActiveProvider(prov);
    setKeysMap(map);
    setKeyInput(map[prov] || creds.apiKey || '');
  }, [open, initialTab]);

  useEffect(() => {
    setVisibleCount(80);
  }, [modeTab, query, extCategory, pkgCategory]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Live npm registry search when inside packages tab
  useEffect(() => {
    if (!open || modeTab !== 'packages') return;
    const q = query.trim();
    if (q.length < 2) {
      setNpmResults([]);
      setNpmOffset(0);
      setNpmLoading(false);
      return;
    }
    let cancelled = false;
    setNpmLoading(true);
    setNpmOffset(0);
    const timer = setTimeout(async () => {
      const list = await searchNpmRegistry(q, 24, 0);
      if (!cancelled) {
        setNpmResults(list);
        setNpmOffset(list.length);
        setNpmLoading(false);
      }
    }, 320);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, modeTab, query]);

  // Live Open VSX registry search when inside extensions tab
  useEffect(() => {
    if (!open || modeTab !== 'extensions') return;
    const q = query.trim();
    if (q.length < 2) {
      setOpenVsxResults([]);
      setOpenVsxOffset(0);
      setOpenVsxLoading(false);
      return;
    }
    let cancelled = false;
    setOpenVsxLoading(true);
    setOpenVsxOffset(0);
    const timer = setTimeout(async () => {
      const list = await searchOpenVsxRegistry(q, 24, 0);
      if (!cancelled) {
        setOpenVsxResults(list);
        setOpenVsxOffset(list.length);
        setOpenVsxLoading(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, modeTab, query]);

  const installedCdnIds = useMemo(() => detectInstalledCdnPackages(files), [files]);

  const allAvailableExtensions = useMemo(() => {
    if (!customExtensions.length) return MARKETPLACE_EXTENSIONS;
    const seen = new Set(MARKETPLACE_EXTENSIONS.map((e) => e.id));
    const extras = customExtensions.filter((e) => e?.id && !seen.has(e.id));
    return [...extras, ...MARKETPLACE_EXTENSIONS];
  }, [customExtensions]);

  const filteredExtensions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allAvailableExtensions.filter((ext) => {
      const isInst = installedExtensions[ext.id] !== false && (ext.isOpenVsx ? Boolean(installedExtensions[ext.id]) : true);
      if (modeTab === 'installed' && !isInst) return false;
      if (extCategory === 'installed' && !isInst) return false;
      if (extCategory !== 'all' && extCategory !== 'installed' && ext.category !== extCategory) {
        return false;
      }
      if (!q) return true;
      return (
        ext.name.toLowerCase().includes(q) ||
        ext.vscodeId.toLowerCase().includes(q) ||
        ext.publisher.toLowerCase().includes(q) ||
        ext.shortAr.toLowerCase().includes(q) ||
        ext.shortEn.toLowerCase().includes(q)
      );
    });
  }, [allAvailableExtensions, query, extCategory, modeTab, installedExtensions]);

  const filteredCuratedPkgs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CDN_CATALOG.filter((pkg) => {
      if (pkgCategory !== 'all' && pkg.category !== pkgCategory) return false;
      if (!q) return true;
      return (
        pkg.name.toLowerCase().includes(q) ||
        (pkg.npmName || '').toLowerCase().includes(q) ||
        pkg.descAr.toLowerCase().includes(q) ||
        pkg.descEn.toLowerCase().includes(q) ||
        pkg.id.toLowerCase().includes(q)
      );
    });
  }, [query, pkgCategory]);

  const activeExtension = useMemo(() => {
    return (
      filteredExtensions.find((e) => e.id === selectedExtId) ||
      openVsxResults.find((e) => e.id === selectedExtId) ||
      allAvailableExtensions.find((e) => e.id === selectedExtId) ||
      filteredExtensions[0] ||
      allAvailableExtensions[0]
    );
  }, [filteredExtensions, openVsxResults, allAvailableExtensions, selectedExtId]);

  const activePackage = useMemo(() => {
    if (selectedPkg) return selectedPkg;
    return filteredCuratedPkgs[0] || CDN_CATALOG[0];
  }, [selectedPkg, filteredCuratedPkgs]);

  if (!open) return null;

  const showToast = (msg) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 2800);
  };

  const copyText = async (txt, id) => {
    try {
      await navigator.clipboard?.writeText(String(txt || ''));
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {}
  };

  const handleInstallPkg = (pkg) => {
    const res = injectCdnPackageIntoFiles(files, activeFile, pkg, { syncPackageJson });
    onInjectCdnResult?.(res, pkg);
    showToast(
      res.alreadyPresent
        ? isEn
          ? `${pkg.name} is already linked in ${res.targetFile}`
          : `حزمة ${pkg.name} مضافة بالفعل في ${res.targetFile}`
        : isEn
          ? `Installed ${pkg.name} into ${res.targetFile}`
          : `تم تثبيت ${pkg.name} داخل ${res.targetFile}`
    );
  };

  const handleRemovePkg = (pkg) => {
    const res = removeCdnPackageFromFiles(files, pkg);
    if (onUninstallCdnPackage) {
      onUninstallCdnPackage(res, pkg);
    } else if (res.removedFrom?.length) {
      onInjectCdnResult?.({ files: res.files, targetFile: res.removedFrom[0], alreadyPresent: false }, pkg);
    }
    showToast(isEn ? `Uninstalled ${pkg.name}` : `تمت إزالة ${pkg.name} من المشروع`);
  };

  const handleLoadMoreNpm = async () => {
    setNpmLoading(true);
    const q = query.trim();
    const batch =
      q.length >= 2
        ? await searchNpmRegistry(q, 24, npmOffset)
        : await browseNpmEcosystem(pkgCategory, npmOffset, 24);
    setNpmResults((prev) => {
      const seen = new Set(prev.map((x) => x.id));
      return [...prev, ...batch.filter((x) => !seen.has(x.id))];
    });
    setNpmOffset((prev) => prev + batch.length);
    setNpmLoading(false);
  };

  const handleLoadMoreOpenVsx = async () => {
    setOpenVsxLoading(true);
    const q = query.trim();
    const batch =
      q.length >= 2
        ? await searchOpenVsxRegistry(q, 24, openVsxOffset)
        : await browseOpenVsxRegistry(extCategory, openVsxOffset, 24);
    setOpenVsxResults((prev) => {
      const seen = new Set(prev.map((x) => x.id));
      return [...prev, ...batch.filter((x) => !seen.has(x.id))];
    });
    setOpenVsxOffset((prev) => prev + batch.length);
    setOpenVsxLoading(false);
  };

  const handleToggleExtItem = (ext) => {
    const wasInstalled =
      installedExtensions[ext.id] !== false &&
      (ext.isOpenVsx ? Boolean(installedExtensions[ext.id]) : true);
    if (ext?.isOpenVsx) {
      if (wasInstalled) {
        setCustomExtensions(removeCustomMarketplaceExtension(ext.id));
      } else {
        setCustomExtensions(saveCustomMarketplaceExtension(ext));
      }
    }
    onToggleExtension?.(ext.id);
    if (!wasInstalled) {
      const resolved = resolveExtensionAction(ext);
      showToast(
        resolved.type === 'open-copilot'
          ? isEn
            ? `${ext.name} installed! Click "Open Copilot" below or the Copilot ✨ icon on the editor bar.`
            : `تم تثبيت ${ext.name}! اضغط «فتح» بالأسفل أو أيقونة Copilot ✨ في شريط المحرر بالأعلى لاستخدامه فوراً.`
          : isEn
            ? `${ext.name} installed and activated in your IDE!`
            : `تم تثبيت وتفعيل ${ext.name} داخل المحرر بنجاح!`
      );
    }
  };

  const handleUseInstalledExtension = (ext) => {
    const resolved = resolveExtensionAction(ext);
    if (resolved.type === 'theme') {
      const isCurrentTheme = editorThemeId === resolved.themeId;
      onSelectEditorTheme?.(isCurrentTheme ? 'default' : resolved.themeId);
      return;
    }
    if (resolved.type === 'plugin') {
      onOpenToolPlugin?.(resolved.pluginId);
      return;
    }
    onRunExtensionAction?.(resolved.type, ext);
  };

  const installedExtCount = allAvailableExtensions.filter(
    (e) => installedExtensions[e.id] !== false && (e.isOpenVsx ? Boolean(installedExtensions[e.id]) : true)
  ).length;
  const installedPkgCount = CDN_CATALOG.filter(
    (p) => installedCdnIds.has(p.id) || (p.npmName && installedCdnIds.has(p.npmName))
  ).length;

  const activeProviderMeta = AI_PROVIDERS.find((p) => p.id === activeProvider) || AI_PROVIDERS[0];
  const currentSavedKey = String(keysMap[activeProvider] || '').trim();
  const connectedProviderCount = AI_PROVIDERS.filter((p) => Boolean(String(keysMap[p.id] || '').trim())).length;

  return (
    <div
      dir={dir}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 ${
        isFullscreen ? 'p-0' : 'p-0 sm:p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'VS Code Extensions & Packages Marketplace' : 'متجر الإضافات والحزم'}
      onClick={onClose}
    >
      <div
        data-testid="vscode-marketplace-modal"
        onClick={(e) => e.stopPropagation()}
        className={`w-full flex flex-col bg-white dark:bg-[#1e1e1e] text-[#1e1e1e] dark:text-[#cccccc] shadow-2xl overflow-hidden ${
          isFullscreen
            ? 'h-[100dvh] rounded-none border-0'
            : 'h-[100dvh] sm:h-[92vh] sm:max-w-6xl sm:rounded-xl border-0 sm:border border-[#d4d4d4] dark:border-[#2d2d30]'
        }`}
      >
        {/* Top Marketplace Bar — Title + Pinned Exit Button Always on Top Row */}
        <header className="shrink-0 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f3f3f3] dark:bg-[#252526] flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#007acc] text-white flex items-center justify-center shrink-0">
                <Blocks className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#1e1e1e] dark:text-white truncate">
                  {isEn ? 'Extensions & Packages Marketplace' : 'متجر الإضافات والحزم الاحترافي'}
                </h2>
                <p className="text-[11px] text-[#616161] dark:text-[#9d9d9d] truncate tabular-nums">
                  {isEn
                    ? `${allAvailableExtensions.length}+ Extensions + Unlimited Open VSX · ${CDN_CATALOG.length}+ Packages + Unlimited npm`
                    : `${allAvailableExtensions.length}+ إضافة + Open VSX بلا حدود · ${CDN_CATALOG.length}+ حزمة + سجل npm بلا حدود`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsFullscreen((v) => !v)}
                title={isFullscreen ? (isEn ? 'Windowed Mode' : 'تصغير النافذة') : isEn ? 'Fullscreen' : 'ملء الشاشة'}
                className="hidden sm:inline-flex p-1.5 rounded-md text-[#616161] dark:text-[#cccccc] hover:bg-black/10 dark:hover:bg-white/10"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                data-testid="marketplace-close-btn"
                onClick={onClose}
                aria-label={isEn ? 'Close Marketplace' : 'إغلاق المتجر'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-500 hover:text-white text-xs font-bold transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
                <span>{isEn ? 'Exit' : 'خروج'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {[
              {
                id: 'extensions',
                ar: `الإضافات (${allAvailableExtensions.length}+)`,
                en: `Extensions (${allAvailableExtensions.length}+)`,
              },
              {
                id: 'libraries',
                ar: `مكتبات +${EXTERNAL_LIBRARIES_100.length} (Fonts & Icons)`,
                en: `${EXTERNAL_LIBRARIES_100.length}+ Libs (Fonts & Icons)`,
              },
              {
                id: 'packages',
                ar: `حزم npm و CDN (${CDN_CATALOG.length}+)`,
                en: `npm / CDN (${CDN_CATALOG.length}+)`,
              },
              {
                id: 'installed',
                ar: `المثبتة (${installedExtCount + installedPkgCount})`,
                en: `Installed (${installedExtCount + installedPkgCount})`,
              },
              {
                id: 'ai-keys',
                ar: `مفاتيح AI (${connectedProviderCount}/${AI_PROVIDERS.length})`,
                en: `AI Keys (${connectedProviderCount}/${AI_PROVIDERS.length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`marketplace-tab-${tab.id}`}
                onClick={() => {
                  setModeTab(tab.id);
                  setMobilePane('list');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  modeTab === tab.id
                    ? 'bg-[#007acc] text-white font-semibold'
                    : 'bg-white dark:bg-[#2d2d30] text-[#444444] dark:text-[#cccccc] border border-[#dcdcdc] dark:border-[#3c3c3c] hover:border-[#007acc]'
                }`}
              >
                {isEn ? tab.en : tab.ar}
              </button>
            ))}
          </div>

          {/* Search & Quick Filter Row */}
          {modeTab !== 'ai-keys' && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#858585] absolute top-2.5 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  data-testid="marketplace-search-input"
                  placeholder={
                    modeTab === 'libraries'
                      ? isEn
                        ? 'Search 120+ libs (Google Fonts, Cairo, Font Awesome, Bootstrap Icons, GSAP, Chart.js)...'
                        : 'ابحث في +122 مكتبة (Google Fonts، Cairo، Font Awesome، أيقونات، GSAP، Chart.js)...'
                      : modeTab === 'packages'
                        ? isEn
                          ? 'Search curated CDN libraries or live npm registry (e.g. gsap, zod, three)...'
                          : 'ابحث في المكتبات الجاهزة أو سجل npm الحقيقي (مثل gsap, zod, chart.js)...'
                        : isEn
                          ? 'Search Extensions in Marketplace (Themes, Error Lens, Rainbow Brackets, Snippets, AI)...'
                          : 'ابحث في متجر الإضافات (سمات، Error Lens، Rainbow Brackets، اختصارات، AI)...'
                  }
                  className="w-full ps-9 pe-8 py-1.5 rounded-md border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#1e1e1e] text-xs outline-none focus:border-[#007acc]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute top-2 end-2.5 text-[#858585] hover:text-[#1e1e1e] dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {modeTab === 'packages' && (
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    dir="ltr"
                    value={customPkgInput}
                    onChange={(e) => setCustomPkgInput(e.target.value)}
                    placeholder={isEn ? 'npm pkg name...' : 'اسم حزمة npm...'}
                    className="w-40 px-2.5 py-1.5 rounded-md border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#1e1e1e] text-xs font-mono outline-none focus:border-[#007acc]"
                  />
                  <button
                    type="button"
                    disabled={!customPkgInput.trim()}
                    onClick={() => {
                      const pkg = buildCustomCdnPackage(customPkgInput);
                      if (pkg) {
                        handleInstallPkg(pkg);
                        setSelectedPkg(pkg);
                      }
                      setCustomPkgInput('');
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#007acc] hover:bg-[#1f8ad2] disabled:opacity-40 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    {isEn ? 'Install npm' : 'تثبيت npm'}
                  </button>
                </div>
              )}
            </div>
          )}

          {statusNotice && (
            <div className="px-3 py-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
              {statusNotice}
            </div>
          )}
        </header>

        {/* TAB 4: MULTI-PROVIDER AI KEYS (8 TOOLS, ZERO FORCED MODEL SELECTION) */}
        {modeTab === 'ai-keys' ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-7 space-y-6">
            <div className="max-w-4xl mx-auto space-y-5">
              <div className="border-b border-[#e5e5e5] dark:border-[#2b2b2b] pb-4 space-y-1">
                <h3 className="text-base font-bold text-[#1e1e1e] dark:text-white flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#007acc]" />
                  <span>
                    {isEn
                      ? `Bring Your Own AI Key — ${AI_PROVIDERS.length} Supported Providers (Auto Model Detection)`
                      : `ربط مفتاح الذكاء الاصطناعي الشخصي — ${AI_PROVIDERS.length} نماذج عالمية (تشغيل تلقائي بدون تحديد نموذج)`}
                  </span>
                </h3>
                <p className="text-xs text-[#616161] dark:text-[#9d9d9d] leading-relaxed">
                  {isEn
                    ? 'Choose any provider below (including GitHub Copilot, Gemini, OpenAI, Claude, etc.) and paste your API key. Keys stay in your browser localStorage only. CodeLab automatically discovers the working model enabled on your key.'
                    : `اختر أي نموذج من النماذج الـ ${AI_PROVIDERS.length} أدناه (مثل GitHub Copilot و Gemini و OpenAI و Claude) وألصق مفتاحك الشخصي. تُحفظ المفاتيح في متصفحك فقط ويتم تشغيل النموذج تلقائياً.`}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {AI_PROVIDERS.map((prov) => {
                  const isActive = activeProvider === prov.id;
                  const isConnected = Boolean(String(keysMap[prov.id] || '').trim());
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => {
                        setActiveProvider(prov.id);
                        saveActiveAiProvider(prov.id);
                        setKeyInput(keysMap[prov.id] || '');
                      }}
                      className={`p-3 rounded-lg border text-start transition-colors space-y-1 ${
                        isActive
                          ? 'border-[#007acc] bg-[#007acc]/10'
                          : 'border-[#e0e0e0] dark:border-[#333333] bg-[#fafafa] dark:bg-[#252526] hover:border-[#007acc]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">{prov.name}</span>
                        <span
                          className={`text-[10px] font-mono ${
                            isConnected
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                              : 'text-[#858585]'
                          }`}
                        >
                          {isConnected ? (isEn ? 'Connected ✓' : 'متصل ✓') : prov.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#616161] dark:text-[#9d9d9d] line-clamp-2">
                        {isEn ? prov.descEn : prov.descAr}
                      </p>
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleaned = keyInput.trim();
                  const detected = detectProviderFromKey(cleaned);
                  const target = detected || activeProvider;
                  setActiveProvider(target);
                  saveActiveAiProvider(target);
                  const nextMap = saveAiKeyForProvider(target, cleaned);
                  setKeysMap(nextMap);
                  setKeySavedToast(true);
                  setTimeout(() => setKeySavedToast(false), 1800);
                  showToast(
                    isEn
                      ? `Saved key for ${AI_PROVIDERS.find((x) => x.id === target)?.name || target}`
                      : `تم حفظ المفتاح للأداة ${AI_PROVIDERS.find((x) => x.id === target)?.name || target}`
                  );
                }}
                className="rounded-lg border border-[#e0e0e0] dark:border-[#333333] bg-[#fafafa] dark:bg-[#252526] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#1e1e1e] dark:text-white">
                    {activeProviderMeta.name} — {isEn ? 'API Key' : 'مفتاح التشغيل'}
                  </span>
                  <span className="text-[11px] text-[#616161] dark:text-[#9d9d9d] font-mono">
                    {activeProviderMeta.docsUrl} · {isEn ? 'Auto Model Mode' : 'تحديد تلقائي للنموذج'}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <input
                      dir="ltr"
                      type={showKey ? 'text' : 'password'}
                      value={keyInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setKeyInput(val);
                        const detected = detectProviderFromKey(val);
                        if (detected && detected !== activeProvider) {
                          setActiveProvider(detected);
                          saveActiveAiProvider(detected);
                        }
                      }}
                      placeholder={activeProviderMeta.placeholder}
                      className="w-full pe-9 ps-3 py-2 rounded-md border border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#1e1e1e] text-xs font-mono outline-none focus:border-[#007acc]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((v) => !v)}
                      className="absolute inset-y-0 end-2.5 flex items-center text-[#858585] hover:text-[#1e1e1e] dark:hover:text-white"
                    >
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#007acc] hover:bg-[#1f8ad2] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{keySavedToast ? (isEn ? 'Saved!' : 'تم الحفظ!') : isEn ? 'Save Key' : 'حفظ المفتاح'}</span>
                  </button>

                  {currentSavedKey && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextMap = saveAiKeyForProvider(activeProvider, '');
                        setKeysMap(nextMap);
                        setKeyInput('');
                      }}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-md border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Remove' : 'حذف'}</span>
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        ) : modeTab === 'libraries' ? (
          <ExternalLibsBrowser
            files={files}
            activeFile={activeFile}
            locale={locale}
            query={query}
            mobilePane={mobilePane}
            setMobilePane={setMobilePane}
            onInjectFiles={(res, libItem) => onInjectCdnResult?.(res, libItem)}
            onInsertSnippet={(snippet, label) => onInsertCodeSnippet?.(snippet, label)}
            onNotify={showToast}
          />
        ) : (
          /* SPLIT-PANE VS CODE MARKETPLACE LAYOUT (Full-pane switcher on mobile) */
          <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
            {/* SIDEBAR (Right side in Arabic RTL): WRAPPED FILTERS + SMOOTH SCROLLABLE LIST + QUICK UP/DOWN BAR */}
            <aside
              className={`${
                mobilePane === 'list' ? 'flex flex-1 md:flex-none' : 'hidden md:flex'
              } w-full md:w-[380px] lg:w-[420px] shrink-0 md:border-e border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f8f8f8] dark:bg-[#252526] flex-col min-h-0`}
            >
              {/* Category Filter Strip */}
              <div className="shrink-0 p-2 border-b border-[#e5e5e5] dark:border-[#2b2b2b] flex flex-wrap items-center gap-1">
                {(modeTab === 'packages' ? CDN_CATEGORIES : MARKETPLACE_CATEGORIES).map((cat) => {
                  const activeCat = modeTab === 'packages' ? pkgCategory : extCategory;
                  const isActive = activeCat === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        modeTab === 'packages' ? setPkgCategory(cat.id) : setExtCategory(cat.id);
                        scrollSidebarToEdge('top');
                      }}
                      className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'bg-[#007acc] text-white'
                          : 'text-[#616161] dark:text-[#cccccc] hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      {isEn ? cat.en : cat.ar}
                    </button>
                  );
                })}
              </div>

              {/* Scrollable List with Prominent Draggable Scrollbar */}
              <div
                ref={sidebarListRef}
                data-testid="marketplace-sidebar-list"
                className="flex-1 min-h-0 overflow-y-auto sidebar-scroll divide-y divide-[#ececec] dark:divide-[#2e2e32]"
              >
                {modeTab === 'installed' ? (
                  <div className="p-4 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {isEn ? 'Manage & Uninstall Installed Extensions & Packages' : 'إدارة وإزالة الإضافات والحزم المثبتة في المشروع'}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllInstalled?.();
                          showToast(isEn ? 'All extensions and packages reset to default' : 'تمت إعادة تعيين جميع الإضافات والحزم للوضع الافتراضي');
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                      >
                        {isEn ? 'Reset All to Default' : 'إعادة ضبط كافة الإضافات للافتراضي'}
                      </button>
                    </div>
                    {/* Installed Extensions Section */}
                    <div className="space-y-2.5">
                      <div className="text-[11px] font-bold text-[#007acc] uppercase tracking-wider">
                        {isEn ? 'Extensions' : 'الإضافات'} ({installedExtCount})
                      </div>
                      {installedExtCount === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                          {isEn ? 'No extensions installed yet.' : 'لا توجد إضافات مثبتة حالياً.'}
                        </div>
                      ) : (
                        allAvailableExtensions
                          .filter((ext) => installedExtensions[ext.id] !== false && (ext.isOpenVsx ? Boolean(installedExtensions[ext.id]) : true))
                          .map((ext) => (
                            <div
                              key={ext.id}
                              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1e1e1e] flex items-center justify-between gap-3 shadow-sm"
                            >
                              <div className="min-w-0 flex items-center gap-3">
                                <div
                                  className="w-9 h-9 rounded-lg text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm"
                                  style={{ backgroundColor: ext.accentHex || '#007acc' }}
                                >
                                  {ext.monogram}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-xs text-slate-900 dark:text-white truncate">{ext.name}</div>
                                  <div className="text-[11px] text-slate-500 truncate">{isEn ? ext.shortEn : ext.shortAr}</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleExtItem(ext);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/25 whitespace-nowrap shrink-0 transition-colors"
                              >
                                {isEn ? 'Uninstall' : 'إزالة / إلغاء التثبيت'}
                              </button>
                            </div>
                          ))
                      )}
                    </div>
                    {/* Installed Packages Section */}
                    <div className="space-y-2.5 pt-2">
                      <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                        {isEn ? 'npm & CDN Packages' : 'حزم npm و CDN'} ({installedPkgCount})
                      </div>
                      {installedPkgCount === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                          {isEn ? 'No packages installed yet.' : 'لا توجد حزم مثبتة حالياً.'}
                        </div>
                      ) : (
                        CDN_CATALOG
                          .filter((pkg) => installedCdnIds.has(pkg.id) || (pkg.npmName && installedCdnIds.has(pkg.npmName)))
                          .map((pkg) => (
                            <div
                              key={pkg.id}
                              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1e1e1e] flex items-center justify-between gap-3 shadow-sm"
                            >
                              <div className="min-w-0 flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-sm">
                                  pkg
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-xs text-slate-900 dark:text-white truncate font-mono">{pkg.name}</div>
                                  <div className="text-[11px] text-slate-500 truncate">{isEn ? pkg.descEn : pkg.descAr}</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemovePkg(pkg);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/25 whitespace-nowrap shrink-0 transition-colors"
                              >
                                {isEn ? 'Uninstall' : 'إزالة / إلغاء التثبيت'}
                              </button>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                ) : modeTab === 'packages' ? (
                  <>
                    {filteredCuratedPkgs.slice(0, visibleCount).map((pkg) => {
                      const isSel = activePackage?.id === pkg.id;
                      const isInstalled =
                        installedCdnIds.has(pkg.id) ||
                        (pkg.npmName && installedCdnIds.has(pkg.npmName));
                      return (
                        <div
                          key={pkg.id}
                          onClick={() => {
                            setSelectedPkg(pkg);
                            setMobilePane('detail');
                          }}
                          className={`px-3 py-2.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-[#094771]/12 dark:bg-[#094771]/45'
                              : 'hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-md bg-[#007acc]/15 text-[#007acc] dark:text-sky-400 flex items-center justify-center shrink-0 font-mono text-xs font-bold">
                            <Package className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#1e1e1e] dark:text-white truncate">
                                {pkg.name}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  isInstalled ? handleRemovePkg(pkg) : handleInstallPkg(pkg);
                                }}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                                  isInstalled
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                    : 'bg-[#007acc] hover:bg-[#1f8ad2] text-white'
                                }`}
                              >
                                {isInstalled ? (isEn ? 'Installed' : 'مُثبّتة') : isEn ? 'Install' : 'تثبيت'}
                              </button>
                            </div>
                            <p className="text-[11px] text-[#616161] dark:text-[#9d9d9d] truncate mt-0.5">
                              {isEn ? pkg.descEn : pkg.descAr}
                            </p>
                            <div className="text-[10px] text-[#858585] font-mono tabular-nums mt-1 truncate">
                              {pkg.publisher || 'CDN'} · v{pkg.version}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {filteredCuratedPkgs.length > visibleCount && (
                      <div className="p-2.5 flex items-center justify-center gap-2 bg-[#f3f3f3] dark:bg-[#1f1f23]">
                        <button
                          type="button"
                          onClick={() => setVisibleCount((n) => n + 100)}
                          className="px-3 py-1 rounded bg-[#007acc] hover:bg-[#1f8ad2] text-white text-[11px] font-semibold"
                        >
                          {isEn
                            ? `Show 100 More (${filteredCuratedPkgs.length - visibleCount} left)`
                            : `عرض 100 حزمة إضافية (متبقي ${filteredCuratedPkgs.length - visibleCount})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisibleCount(filteredCuratedPkgs.length)}
                          className="px-2.5 py-1 rounded border border-[#cecece] dark:border-[#3c3c3c] text-[11px]"
                        >
                          {isEn ? 'Show All' : 'عرض الكل'}
                        </button>
                      </div>
                    )}

                    {/* Unlimited Live npm Registry Section */}
                    <div className="px-3 py-2 bg-[#f0f0f0] dark:bg-[#1e1e1e] text-[10px] font-bold uppercase tracking-wider text-[#616161] dark:text-[#9d9d9d] flex items-center justify-between gap-2">
                      <span>{isEn ? 'Live npm Registry (Unlimited)' : 'سجل npm العالمي المباشر (غير محدود)'}</span>
                      <button
                        type="button"
                        onClick={handleLoadMoreNpm}
                        disabled={npmLoading}
                        className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold disabled:opacity-50"
                      >
                        {npmLoading
                          ? isEn
                            ? 'Loading...'
                            : 'جاري التحميل...'
                          : npmResults.length > 0
                            ? isEn
                              ? 'Load More npm +'
                              : 'تحميل المزيد من npm +'
                            : isEn
                              ? 'Browse Live npm'
                              : 'تصفح npm مباشرة'}
                      </button>
                    </div>

                    {npmResults.map((pkg) => {
                      const isSel = activePackage?.id === pkg.id;
                      const isInstalled =
                        installedCdnIds.has(pkg.id) || installedCdnIds.has(pkg.npmName);
                      return (
                        <div
                          key={pkg.id}
                          onClick={() => {
                            setSelectedPkg(pkg);
                            setMobilePane('detail');
                          }}
                          className={`px-3 py-2.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-[#094771]/12 dark:bg-[#094771]/45'
                              : 'hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-mono text-[10px] font-bold">
                            npm
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span dir="ltr" className="text-xs font-mono font-bold text-[#1e1e1e] dark:text-white truncate">
                                {pkg.npmName}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  isInstalled ? handleRemovePkg(pkg) : handleInstallPkg(pkg);
                                }}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                                  isInstalled
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                    : 'bg-[#007acc] hover:bg-[#1f8ad2] text-white'
                                }`}
                              >
                                {isInstalled ? (isEn ? 'Installed' : 'مُثبّتة') : isEn ? 'Install' : 'تثبيت'}
                              </button>
                            </div>
                            <p className="text-[11px] text-[#616161] dark:text-[#9d9d9d] truncate mt-0.5">
                              {pkg.descEn}
                            </p>
                            <div className="text-[10px] text-[#858585] font-mono tabular-nums mt-1 truncate">
                              {pkg.publisher} · v{pkg.version}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <>
                    {filteredExtensions.length === 0 && openVsxResults.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#858585]">
                        {isEn ? 'No matching extensions found.' : 'لا توجد إضافات مطابقة للبحث.'}
                      </div>
                    ) : (
                      filteredExtensions.slice(0, visibleCount).map((ext) => {
                        const isSel = activeExtension?.id === ext.id;
                        const isInst =
                          installedExtensions[ext.id] !== false &&
                          (ext.isOpenVsx ? Boolean(installedExtensions[ext.id]) : true);
                        const isCurrentTheme = ext.themeId && editorThemeId === ext.themeId;
                        return (
                          <div
                            key={ext.id}
                            data-testid={`marketplace-ext-row-${ext.id}`}
                            onClick={() => {
                              setSelectedExtId(ext.id);
                              setMobilePane('detail');
                            }}
                            className={`px-3 py-2.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                              isSel
                                ? 'bg-[#094771]/12 dark:bg-[#094771]/45'
                                : 'hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                          >
                            <div
                              className="w-9 h-9 rounded-md text-white flex items-center justify-center shrink-0 font-mono text-xs font-bold shadow-sm"
                              style={{ backgroundColor: ext.accentHex || '#007acc' }}
                            >
                              {ext.monogram}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#1e1e1e] dark:text-white truncate">
                                  {ext.name}
                                </span>
                                {ext.themeId ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (!isInst) handleToggleExtItem(ext);
                                      onSelectEditorTheme?.(isCurrentTheme ? 'default' : ext.themeId);
                                    }}
                                    className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                                      isCurrentTheme
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-[#007acc] hover:bg-[#1f8ad2] text-white'
                                    }`}
                                  >
                                    {isCurrentTheme
                                      ? isEn
                                        ? 'Active'
                                        : 'مفعّلة'
                                      : isEn
                                        ? 'Apply'
                                        : 'تطبيق'}
                                  </button>
                                ) : (
                                  <div className="flex items-center gap-1 shrink-0">
                                    {isInst && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleUseInstalledExtension(ext);
                                        }}
                                        className="px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap bg-violet-600 hover:bg-violet-500 text-white"
                                      >
                                        {isEn ? 'Open' : 'فتح'}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleExtItem(ext);
                                      }}
                                      className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                                        isInst
                                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                          : 'bg-[#007acc] hover:bg-[#1f8ad2] text-white'
                                      }`}
                                    >
                                      {isInst ? (isEn ? 'Installed' : 'مُثبّتة') : isEn ? 'Install' : 'تثبيت'}
                                    </button>
                                  </div>
                                )}
                              </div>
                              <p className="text-[11px] text-[#616161] dark:text-[#9d9d9d] truncate mt-0.5">
                                {isEn ? ext.shortEn : ext.shortAr}
                              </p>
                              <div className="text-[10px] text-[#858585] font-mono tabular-nums mt-1 truncate">
                                {ext.publisher} · v{ext.version} · {ext.installs} · ★ {ext.rating}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {filteredExtensions.length > visibleCount && (
                      <div className="p-2.5 flex items-center justify-center gap-2 bg-[#f3f3f3] dark:bg-[#1f1f23]">
                        <button
                          type="button"
                          onClick={() => setVisibleCount((n) => n + 100)}
                          className="px-3 py-1 rounded bg-[#007acc] hover:bg-[#1f8ad2] text-white text-[11px] font-semibold"
                        >
                          {isEn
                            ? `Show 100 More (${filteredExtensions.length - visibleCount} left)`
                            : `عرض 100 إضافة إضافية (متبقي ${filteredExtensions.length - visibleCount})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisibleCount(filteredExtensions.length)}
                          className="px-2.5 py-1 rounded border border-[#cecece] dark:border-[#3c3c3c] text-[11px]"
                        >
                          {isEn ? 'Show All' : 'عرض الكل'}
                        </button>
                      </div>
                    )}

                    {/* Unlimited Live Open VSX Extensions Registry */}
                    {modeTab === 'extensions' && (
                      <>
                        <div className="px-3 py-2 bg-[#f0f0f0] dark:bg-[#1e1e1e] text-[10px] font-bold uppercase tracking-wider text-[#616161] dark:text-[#9d9d9d] flex items-center justify-between gap-2">
                          <span>{isEn ? 'Open VSX Live Registry (Unlimited)' : 'سجل Open VSX العالمي (غير محدود)'}</span>
                          <button
                            type="button"
                            onClick={handleLoadMoreOpenVsx}
                            disabled={openVsxLoading}
                            className="px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-semibold disabled:opacity-50"
                          >
                            {openVsxLoading
                              ? isEn
                                ? 'Loading...'
                                : 'جاري التحميل...'
                              : openVsxResults.length > 0
                                ? isEn
                                  ? 'Load More Open VSX +'
                                  : 'تحميل المزيد Open VSX +'
                                : isEn
                                  ? 'Browse Open VSX'
                                  : 'تصفح Open VSX'}
                          </button>
                        </div>

                        {openVsxResults.map((ext) => {
                          const isSel = activeExtension?.id === ext.id;
                          const isInst = Boolean(installedExtensions[ext.id]);
                          return (
                            <div
                              key={ext.id}
                              onClick={() => {
                                setSelectedExtId(ext.id);
                                setMobilePane('detail');
                              }}
                              className={`px-3 py-2.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                                isSel
                                  ? 'bg-[#094771]/12 dark:bg-[#094771]/45'
                                  : 'hover:bg-black/5 dark:hover:bg-white/5'
                              }`}
                            >
                              <div className="w-9 h-9 rounded-md bg-sky-600 text-white flex items-center justify-center shrink-0 font-mono text-[10px] font-bold shadow-sm">
                                {ext.monogram}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#1e1e1e] dark:text-white truncate">
                                    {ext.name}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleExtItem(ext);
                                    }}
                                    className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                                      isInst
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                        : 'bg-[#007acc] hover:bg-[#1f8ad2] text-white'
                                    }`}
                                  >
                                    {isInst ? (isEn ? 'Installed' : 'مُثبّتة') : isEn ? 'Install' : 'تثبيت'}
                                  </button>
                                </div>
                                <p className="text-[11px] text-[#616161] dark:text-[#9d9d9d] truncate mt-0.5">
                                  {ext.shortEn}
                                </p>
                                <div className="text-[10px] text-[#858585] font-mono tabular-nums mt-1 truncate">
                                  Open VSX · {ext.publisher} · v{ext.version} · {ext.installs}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </>
                    )}
                  </>
                )}
              </div>

              {/* Sticky Quick Up / Down & Top / Bottom Sidebar Navigator */}
              <div className="shrink-0 px-2.5 py-1.5 border-t border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f0f0f0] dark:bg-[#1f1f23] flex items-center justify-between gap-2 text-[11px]">
                <span className="font-mono tabular-nums text-[#616161] dark:text-[#9d9d9d]">
                  {modeTab === 'packages'
                    ? isEn
                      ? `${filteredCuratedPkgs.length + npmResults.length}+ pkgs (∞ npm)`
                      : `${filteredCuratedPkgs.length + npmResults.length}+ حزمة (∞ npm)`
                    : isEn
                      ? `${filteredExtensions.length + openVsxResults.length}+ exts (∞ Open VSX)`
                      : `${filteredExtensions.length + openVsxResults.length}+ إضافة (∞ Open VSX)`}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => scrollSidebarToEdge('top')}
                    title={isEn ? 'Jump to Top' : 'الانتقال لأعلى القائمة'}
                    className="inline-flex items-center gap-0.5 px-2 py-1 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] text-[#333333] dark:text-[#cccccc] hover:border-[#007acc] hover:text-[#007acc] transition-colors"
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
                    title={isEn ? 'Scroll Up (hold to scroll)' : 'تحريك لأعلى (اضغط مطولاً للتمرير السريع)'}
                    className="p-1.5 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] text-[#333333] dark:text-[#cccccc] hover:border-[#007acc] hover:text-[#007acc] transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => startHoldScroll(220)}
                    onPointerUp={stopHoldScroll}
                    onPointerLeave={stopHoldScroll}
                    onPointerCancel={stopHoldScroll}
                    title={isEn ? 'Scroll Down (hold to scroll)' : 'تحريك لأسفل (اضغط مطولاً للتمرير السريع)'}
                    className="p-1.5 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] text-[#333333] dark:text-[#cccccc] hover:border-[#007acc] hover:text-[#007acc] transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSidebarToEdge('bottom')}
                    title={isEn ? 'Jump to Bottom' : 'الانتقال لأسفل القائمة'}
                    className="inline-flex items-center gap-0.5 px-2 py-1 rounded border border-[#d4d4d4] dark:border-[#3c3c3c] bg-white dark:bg-[#2d2d30] text-[#333333] dark:text-[#cccccc] hover:border-[#007acc] hover:text-[#007acc] transition-colors"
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
                  data-testid="marketplace-mobile-back-btn"
                  onClick={() => setMobilePane('list')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007acc]/15 text-[#007acc] dark:text-sky-400 text-xs font-bold"
                >
                  {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  <span>{isEn ? 'Back to List' : 'رجوع للقائمة'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-500 text-xs font-bold"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Exit' : 'خروج'}</span>
                </button>
              </div>
              {modeTab === 'packages' && activePackage ? (
                <div className="max-w-3xl space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#e5e5e5] dark:border-[#2b2b2b]">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-16 h-16 rounded-xl bg-[#007acc]/15 text-[#007acc] dark:text-sky-400 flex items-center justify-center shrink-0">
                        <Package className="w-8 h-8" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <h3 className="text-xl font-bold text-[#1e1e1e] dark:text-white truncate">
                          {activePackage.name}
                        </h3>
                        <div className="text-xs font-mono text-[#616161] dark:text-[#9d9d9d] tabular-nums">
                          {activePackage.npmName || activePackage.id} · {activePackage.publisher || 'CDN'} · v{activePackage.version}
                        </div>
                        <p className="text-xs text-[#444444] dark:text-[#cccccc] pt-1 leading-relaxed">
                          {isEn ? activePackage.descEn : activePackage.descAr}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(() => {
                        const isInstalled =
                          installedCdnIds.has(activePackage.id) ||
                          (activePackage.npmName && installedCdnIds.has(activePackage.npmName));
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => handleInstallPkg(activePackage)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#007acc] hover:bg-[#1f8ad2] text-white text-xs font-semibold whitespace-nowrap"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>
                                {isInstalled
                                  ? isEn
                                    ? 'Re-inject Tag'
                                    : 'إعادة الإدراج'
                                  : isEn
                                    ? 'Install into Project'
                                    : 'تثبيت في المشروع'}
                              </span>
                            </button>
                            {isInstalled && (
                              <button
                                type="button"
                                onClick={() => handleRemovePkg(activePackage)}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold whitespace-nowrap"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Uninstall' : 'إزالة'}</span>
                              </button>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-[#444444] dark:text-[#cccccc] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={syncPackageJson}
                      onChange={(e) => setSyncPackageJson(e.target.checked)}
                      className="accent-[#007acc] rounded"
                    />
                    <span>
                      {isEn
                        ? 'Also add/update dependency inside package.json'
                        : 'إضافة وتحديث الحزمة تلقائياً داخل ملف package.json'}
                    </span>
                  </label>

                  {activePackage.htmlTag && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                          {isEn ? 'HTML CDN Tag' : 'وسم HTML CDN المباشر'}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(activePackage.htmlTag, 'pkg-html')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] text-[11px]"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedId === 'pkg-html' ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy' : 'نسخ'}</span>
                        </button>
                      </div>
                      <pre dir="ltr" className="p-3 rounded-lg bg-[#0d1117] text-sky-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                        {activePackage.htmlTag}
                      </pre>
                    </div>
                  )}

                  {activePackage.esmImport && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1e1e1e] dark:text-white">
                          {isEn ? 'ES Module Import (esm.sh)' : 'استيراد ES Module داخل JS/TS'}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(activePackage.esmImport, 'pkg-esm')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#dcdcdc] dark:border-[#3c3c3c] text-[11px]"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedId === 'pkg-esm' ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy' : 'نسخ'}</span>
                        </button>
                      </div>
                      <pre dir="ltr" className="p-3 rounded-lg bg-[#0d1117] text-emerald-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                        {activePackage.esmImport}
                      </pre>
                    </div>
                  )}
                </div>
              ) : activeExtension ? (
                <div className="max-w-3xl space-y-6">
                  {/* Extension Detail Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#e5e5e5] dark:border-[#2b2b2b]">
                    <div className="flex items-start gap-4 min-w-0">
                      <div
                        className="w-16 h-16 rounded-xl text-white flex items-center justify-center shrink-0 font-mono text-xl font-bold shadow-md"
                        style={{ backgroundColor: activeExtension.accentHex || '#007acc' }}
                      >
                        {activeExtension.monogram}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <h3 className="text-xl font-bold text-[#1e1e1e] dark:text-white truncate">
                          {activeExtension.name}
                        </h3>
                        <div className="text-xs font-mono text-[#616161] dark:text-[#9d9d9d] tabular-nums">
                          {activeExtension.vscodeId} · {activeExtension.publisher} · v{activeExtension.version} · {activeExtension.installs} · ★ {activeExtension.rating}
                        </div>
                        <p className="text-xs text-[#444444] dark:text-[#cccccc] pt-1 leading-relaxed">
                          {isEn ? activeExtension.shortEn : activeExtension.shortAr}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(() => {
                        const isInst =
                          installedExtensions[activeExtension.id] !== false &&
                          (activeExtension.isOpenVsx ? Boolean(installedExtensions[activeExtension.id]) : true);
                        const isCurrentTheme =
                          activeExtension.themeId && editorThemeId === activeExtension.themeId;

                        return (
                          <>
                            {activeExtension.themeId && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isInst) handleToggleExtItem(activeExtension);
                                  onSelectEditorTheme?.(
                                    isCurrentTheme ? 'default' : activeExtension.themeId
                                  );
                                  showToast(
                                    isCurrentTheme
                                      ? isEn
                                        ? 'Switched back to VS Code Default+ theme'
                                        : 'تمت العودة لسمة VS Code الافتراضية'
                                      : isEn
                                        ? `Activated ${activeExtension.name} theme`
                                        : `تم تفعيل سمة ${activeExtension.name} على المحرر`
                                  );
                                }}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap ${
                                  isCurrentTheme
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-[#007acc] hover:bg-[#1f8ad2] text-white'
                                }`}
                              >
                                <Palette className="w-3.5 h-3.5" />
                                <span>
                                  {isCurrentTheme
                                    ? isEn
                                      ? 'Active Theme (Click to Reset)'
                                      : 'السمة مفعّلة (اضغط للإلغاء)'
                                    : isEn
                                      ? 'Set Color Theme'
                                      : 'تفعيل سمة الألوان'}
                                </span>
                              </button>
                            )}

                            {activeExtension.toolPluginId && (
                              <button
                                type="button"
                                data-testid="marketplace-use-ext-btn"
                                onClick={() => {
                                  if (!isInst) handleToggleExtItem(activeExtension);
                                  onOpenToolPlugin?.(activeExtension.toolPluginId);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#007acc] hover:bg-[#1f8ad2] text-white text-xs font-semibold whitespace-nowrap"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Open Tool' : 'فتح الأداة'}</span>
                              </button>
                            )}

                            {!activeExtension.toolPluginId && !activeExtension.themeId && (() => {
                              const resolved = resolveExtensionAction(activeExtension);
                              const actionLabel =
                                resolved.type === 'open-copilot'
                                  ? isEn
                                    ? 'Open Copilot Assistant'
                                    : 'فتح مساعد Copilot الآن'
                                  : resolved.type === 'format'
                                    ? isEn
                                      ? 'Run Formatter Now'
                                      : 'تنسيق الكود الآن'
                                    : resolved.type === 'open-review'
                                      ? isEn
                                        ? 'Run Code Check'
                                        : 'فحص الأكواد الآن'
                                      : resolved.type === 'open-preview'
                                        ? isEn
                                          ? 'Open Live Preview'
                                          : 'فتح المعاينة الحية'
                                        : isEn
                                          ? 'Use in Editor'
                                          : 'استخدام في المحرر';
                              return (
                                <button
                                  type="button"
                                  data-testid="marketplace-use-ext-btn"
                                  onClick={() => {
                                    if (!isInst) handleToggleExtItem(activeExtension);
                                    onRunExtensionAction?.(resolved.type, activeExtension);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold whitespace-nowrap shadow-sm"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                  <span>{actionLabel}</span>
                                </button>
                              );
                            })()}

                            <button
                              type="button"
                              data-testid="marketplace-install-ext-btn"
                              onClick={() => handleToggleExtItem(activeExtension)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap border ${
                                isInst
                                  ? 'border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10'
                                  : 'border-[#007acc] bg-[#007acc] text-white hover:bg-[#1f8ad2]'
                              }`}
                            >
                              {isInst ? (isEn ? 'Disable / Uninstall' : 'تعطيل / إزالة') : isEn ? 'Install' : 'تثبيت'}
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Theme Swatch Preview if Theme Extension */}
                  {activeExtension.themeId && EDITOR_THEMES[activeExtension.themeId]?.tokens && (
                    <div
                      dir="ltr"
                      className="rounded-lg border border-[#333333] p-4 font-mono text-xs space-y-1"
                      style={{
                        backgroundColor: EDITOR_THEMES[activeExtension.themeId].bg,
                        color: EDITOR_THEMES[activeExtension.themeId].fg,
                      }}
                    >
                      <div>
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.comment }}>
                          // Live syntax palette preview — {activeExtension.name}
                        </span>
                      </div>
                      <div>
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.keyword }}>
                          export async function{' '}
                        </span>
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.fn }}>
                          launchApp
                        </span>
                        <span>(name = </span>
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.string }}>
                          &quot;CodeLab&quot;
                        </span>
                        <span>, count = </span>
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.number }}>
                          300
                        </span>
                        <span>) &#123;</span>
                      </div>
                      <div className="ps-4">
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.control }}>
                          return{' '}
                        </span>
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.tag }}>
                          &lt;Hero
                        </span>{' '}
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.attr }}>
                          title
                        </span>
                        <span>=</span>
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.string }}>
                          &#123;name&#125;
                        </span>{' '}
                        <span style={{ color: EDITOR_THEMES[activeExtension.themeId].tokens.tag }}>
                          /&gt;
                        </span>
                        <span>;</span>
                      </div>
                      <div>&#125;</div>
                    </div>
                  )}

                  {/* AI Provider Quick Notice if AI Extension */}
                  {activeExtension.requiresApiKey && (
                    <div className="rounded-lg border border-[#007acc]/30 bg-[#007acc]/5 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#007acc] shrink-0" />
                        <span>
                          {isEn
                            ? `Supports ${AI_PROVIDERS.length} BYOK AI providers (${connectedProviderCount}/${AI_PROVIDERS.length} connected) with automatic model detection.`
                            : `يدعم ${AI_PROVIDERS.length} نماذج ذكاء اصطناعي بمفتاحك (${connectedProviderCount}/${AI_PROVIDERS.length} متصل) مع اختيار تلقائي للنموذج.`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setModeTab('ai-keys')}
                        className="px-3 py-1 rounded bg-[#007acc] text-white text-[11px] font-semibold whitespace-nowrap"
                      >
                        {isEn ? 'Configure AI Key' : 'إعداد مفتاح AI'}
                      </button>
                    </div>
                  )}

                  {/* VS Code Details Sub-Tabs */}
                  <div className="border-b border-[#e5e5e5] dark:border-[#2b2b2b] flex items-center gap-4 text-xs">
                    {[
                      { id: 'readme', ar: 'التفاصيل (README)', en: 'Details' },
                      { id: 'features', ar: 'المميزات والاختصارات', en: 'Features' },
                      { id: 'changelog', ar: 'سجل التحديثات', en: 'Changelog' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setDetailSubTab(st.id)}
                        className={`pb-2.5 font-semibold border-b-2 transition-colors ${
                          detailSubTab === st.id
                            ? 'border-[#007acc] text-[#007acc] dark:text-sky-400'
                            : 'border-transparent text-[#616161] dark:text-[#9d9d9d] hover:text-[#1e1e1e] dark:hover:text-white'
                        }`}
                      >
                        {isEn ? st.en : st.ar}
                      </button>
                    ))}
                  </div>

                  {detailSubTab === 'readme' && (
                    <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-[#333333] dark:text-[#d4d4d4]">
                      <p>{isEn ? activeExtension.readmeEn : activeExtension.readmeAr}</p>
                    </div>
                  )}

                  {detailSubTab === 'features' && (
                    <ul className="space-y-2 text-xs sm:text-sm text-[#333333] dark:text-[#d4d4d4] list-disc ps-5">
                      {(isEn ? activeExtension.featuresEn : activeExtension.featuresAr)?.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  )}

                  {detailSubTab === 'changelog' && (
                    <ul className="space-y-2 font-mono text-xs text-[#555555] dark:text-[#bcbcbc]">
                      {(activeExtension.changelog || []).map((c, i) => (
                        <li key={i} className="p-2.5 rounded bg-[#f5f5f5] dark:bg-[#252526]">
                          {c}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
