'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Cpu,
  Eye,
  EyeOff,
  FilePlus2,
  FlaskConical,
  GitCompare,
  KeyRound,
  Layers,
  Library,
  Maximize2,
  MessageSquareCode,
  Minimize2,
  PackagePlus,
  Pause,
  Play,
  Plug,
  Puzzle,
  RotateCcw,
  Search,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { PLUGIN_CATEGORIES, PLUGIN_DEFINITIONS } from '../lib/pluginRegistry';
import {
  AI_PROVIDERS,
  detectProviderFromKey,
  extractCommentPromptsFromCode,
  loadActiveAiProvider,
  loadAiKeysMap,
  loadUserAiCredentials,
  runAiAutoFixer,
  runAiCodeReviewer,
  runAiCodeTranslator,
  runAiUnitTestGenerator,
  runCommentToCode,
  runLocalSecurityAudit,
  saveActiveAiProvider,
  saveAiKeyForProvider,
} from '../lib/aiPluginsEngine';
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
import { traceCodeExecution } from '../lib/codeVisualizerEngine';
import { computeSmartDiff } from '../lib/smartDiffEngine';
import { getFlashcardsForLanguage } from '../lib/flashcardsEngine';
import { formatCountdownMmSs, formatDurationHhMmSs } from '../lib/pomodoroStats';
import { transpileWorkspaceFileToWeb } from '../lib/runner';
import { ALL_LANGUAGE_OPTIONS } from '../lib/workspaces';

const PLUGIN_ICON_MAP = {
  'ai-autofixer': Wand2,
  'comment-to-code': MessageSquareCode,
  'code-reviewer': ShieldCheck,
  'unit-test-gen': FlaskConical,
  'code-visualizer': Cpu,
  'smart-diff': GitCompare,
  flashcards: BookMarked,
  'pomodoro-stats': Clock,
  'cdn-manager': PackagePlus,
  'code-translator': ArrowRightLeft,
};

export default function PluginsHubModal({
  open,
  onClose,
  initialPluginId = 'ai-autofixer',
  initialErrorContext = null,
  locale = 'ar',
  files = {},
  activeFile = '',
  activeLang = 'js',
  activeCode = '',
  problems = [],
  enabledPlugins = {},
  onTogglePlugin,
  onApplyFileCode,
  onInsertBelowLine,
  onCreateOrOpenFile,
  onInjectCdnResult,
  onUninstallCdnPackage,
  savedFlashcards = [],
  onSaveFlashcard,
  onRemoveFlashcard,
  codingStats,
  pomodoroState,
  onPomodoroAction,
  onOpenExternalLibs,
}) {
  const isEn = locale === 'en';
  const dir = isEn ? 'ltr' : 'rtl';

  const [selectedPlugin, setSelectedPlugin] = useState(initialPluginId || 'ai-autofixer');
  const [mobilePane, setMobilePane] = useState('tool'); // 'list' | 'tool'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showManager, setShowManager] = useState(false);

  // Multi-provider BYOK AI API Key state (zero manual model selector)
  const [activeProvider, setActiveProvider] = useState('gemini');
  const [keysMap, setKeysMap] = useState({});
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keyBarOpen, setKeyBarOpen] = useState(false);
  const [keySavedToast, setKeySavedToast] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  // 1. AI Auto-Fixer state
  const [fixErrorText, setFixErrorText] = useState('');
  const [fixErrorLine, setFixErrorLine] = useState('');
  const [fixTargetFile, setFixTargetFile] = useState('');
  const [fixLoading, setFixLoading] = useState(false);
  const [fixResult, setFixResult] = useState(null);
  const [fixErr, setFixErr] = useState('');

  // 2. Comment-to-Code state
  const [commentInstruction, setCommentInstruction] = useState('');
  const [commentTargetLine, setCommentTargetLine] = useState(1);
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentResult, setCommentResult] = useState(null);
  const [commentErr, setCommentErr] = useState('');

  // 3. Code Reviewer state
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewAiResult, setReviewAiResult] = useState(null);
  const [reviewErr, setReviewErr] = useState('');

  // 4. Unit Test Generator state
  const [testsLoading, setTestsLoading] = useState(false);
  const [testsResult, setTestsResult] = useState(null);
  const [testsErr, setTestsErr] = useState('');

  // 5. Code Visualizer state
  const [traceResult, setTraceResult] = useState(null);
  const [traceStepIdx, setTraceStepIdx] = useState(0);
  const [tracePlaying, setTracePlaying] = useState(false);

  // 6. Smart Diff Checker state
  const [diffUserCode, setDiffUserCode] = useState('');
  const [diffRefCode, setDiffRefCode] = useState('');

  // 7. Flashcards state
  const [flashSubTab, setFlashSubTab] = useState('lang'); // 'lang' | 'saved'
  const [flashQuery, setFlashQuery] = useState('');
  const [flippedCardId, setFlippedCardId] = useState(null);

  // 9. CDN & npm Manager state
  const [cdnQuery, setCdnQuery] = useState('');
  const [cdnCategory, setCdnCategory] = useState('all');
  const [customNpmName, setCustomNpmName] = useState('');
  const [syncPackageJson, setSyncPackageJson] = useState(true);
  const [npmResults, setNpmResults] = useState([]);
  const [npmLoading, setNpmLoading] = useState(false);
  const [npmOffset, setNpmOffset] = useState(0);
  const [visibleCdnCount, setVisibleCdnCount] = useState(60);
  const [cdnStatusMsg, setCdnStatusMsg] = useState('');

  // 10. Code Translator state
  const [transSourceLang, setTransSourceLang] = useState(activeLang || 'python');
  const [transTargetLang, setTransTargetLang] = useState(activeLang === 'js' ? 'python' : 'js');
  const [transSourceCode, setTransSourceCode] = useState('');
  const [transLoading, setTransLoading] = useState(false);
  const [transResult, setTransResult] = useState(null);
  const [transErr, setTransErr] = useState('');

  // Load saved BYOK AI provider & keys map when modal opens
  useEffect(() => {
    if (!open) return;
    const creds = loadUserAiCredentials();
    const map = loadAiKeysMap();
    const prov = creds.provider || loadActiveAiProvider();
    setActiveProvider(prov);
    setKeysMap(map);
    setApiKeyInput(map[prov] || creds.apiKey || '');
    if (initialPluginId) {
      setSelectedPlugin(initialPluginId);
      setShowManager(false);
    }
    if (initialErrorContext) {
      setFixTargetFile(initialErrorContext.file || activeFile || '');
      setFixErrorLine(initialErrorContext.line ? String(initialErrorContext.line) : '');
      setFixErrorText(initialErrorContext.message || '');
      setFixResult(null);
      setFixErr('');
    } else if (problems.length > 0 && !fixErrorText) {
      const p = problems[0];
      setFixTargetFile(p.file || activeFile || '');
      setFixErrorLine(p.line ? String(p.line) : '');
      setFixErrorText(`${p.why}${p.fix ? ` — ${p.fix}` : ''}`);
    } else if (!fixTargetFile) {
      setFixTargetFile(activeFile || '');
    }
    setDiffUserCode((prev) => prev || activeCode || '');
    setTransSourceLang(activeLang || 'js');
    setTransSourceCode((prev) => prev || activeCode || '');
  }, [open, initialPluginId, initialErrorContext, activeFile, activeLang, activeCode, problems]);

  useEffect(() => {
    setVisibleCdnCount(60);
  }, [cdnQuery, cdnCategory]);

  // Live debounced npm search when using CDN & npm Manager
  useEffect(() => {
    if (!open || selectedPlugin !== 'cdn-manager') return;
    const q = cdnQuery.trim();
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
  }, [open, selectedPlugin, cdnQuery]);

  // Auto-play timer for Code Visualizer
  useEffect(() => {
    if (!tracePlaying || !traceResult?.steps?.length) return;
    const timer = setInterval(() => {
      setTraceStepIdx((prev) => {
        if (prev + 1 >= traceResult.steps.length) {
          setTracePlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => clearInterval(timer);
  }, [tracePlaying, traceResult]);

  // Run trace automatically when entering code-visualizer
  useEffect(() => {
    if (open && selectedPlugin === 'code-visualizer') {
      const res = traceCodeExecution(activeCode, activeLang, files, locale);
      setTraceResult(res);
      setTraceStepIdx(0);
      setTracePlaying(false);
    }
  }, [open, selectedPlugin, activeCode, activeLang, files, locale]);

  const activePluginMeta = useMemo(
    () => PLUGIN_DEFINITIONS.find((p) => p.id === selectedPlugin) || PLUGIN_DEFINITIONS[0],
    [selectedPlugin]
  );

  const detectedComments = useMemo(
    () => extractCommentPromptsFromCode(activeCode),
    [activeCode]
  );

  const localAuditFindings = useMemo(
    () => runLocalSecurityAudit(activeCode, activeLang, locale),
    [activeCode, activeLang, locale]
  );

  const smartDiffResult = useMemo(
    () => computeSmartDiff(diffUserCode, diffRefCode, locale),
    [diffUserCode, diffRefCode, locale]
  );

  const langFlashcards = useMemo(() => {
    const all = getFlashcardsForLanguage(activeLang, locale);
    const q = flashQuery.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.token.toLowerCase().includes(q)
    );
  }, [activeLang, locale, flashQuery]);

  const installedCdnIds = useMemo(() => detectInstalledCdnPackages(files), [files]);

  const filteredCdnPackages = useMemo(() => {
    const q = cdnQuery.trim().toLowerCase();
    return CDN_CATALOG.filter((pkg) => {
      if (cdnCategory !== 'all' && pkg.category !== cdnCategory) return false;
      if (!q) return true;
      return (
        pkg.name.toLowerCase().includes(q) ||
        pkg.descAr.toLowerCase().includes(q) ||
        pkg.descEn.toLowerCase().includes(q) ||
        pkg.id.toLowerCase().includes(q)
      );
    });
  }, [cdnQuery, cdnCategory]);

  const handleLoadMoreNpm = async () => {
    setNpmLoading(true);
    const q = cdnQuery.trim();
    const batch =
      q.length >= 2
        ? await searchNpmRegistry(q, 24, npmOffset)
        : await browseNpmEcosystem(cdnCategory, npmOffset, 24);
    setNpmResults((prev) => {
      const seen = new Set(prev.map((x) => x.id));
      return [...prev, ...batch.filter((x) => !seen.has(x.id))];
    });
    setNpmOffset((prev) => prev + batch.length);
    setNpmLoading(false);
  };

  if (!open) return null;

  const copySafe = async (text, id) => {
    try {
      await navigator.clipboard?.writeText(String(text || ''));
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {}
  };

  const savedKey = String(keysMap[activeProvider] || '').trim();
  const hasAnySavedKey = Object.values(keysMap).some((v) => Boolean(String(v || '').trim()));
  const activeProviderMeta = AI_PROVIDERS.find((p) => p.id === activeProvider) || AI_PROVIDERS[0];

  const handleSelectProvider = (providerId) => {
    setActiveProvider(providerId);
    saveActiveAiProvider(providerId);
    setApiKeyInput(keysMap[providerId] || '');
  };

  const handleSaveKey = (e) => {
    e?.preventDefault?.();
    const cleaned = apiKeyInput.trim();
    const detected = detectProviderFromKey(cleaned);
    const targetProvider = detected || activeProvider;
    setActiveProvider(targetProvider);
    saveActiveAiProvider(targetProvider);
    const updatedMap = saveAiKeyForProvider(targetProvider, cleaned);
    setKeysMap(updatedMap);
    setKeySavedToast(true);
    setTimeout(() => setKeySavedToast(false), 1800);
  };

  const handleClearKey = () => {
    const updatedMap = saveAiKeyForProvider(activeProvider, '');
    setKeysMap(updatedMap);
    setApiKeyInput('');
  };

  const handleRunAutoFix = async () => {
    setFixErr('');
    setFixResult(null);
    setFixLoading(true);
    try {
      const targetPath = fixTargetFile || activeFile;
      const targetCode = typeof files[targetPath] === 'string' ? files[targetPath] : activeCode;
      const res = await runAiAutoFixer({
        provider: activeProvider,
        apiKey: savedKey || apiKeyInput,
        code: targetCode,
        lang: activeLang,
        filePath: targetPath,
        errorText: fixErrorText || (isEn ? 'Find and fix any errors in this file' : 'افحص وأصلح الأخطاء في هذا الملف'),
        errorLine: fixErrorLine ? Number(fixErrorLine) : undefined,
        locale,
      });
      setFixResult({ ...res, targetFile: targetPath });
    } catch (err) {
      setFixErr(err?.message || String(err));
    } finally {
      setFixLoading(false);
    }
  };

  const handleRunCommentToCode = async () => {
    if (!commentInstruction.trim()) return;
    setCommentErr('');
    setCommentResult(null);
    setCommentLoading(true);
    try {
      const res = await runCommentToCode({
        provider: activeProvider,
        apiKey: savedKey || apiKeyInput,
        instruction: commentInstruction.trim(),
        contextCode: activeCode,
        lang: activeLang,
        filePath: activeFile,
        locale,
      });
      setCommentResult(res);
    } catch (err) {
      setCommentErr(err?.message || String(err));
    } finally {
      setCommentLoading(false);
    }
  };

  const handleRunAiReview = async () => {
    setReviewErr('');
    setReviewAiResult(null);
    setReviewLoading(true);
    try {
      const res = await runAiCodeReviewer({
        provider: activeProvider,
        apiKey: savedKey || apiKeyInput,
        code: activeCode,
        lang: activeLang,
        filePath: activeFile,
        locale,
      });
      setReviewAiResult(res);
    } catch (err) {
      setReviewErr(err?.message || String(err));
    } finally {
      setReviewLoading(false);
    }
  };

  const handleRunUnitTests = async () => {
    setTestsErr('');
    setTestsResult(null);
    setTestsLoading(true);
    try {
      const res = await runAiUnitTestGenerator({
        provider: activeProvider,
        apiKey: savedKey || apiKeyInput,
        code: activeCode,
        lang: activeLang,
        filePath: activeFile,
        locale,
      });
      setTestsResult(res);
    } catch (err) {
      setTestsErr(err?.message || String(err));
    } finally {
      setTestsLoading(false);
    }
  };

  const handleInjectCdn = (pkg) => {
    const res = injectCdnPackageIntoFiles(files, activeFile, pkg, { syncPackageJson });
    onInjectCdnResult?.(res, pkg);
    setCdnStatusMsg(
      res.alreadyPresent
        ? isEn
          ? `${pkg.name} is already included in ${res.targetFile}`
          : `مكتبة ${pkg.name} موجودة بالفعل داخل ${res.targetFile}`
        : isEn
          ? `Added ${pkg.name} into ${res.targetFile}`
          : `تمت إضافة ${pkg.name} إلى ${res.targetFile} بنجاح`
    );
    setTimeout(() => setCdnStatusMsg(''), 3000);
  };

  const handleUninstallCdn = (pkg) => {
    const res = removeCdnPackageFromFiles(files, pkg);
    if (onUninstallCdnPackage) {
      onUninstallCdnPackage(res, pkg);
    } else if (res.removedFrom?.length) {
      onInjectCdnResult?.({ files: res.files, targetFile: res.removedFrom[0], alreadyPresent: false }, pkg);
    }
    setCdnStatusMsg(
      isEn ? `Removed ${pkg.name} from workspace` : `تمت إزالة ${pkg.name} من المشروع`
    );
    setTimeout(() => setCdnStatusMsg(''), 3000);
  };

  const handleLocalWebTranslate = () => {
    setTransErr('');
    try {
      const out = transpileWorkspaceFileToWeb({
        lang: transSourceLang,
        code: transSourceCode,
        files,
        activeFile,
        locale,
      });
      const outCode =
        transTargetLang === 'html'
          ? out.html || out.js
          : transTargetLang === 'css'
            ? out.css || out.js
            : out.js || out.html;
      setTransResult({
        translatedCode: outCode || '// Ready',
        keyDifferences: [
          isEn
            ? `Instant offline conversion from ${transSourceLang.toUpperCase()} to ${transTargetLang.toUpperCase()} preview runtime.`
            : `تحويل فوري محلي بدون API من ${transSourceLang.toUpperCase()} إلى بيئة الويب / ${transTargetLang.toUpperCase()}.`,
        ],
        mode: 'offline',
      });
    } catch (err) {
      setTransErr(err?.message || String(err));
    }
  };

  const handleAiTranslate = async () => {
    setTransErr('');
    setTransResult(null);
    setTransLoading(true);
    try {
      const res = await runAiCodeTranslator({
        provider: activeProvider,
        apiKey: savedKey || apiKeyInput,
        code: transSourceCode,
        sourceLang: transSourceLang,
        targetLang: transTargetLang,
        locale,
      });
      setTransResult({ ...res, mode: 'ai' });
    } catch (err) {
      setTransErr(err?.message || String(err));
    } finally {
      setTransLoading(false);
    }
  };

  const showKeyBanner = keyBarOpen || (activePluginMeta?.requiresApiKey && !hasAnySavedKey && !savedKey);

  const traceSteps = traceResult?.steps || [];
  const currentTraceStep = traceSteps[traceStepIdx] || null;

  return (
    <div
      dir={dir}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 ${
        isFullscreen ? 'p-0' : 'p-2.5 sm:p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'CodeLab Plugins Hub' : 'مركز الإضافات والذكاء الاصطناعي'}
    >
      <div
        data-testid="plugins-hub-modal"
        className={`w-full min-w-0 flex flex-col bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden ${
          isFullscreen
            ? 'h-[100dvh] rounded-none border-0'
            : 'max-h-[88dvh] sm:h-[92vh] sm:max-w-6xl rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Top Modal Header — Pinned Exit Button Always on Title Row */}
        <header className="shrink-0 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1120] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Puzzle className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-bold truncate">
                  {isEn ? 'CodeLab Plugins & AI Coach' : 'مركز إضافات الذكاء الاصطناعي والتعلم التفاعلي'}
                </h2>
                <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {isEn
                    ? `${AI_PROVIDERS.length} AI Providers (incl. GitHub Copilot · Auto-Model) · Runs with your own key`
                    : `يدعم ${AI_PROVIDERS.length} نماذج ذكاء اصطناعي (بينها GitHub Copilot · اكتشاف تلقائي) بمفتاحك الشخصي`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsFullscreen((v) => !v)}
                title={isFullscreen ? (isEn ? 'Windowed' : 'تصغير') : isEn ? 'Fullscreen' : 'ملء الشاشة'}
                className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                data-testid="plugins-close-btn"
                onClick={onClose}
                aria-label={isEn ? 'Close' : 'إغلاق'}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-500 hover:text-white text-xs font-bold transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
                <span>{isEn ? 'Exit' : 'خروج'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setMobilePane((p) => (p === 'list' ? 'tool' : 'list'))}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300 text-xs font-bold whitespace-nowrap shrink-0"
            >
              {mobilePane === 'list' ? (
                <>
                  <span>{isEn ? 'Open Tool' : 'عرض الأداة'}</span>
                  {isEn ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                </>
              ) : (
                <>
                  {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  <span>{isEn ? 'All Tools' : 'كل الأدوات'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="plugins-byok-toggle"
              onClick={() => setKeyBarOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                savedKey || hasAnySavedKey
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>
                {savedKey
                  ? `${activeProviderMeta.name} ✓`
                  : hasAnySavedKey
                    ? isEn
                      ? 'AI Key Connected'
                      : 'مفتاح الذكاء محفوظ'
                    : isEn
                      ? `Connect AI Key (${AI_PROVIDERS.length} Models)`
                      : `ربط مفتاح AI (${AI_PROVIDERS.length} نماذج)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowManager((v) => !v);
                setMobilePane('tool');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                showManager
                  ? 'border-sky-500 bg-sky-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Plug className="w-3.5 h-3.5" />
              <span>{isEn ? 'Manage Plugins' : 'إدارة الإضافات'}</span>
            </button>
          </div>
        </header>

        {/* Multi-Provider BYOK AI Key Bar (Zero Manual Model Selection) */}
        {showKeyBanner && (
          <form
            onSubmit={handleSaveKey}
            className="shrink-0 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-sky-500/5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {AI_PROVIDERS.map((p) => {
                const isSelected = activeProvider === p.id;
                const isConnected = Boolean(String(keysMap[p.id] || '').trim());
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProvider(p.id)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-sky-600 border-sky-500 text-white font-semibold'
                        : isConnected
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                    }`}
                  >
                    {p.name}
                    {isConnected ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 shrink-0">
                <KeyRound className="w-4 h-4 text-sky-500" />
                <span>
                  {activeProviderMeta.name} — {isEn ? 'Personal Key:' : 'المفتاح الشخصي:'}
                </span>
              </div>

              <div className="flex-1 flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">
                <div className="relative flex-1 min-w-[200px]">
                  <input
                    dir="ltr"
                    type={showKey ? 'text' : 'password'}
                    value={apiKeyInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setApiKeyInput(val);
                      const detected = detectProviderFromKey(val);
                      if (detected && detected !== activeProvider) {
                        setActiveProvider(detected);
                        saveActiveAiProvider(detected);
                      }
                    }}
                    placeholder={activeProviderMeta.placeholder}
                    data-testid="byok-gemini-key-input"
                    className="w-full pe-9 ps-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? 'Hide' : 'Show'}
                    className="absolute inset-y-0 end-2 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <span className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                  {isEn ? 'Auto Model (By Key)' : 'النموذج: يُحدد تلقائياً حسب المفتاح'}
                </span>

                <button
                  type="submit"
                  data-testid="byok-save-key-btn"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{keySavedToast ? (isEn ? 'Saved!' : 'تم الحفظ!') : isEn ? 'Save Key' : 'حفظ المفتاح'}</span>
                </button>

                {savedKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Clear' : 'حذف'}</span>
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {isEn ? activeProviderMeta.descEn : activeProviderMeta.descAr}{' '}
              <span className="font-mono text-sky-600 dark:text-sky-400">({activeProviderMeta.docsUrl})</span>{' '}
              —{' '}
              {isEn
                ? 'Stored locally in your browser only; never requires selecting a specific model.'
                : 'يُحفظ في متصفحك فقط ويتم تشغيل أفضل نموذج متاح لمفتاحك تلقائياً بدون تحديد نموذج يدوياً.'}
            </p>
          </form>
        )}

        {/* Body Layout: Sidebar + Main Workspace */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Plugin List Sidebar */}
          <aside
            className={`${
              mobilePane === 'list' ? 'block flex-1 md:flex-none' : 'hidden md:block'
            } w-full md:w-72 shrink-0 md:border-e border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b1120] overflow-y-auto sidebar-scroll p-3 space-y-4`}
          >
            {PLUGIN_CATEGORIES.map((cat) => {
              const items = PLUGIN_DEFINITIONS.filter(
                (p) => p.category === cat.id && (showManager || enabledPlugins[p.id] !== false)
              );
              if (items.length === 0) return null;
              return (
                <div key={cat.id} className="space-y-1">
                  <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {isEn ? cat.en : cat.ar}
                  </div>
                  <div className="space-y-1">
                    {items.map((plugin) => {
                      const Icon = PLUGIN_ICON_MAP[plugin.id] || Puzzle;
                      const isActive = !showManager && selectedPlugin === plugin.id;
                      const isEnabled = enabledPlugins[plugin.id] !== false;
                      return (
                        <button
                          key={plugin.id}
                          type="button"
                          data-testid={`plugin-tab-${plugin.id}`}
                          onClick={() => {
                            setShowManager(false);
                            setSelectedPlugin(plugin.id);
                            setMobilePane('tool');
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-start text-xs transition-colors ${
                            isActive
                              ? 'bg-sky-600 text-white font-semibold shadow-sm'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-sky-500'}`} />
                            <span className="truncate">{isEn ? plugin.titleEn : plugin.titleAr}</span>
                          </span>
                          {plugin.requiresApiKey && (
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : savedKey
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              AI
                            </span>
                          )}
                          {!isEnabled && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">
                              {isEn ? 'Off' : 'معطّل'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>

          {/* Active Plugin Panel */}
          <main
            className={`${
              mobilePane === 'tool' ? 'block' : 'hidden md:block'
            } flex-1 min-w-0 min-h-0 overflow-y-auto sidebar-scroll p-4 sm:p-6 space-y-5`}
          >
            {showManager ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold">{isEn ? 'Plugin Manager' : 'إدارة وتفعيل الإضافات'}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn
                      ? 'Enable or disable any plugin cleanly. Preferences persist in your browser.'
                      : 'تحكم في تفعيل أو إخفاء أي إضافة بمرونة دون التأثير على سرعة المحرر.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PLUGIN_DEFINITIONS.map((plugin) => {
                    const Icon = PLUGIN_ICON_MAP[plugin.id] || Puzzle;
                    const enabled = enabledPlugins[plugin.id] !== false;
                    return (
                      <div
                        key={plugin.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold">{isEn ? plugin.titleEn : plugin.titleAr}</span>
                              {plugin.requiresApiKey && (
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                  BYOK AI
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                              {isEn ? plugin.descEn : plugin.descAr}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onTogglePlugin?.(plugin.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            enabled
                              ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          {enabled ? (isEn ? 'Enabled' : 'مفعّلة') : isEn ? 'Disabled' : 'معطّلة'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                {/* Active Plugin Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-bold">
                      {isEn ? activePluginMeta.titleEn : activePluginMeta.titleAr}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isEn ? activePluginMeta.descEn : activePluginMeta.descAr}
                    </p>
                  </div>
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
                    {activeFile || 'workspace'} ({activeLang})
                  </div>
                </div>

                {/* 1. AI AUTO-FIXER */}
                {selectedPlugin === 'ai-autofixer' && (
                  <div className="space-y-4">
                    {problems.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {isEn ? 'Detected Workspace Problems:' : 'الأخطاء المكتشفة في المشروع:'}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {problems.slice(0, 6).map((p, idx) => (
                            <button
                              key={`${p.file}-${p.line}-${idx}`}
                              type="button"
                              onClick={() => {
                                setFixTargetFile(p.file);
                                setFixErrorLine(String(p.line || ''));
                                setFixErrorText(`${p.why}${p.fix ? ` — ${p.fix}` : ''}`);
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-[11px] hover:bg-rose-500/20"
                            >
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              <span dir="ltr" className="font-mono">
                                {p.file}:{p.line}
                              </span>
                              <span className="truncate max-w-[200px]">{p.why}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          {isEn ? 'Error Description or Symptom' : 'وصف الخطأ أو المشكلة'}
                        </label>
                        <input
                          value={fixErrorText}
                          onChange={(e) => setFixErrorText(e.target.value)}
                          placeholder={
                            isEn
                              ? 'e.g. Unexpected token or ReferenceError...'
                              : 'مثال: خطأ في الصياغة أو متغير غير معرّف...'
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-sky-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          {isEn ? 'File & Line' : 'الملف ورقم السطر'}
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            dir="ltr"
                            value={fixTargetFile}
                            onChange={(e) => setFixTargetFile(e.target.value)}
                            placeholder="app.js"
                            className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono outline-none"
                          />
                          <input
                            dir="ltr"
                            value={fixErrorLine}
                            onChange={(e) => setFixErrorLine(e.target.value)}
                            placeholder="Ln"
                            className="w-16 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-center outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={fixLoading}
                      onClick={handleRunAutoFix}
                      data-testid="run-ai-autofix-btn"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>
                        {fixLoading
                          ? isEn
                            ? 'Analyzing & Fixing...'
                            : 'جارٍ تحليل الخطأ وإصلاحه...'
                          : isEn
                            ? 'Fix with AI'
                            : 'إصلاح بالذكاء الاصطناعي'}
                      </span>
                    </button>

                    {fixErr && (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                        {fixErr}
                      </div>
                    )}

                    {fixResult && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                            {isEn ? 'Why the error occurred:' : 'سبب الخطأ:'}
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                            {fixResult.explanation}
                          </p>
                          {fixResult.fixedLineSummary && (
                            <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300">
                              {fixResult.fixedLineSummary}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-mono text-slate-500" dir="ltr">
                            {fixResult.targetFile}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => copySafe(fixResult.fixedCode, 'fix-code')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedId === 'fix-code' ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy' : 'نسخ'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onApplyFileCode?.(fixResult.targetFile, fixResult.fixedCode);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Apply Fix One-Click' : 'تطبيق الإصلاح بضغطة واحدة'}</span>
                            </button>
                          </div>
                        </div>

                        <pre
                          dir="ltr"
                          className="max-h-64 overflow-auto p-3 rounded-lg bg-[#0d1117] text-slate-100 font-mono text-xs whitespace-pre-wrap"
                        >
                          {fixResult.fixedCode}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. COMMENT-TO-CODE */}
                {selectedPlugin === 'comment-to-code' && (
                  <div className="space-y-4">
                    {detectedComments.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {isEn ? 'Comments detected in current file:' : 'التعليقات المكتشفة في الملف الحالي:'}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {detectedComments.slice(0, 8).map((c) => (
                            <button
                              key={`${c.line}-${c.commentText}`}
                              type="button"
                              onClick={() => {
                                setCommentInstruction(c.commentText);
                                setCommentTargetLine(c.line);
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300 text-[11px] hover:bg-sky-500/20"
                            >
                              <span className="font-mono text-[10px]">L{c.line}</span>
                              <span className="truncate max-w-[260px]">{c.commentText}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                        {isEn
                          ? 'Write an instruction in Arabic or English:'
                          : 'اكتب التعليق أو الوصف بالعربي أو الإنجليزي:'}
                      </label>
                      <textarea
                        rows={3}
                        value={commentInstruction}
                        onChange={(e) => setCommentInstruction(e.target.value)}
                        placeholder={
                          isEn
                            ? 'e.g. Create a blue button that increments a counter on click'
                            : 'مثال: اعمل زرار أزرق بيعمل عداد وبيزيد عند الضغط'
                        }
                        className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-sky-500"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={commentLoading || !commentInstruction.trim()}
                        onClick={handleRunCommentToCode}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {commentLoading
                            ? isEn
                              ? 'Generating Code...'
                              : 'جارٍ تحويل التعليق إلى كود...'
                            : isEn
                              ? 'Generate Code'
                              : 'تحويل التعليق لكود'}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{isEn ? 'Insert below line:' : 'إدراج أسفل السطر:'}</span>
                        <input
                          dir="ltr"
                          type="number"
                          min={1}
                          value={commentTargetLine}
                          onChange={(e) => setCommentTargetLine(Math.max(1, Number(e.target.value) || 1))}
                          className="w-16 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-center"
                        />
                      </div>
                    </div>

                    {commentErr && (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                        {commentErr}
                      </div>
                    )}

                    {commentResult && (
                      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 space-y-3">
                        {commentResult.explanation && (
                          <p className="text-xs text-slate-700 dark:text-slate-300">{commentResult.explanation}</p>
                        )}
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => copySafe(commentResult.generatedCode, 'comment-code')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedId === 'comment-code' ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy' : 'نسخ'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onInsertBelowLine?.(commentTargetLine, commentResult.generatedCode)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{isEn ? `Insert Below Line ${commentTargetLine}` : `إدراج أسفل السطر ${commentTargetLine}`}</span>
                          </button>
                        </div>
                        <pre
                          dir="ltr"
                          className="max-h-64 overflow-auto p-3 rounded-lg bg-[#0d1117] text-slate-100 font-mono text-xs whitespace-pre-wrap"
                        >
                          {commentResult.generatedCode}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. CODE & SECURITY REVIEWER */}
                {selectedPlugin === 'code-reviewer' && (
                  <div className="space-y-4">
                    {/* Instant Offline Security Scan */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">
                          {isEn ? 'Instant Security & Hygiene Scan (Offline)' : 'الفحص الأمني الفوري (محلي بدون إنترنت)'}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800">
                          {localAuditFindings.length} {isEn ? 'alerts' : 'تنبيه'}
                        </span>
                      </div>

                      {localAuditFindings.length === 0 ? (
                        <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>
                            {isEn
                              ? 'No obvious XSS, eval, SQL injection, or hardcoded-secret patterns detected.'
                              : 'لم يتم العثور على أنماط واضحة لثغرات XSS أو eval أو حقن SQL أو أسرار مكشوفة.'}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {localAuditFindings.map((item, i) => (
                            <div
                              key={i}
                              className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 font-semibold">
                                <span className="text-amber-700 dark:text-amber-300">{item.title}</span>
                                <span className="font-mono text-[11px] text-slate-500">Ln {item.line}</span>
                              </div>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400">{item.advice}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Deep AI Code Review */}
                    <button
                      type="button"
                      disabled={reviewLoading}
                      onClick={handleRunAiReview}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {reviewLoading
                          ? isEn
                            ? 'Running Deep AI Audit...'
                            : 'جارٍ المراجعة العميقة بالذكاء الاصطناعي...'
                          : isEn
                            ? 'Deep AI Security & Performance Review'
                            : 'مراجعة عميقة للأمان والسرعة بالذكاء الاصطناعي'}
                      </span>
                    </button>

                    {reviewErr && (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                        {reviewErr}
                      </div>
                    )}

                    {reviewAiResult && (
                      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 space-y-3 text-xs">
                        {reviewAiResult.summary && (
                          <p className="font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                            {reviewAiResult.summary}
                          </p>
                        )}
                        {reviewAiResult.securityFindings?.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="font-bold text-rose-600 dark:text-rose-400">
                              {isEn ? 'Security Notes:' : 'ملاحظات الأمان:'}
                            </div>
                            {reviewAiResult.securityFindings.map((f, idx) => (
                              <div key={idx} className="p-2.5 rounded-lg border border-rose-500/20 bg-white dark:bg-slate-900 space-y-0.5">
                                <div className="font-semibold">
                                  [{String(f.severity || 'info').toUpperCase()}] {f.title} {f.line ? `(Ln ${f.line})` : ''}
                                </div>
                                <div className="text-slate-600 dark:text-slate-400">{f.advice}</div>
                              </div>
                            ))}
                          </div>
                        )}
                        {reviewAiResult.performanceTips?.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="font-bold text-emerald-700 dark:text-emerald-400">
                              {isEn ? 'Performance & Clean Code Tips:' : 'نصائح السرعة وجودة الكود:'}
                            </div>
                            <ul className="list-disc ps-5 space-y-1 text-slate-700 dark:text-slate-300">
                              {reviewAiResult.performanceTips.map((tip, idx) => (
                                <li key={idx}>{tip}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. UNIT TEST GENERATOR */}
                {selectedPlugin === 'unit-test-gen' && (
                  <div className="space-y-4">
                    <button
                      type="button"
                      disabled={testsLoading}
                      onClick={handleRunUnitTests}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold"
                    >
                      <FlaskConical className="w-4 h-4" />
                      <span>
                        {testsLoading
                          ? isEn
                            ? 'Generating Automated Tests...'
                            : 'جارٍ توليد حالات الاختبار...'
                          : isEn
                            ? 'Generate Unit Tests for Active File'
                            : 'توليد اختبارات تلقائية للملف الحالي'}
                      </span>
                    </button>

                    {testsErr && (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                        {testsErr}
                      </div>
                    )}

                    {testsResult && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300" dir="ltr">
                            {testsResult.testFileName}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => copySafe(testsResult.testCode, 'unit-tests')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedId === 'unit-tests' ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy' : 'نسخ'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onCreateOrOpenFile?.(testsResult.testFileName, testsResult.testCode)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                            >
                              <FilePlus2 className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Create Test File in Editor' : 'إنشاء ملف الاختبار في المحرر'}</span>
                            </button>
                          </div>
                        </div>

                        {testsResult.testCasesSummary?.length > 0 && (
                          <ul className="list-disc ps-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                            {testsResult.testCasesSummary.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        )}

                        <pre
                          dir="ltr"
                          className="max-h-64 overflow-auto p-3 rounded-lg bg-[#0d1117] text-slate-100 font-mono text-xs whitespace-pre-wrap"
                        >
                          {testsResult.testCode}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. CODE VISUALIZER / STEP DEBUGGER */}
                {selectedPlugin === 'code-visualizer' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const res = traceCodeExecution(activeCode, activeLang, files, locale);
                            setTraceResult(res);
                            setTraceStepIdx(0);
                            setTracePlaying(false);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Re-Trace' : 'إعادة التتبع'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={traceStepIdx <= 0}
                          onClick={() => {
                            setTracePlaying(false);
                            setTraceStepIdx((i) => Math.max(0, i - 1));
                          }}
                          className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                          aria-label="Previous step"
                        >
                          <SkipBack className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={traceSteps.length === 0}
                          onClick={() => setTracePlaying((p) => !p)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold"
                        >
                          {tracePlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{tracePlaying ? (isEn ? 'Pause' : 'إيقاف') : isEn ? 'Auto Step' : 'تشغيل تلقائي'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={traceStepIdx + 1 >= traceSteps.length}
                          onClick={() => {
                            setTracePlaying(false);
                            setTraceStepIdx((i) => Math.min(traceSteps.length - 1, i + 1));
                          }}
                          className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                          aria-label="Next step"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {traceSteps.length > 0
                          ? `${isEn ? 'Step' : 'الخطوة'} ${traceStepIdx + 1} / ${traceSteps.length}`
                          : isEn
                            ? '0 steps'
                            : '0 خطوات'}
                      </span>
                    </div>

                    {traceSteps.length > 1 && (
                      <input
                        dir="ltr"
                        type="range"
                        min={0}
                        max={traceSteps.length - 1}
                        value={traceStepIdx}
                        onChange={(e) => {
                          setTracePlaying(false);
                          setTraceStepIdx(Number(e.target.value));
                        }}
                        className="w-full accent-sky-600"
                      />
                    )}

                    {traceResult?.transpiledNotice && (
                      <div className="text-[11px] text-sky-600 dark:text-sky-400">{traceResult.transpiledNotice}</div>
                    )}

                    {traceResult?.error && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
                        {traceResult.error}
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Source Lines with Active Line Highlight */}
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#0d1117] text-slate-100 overflow-hidden">
                        <div className="px-3 py-2 border-b border-slate-800 text-[11px] font-semibold text-slate-300">
                          {isEn ? 'Line-by-Line Execution' : 'تتبع السطر الحالي'}
                        </div>
                        <div dir="ltr" className="max-h-72 overflow-auto py-1 font-mono text-xs">
                          {(traceResult?.sourceLines || []).map((lineText, idx) => {
                            const ln = idx + 1;
                            const isCurrent = currentTraceStep?.line === ln;
                            return (
                              <div
                                key={ln}
                                className={`flex items-start gap-2.5 px-3 py-0.5 ${
                                  isCurrent ? 'bg-sky-500/25 text-white font-semibold' : 'text-slate-400'
                                }`}
                              >
                                <span className="w-6 text-end tabular-nums text-[10px] opacity-60 shrink-0">{ln}</span>
                                <span className="whitespace-pre-wrap break-all">{lineText || ' '}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Variables in Memory & Output */}
                      <div className="space-y-3">
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2">
                          <div className="text-xs font-bold">
                            {isEn ? 'Variables in Memory' : 'قيم المتغيرات في الذاكرة'}
                          </div>
                          {currentTraceStep && Object.keys(currentTraceStep.vars || {}).length > 0 ? (
                            <div dir="ltr" className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-xs">
                              {Object.entries(currentTraceStep.vars).map(([k, v]) => {
                                const isChanged =
                                  Array.isArray(currentTraceStep.changedKeys) &&
                                  currentTraceStep.changedKeys.includes(k);
                                return (
                                  <div
                                    key={k}
                                    className={`py-1.5 px-1.5 -mx-1.5 rounded flex items-center justify-between gap-2 transition-colors ${
                                      isChanged ? 'bg-amber-500/15 dark:bg-amber-500/20' : ''
                                    }`}
                                  >
                                    <span className="flex items-center gap-1.5 min-w-0">
                                      <span className="text-sky-600 dark:text-sky-400 font-semibold">{k}</span>
                                      {isChanged && (
                                        <span className="text-[9px] font-sans font-bold uppercase px-1 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300">
                                          {isEn ? 'changed' : 'تغيّر'}
                                        </span>
                                      )}
                                    </span>
                                    <span className="text-emerald-700 dark:text-emerald-300 tabular-nums truncate max-w-[240px]">
                                      {v}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="text-xs text-slate-500">
                              {isEn ? 'No tracked variables at this step yet.' : 'لا توجد متغيرات نشطة عند هذه الخطوة حتى الآن.'}
                            </div>
                          )}
                        </div>

                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-1.5">
                          <div className="text-xs font-bold">{isEn ? 'Console Output So Far' : 'مخرجات الكونسول حتى الآن'}</div>
                          <pre dir="ltr" className="m-0 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-32 overflow-auto">
                            {currentTraceStep?.outputSoFar || traceResult?.output || (isEn ? '(no output)' : '(لا توجد مخرجات)')}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. SMART DIFF CHECKER */}
                {selectedPlugin === 'smart-diff' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">{isEn ? 'Your Code' : 'كودك الحالي'}</span>
                          <button
                            type="button"
                            onClick={() => setDiffUserCode(activeCode)}
                            className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline"
                          >
                            {isEn ? 'Load Active File' : 'تحميل الملف الحالي'}
                          </button>
                        </div>
                        <textarea
                          dir="ltr"
                          rows={7}
                          value={diffUserCode}
                          onChange={(e) => setDiffUserCode(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100 font-mono text-xs outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold">{isEn ? 'Model / Reference Solution' : 'الحل النموذجي للمقارنة'}</span>
                        <textarea
                          dir="ltr"
                          rows={7}
                          value={diffRefCode}
                          onChange={(e) => setDiffRefCode(e.target.value)}
                          placeholder={isEn ? 'Paste reference solution here...' : 'ألصق الحل النموذجي هنا للمقارنة بالألوان...'}
                          className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100 font-mono text-xs outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 font-mono tabular-nums font-bold">
                        {isEn ? 'Similarity:' : 'التطابق:'} {smartDiffResult.stats.similarityPct}%
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                        +{smartDiffResult.stats.added} {isEn ? 'model lines' : 'من النموذجي'}
                      </span>
                      <span className="text-rose-600 dark:text-rose-400 font-mono tabular-nums">
                        -{smartDiffResult.stats.removed} {isEn ? 'extra/different' : 'مختلف/زائد'}
                      </span>
                    </div>

                    {smartDiffResult.suggestions.length > 0 && (
                      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 space-y-1 text-xs">
                        {smartDiffResult.suggestions.map((tip, i) => (
                          <div key={i} className="text-slate-700 dark:text-slate-200">
                            • {tip}
                          </div>
                        ))}
                      </div>
                    )}

                    <div dir="ltr" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#0d1117] max-h-64 overflow-auto font-mono text-xs py-1">
                      {smartDiffResult.lines.map((line, i) => (
                        <div
                          key={i}
                          className={`flex items-start gap-2 px-3 py-0.5 ${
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

                {/* 7. CONTEXTUAL FLASHCARDS */}
                {selectedPlugin === 'flashcards' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-900 text-xs">
                        <button
                          type="button"
                          onClick={() => setFlashSubTab('lang')}
                          className={`px-3 py-1 rounded-md font-medium ${
                            flashSubTab === 'lang' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isEn ? `Current Language (${activeLang})` : `بطاقات اللغة (${activeLang})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFlashSubTab('saved')}
                          className={`px-3 py-1 rounded-md font-medium ${
                            flashSubTab === 'saved' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isEn ? `Saved Deck (${savedFlashcards.length})` : `المحفوظة للمراجعة (${savedFlashcards.length})`}
                        </button>
                      </div>

                      {flashSubTab === 'lang' && (
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute top-2.5 start-2.5" />
                          <input
                            value={flashQuery}
                            onChange={(e) => setFlashQuery(e.target.value)}
                            placeholder={isEn ? 'Filter keywords...' : 'ابحث في البطاقات...'}
                            className="ps-8 pe-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none"
                          />
                        </div>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isEn
                        ? 'Tip: Hover over any keyword or tag directly in the code editor to inspect its flashcard and save it here.'
                        : 'تلميح: مرّر الماوس على أي كلمة مفتاحية أو وسم داخل المحرر ليظهر لك شرح سريع ومثال مع زر الحفظ.'}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(flashSubTab === 'lang' ? langFlashcards : savedFlashcards).map((card) => {
                        const isSaved = savedFlashcards.some((c) => c.id === card.id);
                        const isFlipped = flippedCardId === card.id;
                        return (
                          <div
                            key={card.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span dir="ltr" className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
                                {card.title}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {flashSubTab === 'saved' && (
                                  <button
                                    type="button"
                                    onClick={() => setFlippedCardId(isFlipped ? null : card.id)}
                                    className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[11px]"
                                  >
                                    {isFlipped ? (isEn ? 'Hide' : 'إخفاء') : isEn ? 'Reveal' : 'اختبر نفسك'}
                                  </button>
                                )}
                                {isSaved ? (
                                  <button
                                    type="button"
                                    onClick={() => onRemoveFlashcard?.(card.id)}
                                    className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[11px]"
                                  >
                                    {isEn ? 'Remove' : 'إزالة'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onSaveFlashcard?.(card)}
                                    className="px-2 py-0.5 rounded bg-sky-600 text-white text-[11px]"
                                  >
                                    {isEn ? 'Save' : 'حفظ'}
                                  </button>
                                )}
                              </div>
                            </div>

                            {(flashSubTab === 'lang' || isFlipped) && (
                              <>
                                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{card.summary}</p>
                                {card.example && (
                                  <pre
                                    dir="ltr"
                                    className="m-0 p-2 rounded-lg bg-[#0d1117] text-emerald-300 font-mono text-[11px] whitespace-pre-wrap"
                                  >
                                    {card.example}
                                  </pre>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 8. POMODORO & CODING STATS */}
                {selectedPlugin === 'pomodoro-stats' && (
                  <div className="space-y-5">
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 flex flex-col items-center gap-4 text-center">
                      <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-white dark:bg-slate-950 text-xs">
                        {[
                          { id: 'focus', ar: 'تركيز 25د', en: 'Focus 25m' },
                          { id: 'short', ar: 'راحة قصيرة 5د', en: 'Short Break 5m' },
                          { id: 'long', ar: 'راحة طويلة 15د', en: 'Long Break 15m' },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onPomodoroAction?.('setMode', m.id)}
                            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                              pomodoroState?.mode === m.id
                                ? 'bg-sky-600 text-white'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {isEn ? m.en : m.ar}
                          </button>
                        ))}
                      </div>

                      <div
                        dir="ltr"
                        className="text-5xl font-mono font-bold tabular-nums tracking-tight text-slate-900 dark:text-white"
                      >
                        {formatCountdownMmSs(pomodoroState?.secondsLeft ?? 1500)}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onPomodoroAction?.('toggle')}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                        >
                          {pomodoroState?.running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          <span>
                            {pomodoroState?.running
                              ? isEn
                                ? 'Pause'
                                : 'إيقاف مؤقت'
                              : isEn
                                ? 'Start Timer'
                                : 'بدء المؤقت'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPomodoroAction?.('reset')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Reset' : 'إعادة'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Today's Coding Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5">
                        <div className="text-[11px] text-slate-500">{isEn ? 'Lines Written Today' : 'أسطر الكود اليوم'}</div>
                        <div className="text-2xl font-mono font-bold tabular-nums mt-1 text-sky-600 dark:text-sky-400">
                          {codingStats?.linesWritten || 0}
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5">
                        <div className="text-[11px] text-slate-500">{isEn ? 'Active Focus Time' : 'وقت التعلم النشط'}</div>
                        <div className="text-2xl font-mono font-bold tabular-nums mt-1 text-emerald-600 dark:text-emerald-400">
                          {formatDurationHhMmSs(codingStats?.activeSeconds || 0)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5">
                        <div className="text-[11px] text-slate-500">{isEn ? 'Files Edited' : 'الملفات المعدّلة'}</div>
                        <div className="text-2xl font-mono font-bold tabular-nums mt-1">
                          {codingStats?.filesTouched?.length || 0}
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5">
                        <div className="text-[11px] text-slate-500">{isEn ? 'Completed Pomodoros' : 'جلسات التركيز المكتملة'}</div>
                        <div className="text-2xl font-mono font-bold tabular-nums mt-1 text-amber-600 dark:text-amber-400">
                          {codingStats?.pomodorosCompleted || 0}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 9. QUICK CDN & NPM PACKAGE MANAGER */}
                {selectedPlugin === 'cdn-manager' && (
                  <div className="space-y-4">
                    {onOpenExternalLibs && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-500/10 via-sky-500/10 to-purple-500/10 px-4 py-3">
                        <div className="flex items-start gap-2.5">
                          <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-500 dark:text-indigo-300 shrink-0">
                            <Library className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                              {isEn
                                ? '225+ External Libraries Hub (Google Fonts · Font Awesome · Icons · Linking Guide)'
                                : 'مركز +225 مكتبة خارجية (Google Fonts · Font Awesome · الأيقونات · طرق الربط)'}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                              {isEn
                                ? 'Live typography & clickable icon cheatsheets with step-by-step HTML, CSS (@import) & JS linking snippets.'
                                : 'معاينة حية للخطوط العربية والإنجليزية، لوحة الأيقونات الجاهزة للنسخ والإدراج، وروابط الربط في HTML و CSS و JS.'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={onOpenExternalLibs}
                          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                        >
                          {isEn ? 'Open 225+ Libs Hub' : 'فتح دليل +225 مكتبة'}
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
                        <input
                          value={cdnQuery}
                          onChange={(e) => setCdnQuery(e.target.value)}
                          data-testid="cdn-search-input"
                          placeholder={
                            isEn
                              ? 'Search curated libraries OR live npm registry (e.g. dayjs, zod, three)...'
                              : 'ابحث في المكتبات أو سجل npm المباشر: Tailwind, Chart.js, zod...'
                          }
                          className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-sky-500"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          dir="ltr"
                          value={customNpmName}
                          onChange={(e) => setCustomNpmName(e.target.value)}
                          placeholder={isEn ? 'Custom npm pkg (e.g. canvas-confetti)' : 'اسم حزمة مخصصة (npm)'}
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          disabled={!customNpmName.trim()}
                          onClick={() => {
                            const pkg = buildCustomCdnPackage(customNpmName);
                            if (pkg) handleInjectCdn(pkg);
                            setCustomNpmName('');
                          }}
                          className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                        >
                          {isEn ? 'Add Custom' : 'إضافة مخصصة'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {CDN_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setCdnCategory(cat.id)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                              cdnCategory === cat.id
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {isEn ? cat.en : cat.ar}
                          </button>
                        ))}
                      </div>

                      <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={syncPackageJson}
                          onChange={(e) => setSyncPackageJson(e.target.checked)}
                          className="accent-sky-600 rounded"
                        />
                        <span>{isEn ? 'Sync package.json' : 'تحديث package.json تلقائياً'}</span>
                      </label>
                    </div>

                    {cdnStatusMsg && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        {cdnStatusMsg}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        {isEn
                          ? `Showing ${Math.min(visibleCdnCount, filteredCdnPackages.length)} of ${filteredCdnPackages.length} curated packages (+ Unlimited Live npm)`
                          : `عرض ${Math.min(visibleCdnCount, filteredCdnPackages.length)} من أصل ${filteredCdnPackages.length} حزمة جاهزة (+ سجل npm بلا حدود)`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {filteredCdnPackages.slice(0, visibleCdnCount).map((pkg) => {
                        const installed = installedCdnIds.has(pkg.id) || (pkg.npmName && installedCdnIds.has(pkg.npmName));
                        return (
                          <div
                            key={pkg.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold">{pkg.name}</span>
                                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                                  v{pkg.version}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                {isEn ? pkg.descEn : pkg.descAr}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => copySafe(pkg.htmlTag || pkg.esmImport, `cdn-${pkg.id}`)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px]"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{copiedId === `cdn-${pkg.id}` ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy Tag' : 'نسخ الرابط'}</span>
                              </button>

                              <div className="flex items-center gap-1.5">
                                {installed && (
                                  <button
                                    type="button"
                                    onClick={() => handleUninstallCdn(pkg)}
                                    className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-[11px] font-medium"
                                  >
                                    {isEn ? 'Remove' : 'إزالة'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  data-testid={`cdn-add-${pkg.id}`}
                                  onClick={() => handleInjectCdn(pkg)}
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    installed
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                      : 'bg-sky-600 hover:bg-sky-500 text-white'
                                  }`}
                                >
                                  {installed ? <Check className="w-3.5 h-3.5" /> : <PackagePlus className="w-3.5 h-3.5" />}
                                  <span>
                                    {installed
                                      ? isEn
                                        ? 'Installed'
                                        : 'مُثبّتة'
                                      : isEn
                                        ? 'Install'
                                        : 'تثبيت'}
                                  </span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {filteredCdnPackages.length > visibleCdnCount && (
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setVisibleCdnCount((n) => n + 80)}
                          className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                        >
                          {isEn
                            ? `Load 80 More Packages (${filteredCdnPackages.length - visibleCdnCount} remaining)`
                            : `عرض 80 حزمة إضافية (متبقي ${filteredCdnPackages.length - visibleCdnCount})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisibleCdnCount(filteredCdnPackages.length)}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium"
                        >
                          {isEn ? 'Show All' : 'عرض الكل'}
                        </button>
                      </div>
                    )}

                    {/* Unlimited Live npm Registry Browse & Search Results */}
                    <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                        <span>{isEn ? 'Live npm Registry (Unlimited Ecosystem)' : 'سجل npm العالمي المباشر (ملايين الحزم)'}</span>
                        <button
                          type="button"
                          onClick={handleLoadMoreNpm}
                          disabled={npmLoading}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold disabled:opacity-50"
                        >
                          {npmLoading
                            ? isEn
                              ? 'Loading npm...'
                              : 'جارٍ التحميل...'
                            : npmResults.length > 0
                              ? isEn
                                ? 'Load More npm +'
                                : 'تحميل المزيد من npm +'
                              : isEn
                                ? 'Browse Live npm'
                                : 'تصفح npm مباشرة'}
                        </button>
                      </div>
                      {npmResults.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {npmResults.map((pkg) => {
                            const installed = installedCdnIds.has(pkg.id) || installedCdnIds.has(pkg.npmName);
                            return (
                              <div
                                key={pkg.id}
                                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 flex flex-col justify-between gap-2.5"
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span dir="ltr" className="text-xs font-mono font-bold truncate">{pkg.npmName}</span>
                                    <span className="font-mono text-[10px] text-slate-500 tabular-nums shrink-0">v{pkg.version}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                                    {pkg.descEn}
                                  </p>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10px] text-slate-400 truncate">{pkg.publisher}</span>
                                  <button
                                    type="button"
                                    onClick={() => (installed ? handleUninstallCdn(pkg) : handleInjectCdn(pkg))}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                                      installed
                                        ? 'border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10'
                                        : 'bg-sky-600 hover:bg-sky-500 text-white'
                                    }`}
                                  >
                                    {installed ? (isEn ? 'Uninstall' : 'إزالة') : isEn ? 'Install' : 'تثبيت'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : !npmLoading && cdnQuery.trim().length >= 2 ? (
                        <div className="text-xs text-slate-500">{isEn ? 'No matching npm packages found.' : 'لا توجد نتائج مطابقة في سجل npm.'}</div>
                      ) : null}
                    </div>
                  </div>
                )}

                {/* 10. CROSS-LANGUAGE CODE TRANSLATOR */}
                {selectedPlugin === 'code-translator' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          {isEn ? 'From Language' : 'من لغة'}
                        </label>
                        <select
                          dir="ltr"
                          value={transSourceLang}
                          onChange={(e) => setTransSourceLang(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono outline-none"
                        >
                          {ALL_LANGUAGE_OPTIONS.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.label} ({l.id})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          {isEn ? 'To Language' : 'إلى لغة'}
                        </label>
                        <select
                          dir="ltr"
                          value={transTargetLang}
                          onChange={(e) => setTransTargetLang(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono outline-none"
                        >
                          {ALL_LANGUAGE_OPTIONS.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.label} ({l.id})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <textarea
                      dir="ltr"
                      rows={6}
                      value={transSourceCode}
                      onChange={(e) => setTransSourceCode(e.target.value)}
                      placeholder={isEn ? 'Paste source code to translate...' : 'ضع الكود المراد تحويله هنا...'}
                      className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100 font-mono text-xs outline-none"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      {['js', 'html', 'css'].includes(transTargetLang) && (
                        <button
                          type="button"
                          onClick={handleLocalWebTranslate}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-500/20"
                        >
                          <Layers className="w-4 h-4" />
                          <span>{isEn ? 'Instant Offline Web Convert' : 'تحويل فوري محلي (بدون مفتاح API)'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={transLoading || !transSourceCode.trim()}
                        onClick={handleAiTranslate}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold"
                      >
                        <ArrowRightLeft className="w-4 h-4" />
                        <span>
                          {transLoading
                            ? isEn
                              ? 'Translating with AI...'
                              : 'جارٍ التحويل بالذكاء الاصطناعي...'
                            : isEn
                              ? 'Translate with AI (300+ Languages)'
                              : 'تحويل بالذكاء الاصطناعي بين الـ 300 لغة'}
                        </span>
                      </button>
                    </div>

                    {transErr && (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                        {transErr}
                      </div>
                    )}

                    {transResult && (
                      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-sky-700 dark:text-sky-300">
                            {transSourceLang} → {transTargetLang}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => copySafe(transResult.translatedCode, 'trans-code')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedId === 'trans-code' ? (isEn ? 'Copied' : 'تم النسخ') : isEn ? 'Copy' : 'نسخ'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const meta = ALL_LANGUAGE_OPTIONS.find((l) => l.id === transTargetLang);
                                const fname = meta?.defaultFile || `translated.${meta?.ext || transTargetLang}`;
                                onCreateOrOpenFile?.(fname, transResult.translatedCode);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                            >
                              <FilePlus2 className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Open in New File' : 'فتح في ملف جديد'}</span>
                            </button>
                          </div>
                        </div>

                        {transResult.keyDifferences?.length > 0 && (
                          <ul className="list-disc ps-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                            {transResult.keyDifferences.map((d, idx) => (
                              <li key={idx}>{d}</li>
                            ))}
                          </ul>
                        )}

                        <pre
                          dir="ltr"
                          className="max-h-64 overflow-auto p-3 rounded-lg bg-[#0d1117] text-slate-100 font-mono text-xs whitespace-pre-wrap"
                        >
                          {transResult.translatedCode}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
