'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  PanelLeft,
  PanelRight,
  Search,
  Wand2,
  WrapText,
  Sun,
  Moon,
  Download,
  RefreshCw,
  ExternalLink,
  Maximize2,
  Minimize2,
  Monitor,
  Tablet,
  Smartphone,
  Terminal,
  AlertTriangle,
  Trash2,
  Command,
  X,
  ImageIcon,
  Film,
  Music,
  Languages,
  Keyboard,
  FolderDown,
  FolderArchive,
  FolderInput,
  Files,
  Layers,
  Settings,
  ChevronRight,
  Minus,
  Plus,
  GitBranch,
  SlidersHorizontal,
  Check,
  Columns2,
  Rows2,
  Globe,
  Copy,
  GitCommit,
  ArrowLeft,
  ArrowRight,
  Home,
  Zap,
  Code2,
  Eye,
  Triangle,
  Link2,
  BookOpen,
  FileCode2,
  FolderGit2,
  Send,
  Puzzle,
  PackagePlus,
  Clock,
  Blocks,
  Palette,
  Trophy,
  Award,
  Cloud,
  MessageCircle,
  Users,
  User,
  LogIn,
  Radio,
  BadgeCheck,
  Shield,
  ShieldAlert,
  Sparkles,
  Library,
  Bell,
  Cpu,
} from 'lucide-react';
import AuthModal from './components/AuthModal';
import ProfileSettingsModal from './components/ProfileSettingsModal';
import CertificateModal from './components/CertificateModal';
import LeaderboardModal from './components/LeaderboardModal';
import CloudProjectsModal from './components/CloudProjectsModal';
import CommunityChatModal from './components/CommunityChatModal';
import CollaborationModal from './components/CollaborationModal';
import AdminDashboardModal from './components/AdminDashboardModal';
import CopilotAssistantModal from './components/CopilotAssistantModal';
import NotificationsModal from './components/NotificationsModal';
import WebContainerModal from './components/WebContainerModal';
import {
  deleteCloudProject,
  deleteCustomLanguage,
  getCloudProjectById,
  incrementCloudProjectViews,
  joinCollabSessionByIdOrCode,
  leaveCollabSession,
  loadCachedCustomLanguages,
  loadStoredUserSession,
  loadUserCloudWorkspace,
  logoutUserAccount,
  resolveCloudProjectFiles,
  sanitizeDocId,
  saveCloudProject,
  saveStoredUserSession,
  saveUserCloudWorkspace,
  subscribeCollabSession,
  subscribeCurrentUserDoc,
  subscribeCustomLanguages,
  subscribeMyProjects,
  subscribeOwnerImportRequests,
  subscribeUserCertificates,
  subscribeUserNotifications,
  syncCollabFileTransaction,
  updateCollabPresence,
} from './lib/firebaseService';
import {
  getCollaboratorColor,
  isParticipantActive,
  mergeThreeWay,
} from './lib/collabMerge';
import AddCustomLanguageModal from './components/AddCustomLanguageModal';
import {
  NOTIF_CLEARED_LS_KEY,
  NOTIF_READ_LS_KEY,
  countUnreadNotifications,
  createLocalNotification,
  loadBrowserNotifEnabled,
  loadIdSet,
  loadLocalNotifications,
  mergeNotificationsFeed,
  requestBrowserNotificationsPermission,
  saveIdSet,
  saveLocalNotifications,
  triggerBrowserNotification,
} from './lib/notificationsEngine';
import EditorGroupPane from './components/EditorGroupPane';
import FileExplorer from './components/FileExplorer';
import LanguageIcon from './components/LanguageIcon';
import MobileCodeBar from './components/MobileCodeBar';
import CommandPalette from './components/CommandPalette';
import QuickOpenModal from './components/QuickOpenModal';
import IntegratedTerminal, { DEFAULT_TERMINAL_ENTRIES } from './components/IntegratedTerminal';
import { formatExecutionTerminalEntries } from './lib/terminalEngine';
import GitHubPushModal from './components/GitHubPushModal';
import VercelDeployModal from './components/VercelDeployModal';
import GuideModal from './components/GuideModal';
import SourceCodeModal from './components/SourceCodeModal';
import LanguageReferenceModal from './components/LanguageReferenceModal';
import JsonBackupModal from './components/JsonBackupModal';
import PluginsHubModal from './components/PluginsHubModal';
import MarketplaceModal from './components/MarketplaceModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import {
  ExportProjectModal,
  LanguagesModal,
  ShortcutsModal,
  TemplatesModal,
  CodeReviewModal,
  DependencyGraphModal,
} from './components/IdeModals';
import {
  getDefaultEnabledPlugins,
  loadEnabledPlugins,
  saveEnabledPlugins,
} from './lib/pluginRegistry';
import {
  EDITOR_THEMES,
  MARKETPLACE_EXTENSIONS,
  getDefaultInstalledExtensions,
  isAiExtensionInstalled,
  loadActiveEditorTheme,
  loadInstalledExtensions,
  resetAllInstalledExtensions,
  saveActiveEditorTheme,
  saveInstalledExtensions,
} from './lib/marketplaceCatalog';
import { CDN_CATALOG, injectCdnPackageIntoFiles } from './lib/cdnPackageCatalog';
import { insertUsageSnippetIntoFiles } from './lib/externalLibsCatalog';
import {
  loadSavedFlashcards,
  removeFlashcardFromDeck,
  saveFlashcardToDeck,
} from './lib/flashcardsEngine';
import {
  createEmptyDayStats,
  formatCountdownMmSs,
  loadTodayCodingStats,
  saveTodayCodingStats,
} from './lib/pomodoroStats';
import { getAllLanguageOptions, WORKSPACE_TEMPLATES, detectLang, getLangMeta, setCustomLanguagesRegistry } from './lib/workspaces';
import { diagnose, explainRuntimeError, formatCode } from './lib/diagnostics';
import { formatWithPrettier } from './lib/formatter';
import { detectHtmlResponse, isPyodideReady, resolvePreviewTarget, runCode, runWorker, transpileWorkspaceFileToWeb } from './lib/runner';
import { compileCssHmrAsync, compilePreviewDocAsync, transpileFileToWebAsync } from './lib/previewCompilerClient';
import { buildCapstoneExpectedPreviewHtml, buildCapstoneUserPreviewHtml } from './lib/capstonePreviewBuilder';
import { classifyPreviewUpdate } from './lib/hmrEngine';
import { parseSimpleBrowserInput, sanitizeEmbedUrl } from './lib/simpleBrowser';
import { I18nProvider } from './lib/LocaleContext';
import { createTranslator, getToggleLocale, normalizeLocale } from './lib/i18n';
import {
  buildProjectZip,
  clearGitHubLink,
  clearVercelLink,
  extractZipArchive,
  importFolderFileList,
  isMediaEntry,
  loadGitHubLink,
  loadProjectName,
  loadVercelLink,
  loadWorkspaceFiles,
  listSavedProjects,
  saveLocalProject,
  deleteLocalProject,
  sanitizeProjectName,
  saveGitHubLink,
  saveProjectName,
  saveVercelLink,
  saveWorkspaceFiles,
} from './lib/storage';
import {
  buildGitHubSnapshot,
  computeGitHubChanges,
  getEntrySignature,
} from './lib/githubSync';
import {
  MAX_EDITOR_GROUPS,
  closeEditorGroup,
  closeTabInGroup,
  createInitialGroups,
  getActiveGroup,
  moveTabBetweenGroups,
  normalizeGroups,
  openFileInGroup,
  removeFileFromGroups,
  renameFileInGroups,
  splitEditorGroup,
} from './lib/editorGroups';
import {
  createWorkspaceFile,
  deleteWorkspaceFile,
  deleteWorkspaceFolder,
  renameWorkspaceFile,
  renameWorkspaceFolder,
} from './lib/workspaceFiles';

const STORAGE_FILES_LEGACY = 'codelab_ide_files_v1';
const STORAGE_TABS = 'codelab_ide_tabs_v1';
const STORAGE_ACTIVE = 'codelab_ide_active_v1';
const STORAGE_GROUPS = 'codelab_ide_groups_v1';
const STORAGE_ACTIVE_GROUP = 'codelab_ide_active_group_v1';
const STORAGE_SPLIT_DIR = 'codelab_ide_split_dir_v1';
const STORAGE_PREFS = 'codelab_ide_prefs_v1';
const STORAGE_WS_UPDATED_AT = 'codelab_ide_ws_updated_at_v1';
const STORAGE_DEVICE_ID = 'codelab_device_id_v1';

const DEFAULT_TPL = WORKSPACE_TEMPLATES[0];
const INITIAL_GROUP_STATE = createInitialGroups(
  [DEFAULT_TPL.entryFile, 'styles.css', 'app.js'],
  DEFAULT_TPL.entryFile
);

function isDefaultStarterWorkspace(filesObj) {
  if (!filesObj || typeof filesObj !== 'object') return true;
  const keys = Object.keys(filesObj);
  const starterKeys = Object.keys(DEFAULT_TPL.files);
  if (keys.length === 0) return true;
  if (keys.length !== starterKeys.length) return false;
  return starterKeys.every((k) => filesObj[k] === DEFAULT_TPL.files[k]);
}
const SHARED_MARKETPLACE_PLUGIN_IDS = new Set([
  'ai-autofixer',
  'comment-to-code',
  'code-reviewer',
  'unit-test-gen',
  'code-visualizer',
  'smart-diff',
  'flashcards',
  'pomodoro-stats',
  'cdn-manager',
  'code-translator',
]);

export default function CodeLabIDE() {
  const [files, setFiles] = useState(DEFAULT_TPL.files);
  const [editorGroups, setEditorGroups] = useState(INITIAL_GROUP_STATE.groups);
  const [activeGroupId, setActiveGroupId] = useState(INITIAL_GROUP_STATE.activeGroupId);
  const [splitDirection, setSplitDirection] = useState('horizontal'); // 'horizontal' | 'vertical'
  const [groupRatios, setGroupRatios] = useState(null);
  const [projectName, setProjectName] = useState('my-codelab-project');
  const [hydrated, setHydrated] = useState(false);

  const [prefs, setPrefs] = useState({
    theme: 'dark',
    locale: 'ar',
    fontSize: 14,
    tabSize: 2,
    wordWrap: false,
    autoRun: true,
    showExplorer: true,
    showPreview: true,
    showDock: true,
    showMobileBar: false,
    showMinimap: true,
  });

  const { locale, dir, dict, t } = useMemo(
    () => createTranslator(prefs.locale),
    [prefs.locale]
  );

  const [isMobile, setIsMobile] = useState(false);
  const [editorFocused, setEditorFocused] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(null);
  const [isOnline, setIsOnline] = useState(true);

  const [cursor, setCursor] = useState({ line: 1, col: 1, selected: 0, lines: 1 });
  const [dockTab, setDockTab] = useState('terminal'); // 'terminal' | 'console' | 'problems'
  const [dockExpanded, setDockExpanded] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [terminalEntries, setTerminalEntries] = useState(DEFAULT_TERMINAL_ENTRIES);
  const [terminalCwd, setTerminalCwd] = useState('');
  const [terminalVirtualDirs, setTerminalVirtualDirs] = useState(() => new Set());
  const [terminalEnvVars, setTerminalEnvVars] = useState({});
  const [terminalHistory, setTerminalHistory] = useState([]);
  const [replInput, setReplInput] = useState('');
  const [previewDoc, setPreviewDoc] = useState('');
  const [previewRev, setPreviewRev] = useState(0);
  const [previewViewport, setPreviewViewport] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  const [previewToken, setPreviewToken] = useState('live');
  const [previewRoute, setPreviewRoute] = useState('/');
  const [previewNav, setPreviewNav] = useState({ entries: ['/'], idx: 0 });
  const [previewAddressInput, setPreviewAddressInput] = useState('/');
  const [previewExternalUrl, setPreviewExternalUrl] = useState('');
  const [embedUrlInput, setEmbedUrlInput] = useState('');
  const [embedError, setEmbedError] = useState('');
  const [hmrActive, setHmrActive] = useState(false);
  const [previewPaneMode, setPreviewPaneMode] = useState('live'); // 'live' | 'webcode' | 'embed'
  const [webCodeLangTab, setWebCodeLangTab] = useState('js'); // 'html' | 'css' | 'js'
  const [compiledWebCode, setCompiledWebCode] = useState(null);
  const [lastExecResult, setLastExecResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState(null);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteInitialQuery, setPaletteInitialQuery] = useState('');
  const [quickOpenOpen, setQuickOpenOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [languagesOpen, setLanguagesOpen] = useState(false);
  const [customLanguages, setCustomLanguages] = useState([]);
  const [addLangModalOpen, setAddLangModalOpen] = useState(false);
  const [editingCustomLang, setEditingCustomLang] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [graphOpen, setGraphOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [langRefOpen, setLangRefOpen] = useState(false);
  const [langRefRequestedTab, setLangRefRequestedTab] = useState(null);
  const [activeCapstone, setActiveCapstone] = useState(null);
  const [capstonePreviewMode, setCapstonePreviewMode] = useState('auto');
  const [jsonBackupOpen, setJsonBackupOpen] = useState(false);
  const [savedProjects, setSavedProjects] = useState([]);
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [sourcePrefillUrl, setSourcePrefillUrl] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [githubOpen, setGithubOpen] = useState(false);
  const [githubSessionToken, setGithubSessionToken] = useState(null);
  const [githubUser, setGithubUser] = useState(null);
  const [githubLink, setGithubLink] = useState(null);
  const [vercelOpen, setVercelOpen] = useState(false);
  const [vercelSessionToken, setVercelSessionToken] = useState(null);
  const [vercelUser, setVercelUser] = useState(null);
  const [vercelTeams, setVercelTeams] = useState([]);
  const [vercelLink, setVercelLink] = useState(null);

  // Plugin System, Marketplace Extensions/Themes, Flashcards & Pomodoro/Coding Stats
  const [pluginsOpen, setPluginsOpen] = useState(false);
  const [activePluginTab, setActivePluginTab] = useState('ai-autofixer');
  const [pluginErrorCtx, setPluginErrorCtx] = useState(null);
  const [enabledPlugins, setEnabledPlugins] = useState(() => getDefaultEnabledPlugins());
  const [marketplaceOpen, setMarketplaceOpen] = useState(false);
  const [marketplaceTab, setMarketplaceTab] = useState('extensions');
  const [installedExtensions, setInstalledExtensions] = useState(() => getDefaultInstalledExtensions());
  const [copilotOpen, setCopilotOpen] = useState(false);
  const hasAiExtInstalled = useMemo(
    () => isAiExtensionInstalled(installedExtensions),
    [installedExtensions]
  );
  const [editorThemeId, setEditorThemeId] = useState('default');
  const [savedFlashcards, setSavedFlashcards] = useState([]);
  const [codingStats, setCodingStats] = useState(() => createEmptyDayStats());
  const [pomodoroState, setPomodoroState] = useState({
    mode: 'focus',
    secondsLeft: 25 * 60,
    running: false,
  });

  // Firebase Auth, Profile, Certificates, Leaderboard, Cloud Projects, Chat & Real-Time Collab
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [cloudProjectsOpen, setCloudProjectsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInitialPeer, setChatInitialPeer] = useState(null);
  const [collabModalOpen, setCollabModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [localNotifications, setLocalNotifications] = useState([]);
  const [cloudNotifications, setCloudNotifications] = useState([]);
  const [ownerImportReqNotifs, setOwnerImportReqNotifs] = useState([]);
  const [readNotifIds, setReadNotifIds] = useState(() => new Set());
  const [clearedNotifIds, setClearedNotifIds] = useState(() => new Set());
  const [browserNotifEnabled, setBrowserNotifEnabled] = useState(false);
  const [dismissedWarningId, setDismissedWarningId] = useState('');
  const [activeCollabSession, setActiveCollabSession] = useState(null);
  const [collabFollowUid, setCollabFollowUid] = useState('');
  const [userCertificates, setUserCertificates] = useState([]);
  const [activeCertificate, setActiveCertificate] = useState(null);
  const [activeCloudProjectId, setActiveCloudProjectId] = useState('');
  const [webContainerOpen, setWebContainerOpen] = useState(false);
  const [cloudMyProjects, setCloudMyProjects] = useState([]);
  const cloudMyProjectsRef = useRef([]);
  cloudMyProjectsRef.current = cloudMyProjects;
  const activeCloudProjectIdRef = useRef(activeCloudProjectId);
  activeCloudProjectIdRef.current = activeCloudProjectId;
  const projectNameRef = useRef(projectName);
  projectNameRef.current = projectName;
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;
  const deviceIdRef = useRef('');
  const suppressNextCloudPushRef = useRef(false);
  const isRemoteCollabUpdateRef = useRef(false);
  const collabRevRef = useRef(0);
  const pendingCollabCodeRef = useRef('');
  const lastSyncedCollabFilesRef = useRef({});
  const dirtyCollabFilesRef = useRef(new Set());
  const deletedCollabPathsRef = useRef(new Set());
  const collabSyncInFlightRef = useRef(false);
  const collabNeedsFlushRef = useRef(false);
  const collabCursorRef = useRef({ line: 1, col: 1, anchor: 0, head: 0 });
  const collabPresenceThrottleRef = useRef(0);
  const collabTypingTimerRef = useRef(null);

  const githubChanges = useMemo(() => {
    if (!githubLink && !githubOpen) {
      return {
        hasBaseline: false,
        added: [],
        modified: [],
        deleted: [],
        unchanged: [],
        changes: [],
        statusMap: {},
        totalChanges: 0,
      };
    }
    return computeGitHubChanges(files, githubLink?.syncedSnapshot);
  }, [files, githubLink, githubOpen]);

  const editorApisRef = useRef({});
  const activeGroupIdRef = useRef(activeGroupId);
  activeGroupIdRef.current = activeGroupId;
  const splitContainerRef = useRef(null);
  const editorApiRef = useRef({
    openFind: () => editorApisRef.current[activeGroupIdRef.current]?.current?.openFind?.(),
    jumpToLine: (line) => editorApisRef.current[activeGroupIdRef.current]?.current?.jumpToLine?.(line),
    focus: () => editorApisRef.current[activeGroupIdRef.current]?.current?.focus?.(),
    blur: () => editorApisRef.current[activeGroupIdRef.current]?.current?.blur?.(),
    triggerAutocomplete: () => editorApisRef.current[activeGroupIdRef.current]?.current?.triggerAutocomplete?.(),
    undo: () => editorApisRef.current[activeGroupIdRef.current]?.current?.undo?.(),
    redo: () => editorApisRef.current[activeGroupIdRef.current]?.current?.redo?.(),
    toggleComment: () => editorApisRef.current[activeGroupIdRef.current]?.current?.toggleComment?.(),
    indent: () => editorApisRef.current[activeGroupIdRef.current]?.current?.indent?.(),
    moveCursor: (delta) => editorApisRef.current[activeGroupIdRef.current]?.current?.moveCursor?.(delta),
    insertSymbol: (sym) => editorApisRef.current[activeGroupIdRef.current]?.current?.insertSymbol?.(sym),
    insertSnippet: (tpl) => editorApisRef.current[activeGroupIdRef.current]?.current?.insertSnippet?.(tpl),
    getCursorLineInfo: () => editorApisRef.current[activeGroupIdRef.current]?.current?.getCursorLineInfo?.(),
    insertBelowLine: (ln, txt) => editorApisRef.current[activeGroupIdRef.current]?.current?.insertBelowLine?.(ln, txt),
  });
  const lastCodingTickRef = useRef(0);
  const noticeTimerRef = useRef(null);
  const settingsRef = useRef(null);
  const zipInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const previewIframeRef = useRef(null);
  const prevPreviewFilesRef = useRef(null);
  const prevPreviewActiveRef = useRef('');
  const prevPreviewTargetRef = useRef('');
  const hmrTimerRef = useRef(null);
  const syncAbortRef = useRef(null);
  const lastSyncedKeyRef = useRef('');

  const registerEditorApi = useCallback((groupId, ref) => {
    if (ref) {
      editorApisRef.current[groupId] = ref;
    } else {
      delete editorApisRef.current[groupId];
    }
  }, []);

  const activeGroup = useMemo(
    () => getActiveGroup(editorGroups, activeGroupId),
    [editorGroups, activeGroupId]
  );
  const activeFile = activeGroup.activeFile;
  const localFilesRef = useRef(files);
  localFilesRef.current = files;
  const activeFileRef = useRef(activeFile);
  activeFileRef.current = activeFile;

  const showNotice = useCallback((msg) => {
    setNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 2600);
  }, []);

  const pushAppNotification = useCallback(
    ({
      title,
      message = '',
      category = 'system',
      actionType = '',
      actionLabelAr = '',
      actionLabelEn = '',
    }) => {
      if (!title) return;
      const entry = createLocalNotification({
        title,
        message,
        category,
        actionType,
        actionLabelAr,
        actionLabelEn,
        source: 'local',
      });
      setLocalNotifications((prev) => {
        const next = [entry, ...(prev || [])].slice(0, 60);
        saveLocalNotifications(next);
        return next;
      });
      triggerBrowserNotification(title, message);
    },
    []
  );

  useEffect(() => {
    const existingLocal = loadLocalNotifications();
    const existingRead = loadIdSet(NOTIF_READ_LS_KEY);
    const existingCleared = loadIdSet(NOTIF_CLEARED_LS_KEY);
    setReadNotifIds(existingRead);
    setClearedNotifIds(existingCleared);
    setBrowserNotifEnabled(loadBrowserNotifEnabled());
    if (existingLocal.length === 0 && !existingCleared.has('welcome_codelab_v1')) {
      const welcome = createLocalNotification({
        title: 'مرحباً بك في كود لاب IDE 🚀',
        message: 'تم تفعيل نظام الإشعارات وتحديث متجر المكتبات بأكثر من 225 مكتبة و88 خطاً من Google Fonts و294 أيقونة Font Awesome.',
        category: 'system',
        actionType: 'open_libs',
        actionLabelAr: 'استكشاف المكتبات',
        actionLabelEn: 'Explore Libraries',
      });
      welcome.id = 'welcome_codelab_v1';
      saveLocalNotifications([welcome]);
      setLocalNotifications([welcome]);
    } else {
      setLocalNotifications(existingLocal);
    }
  }, []);

  useEffect(() => {
    const cachedCustom = loadCachedCustomLanguages();
    if (cachedCustom.length) {
      const normalized = setCustomLanguagesRegistry(cachedCustom);
      setCustomLanguages([...normalized]);
    }
    const unsubCustomLangs = subscribeCustomLanguages((list) => {
      const normalized = setCustomLanguagesRegistry(list || []);
      setCustomLanguages([...normalized]);
    });
    return () => {
      unsubCustomLangs?.();
    };
  }, []);

  useEffect(() => {
    const unsubNotifs = subscribeUserNotifications(currentUser?.uid || '', (list) => {
      setCloudNotifications(list || []);
    });
    let unsubImportReqs = () => {};
    if (currentUser?.uid) {
      unsubImportReqs = subscribeOwnerImportRequests(currentUser.uid, (reqs) => {
        const pending = (reqs || [])
          .filter((r) => r.status === 'pending')
          .map((r) => ({
            id: `impreq_${r.id}`,
            title: `📥 طلب استيراد لمشروع "${r.projectName || 'مشروع'}"`,
            message: `طلب ${r.requesterName || 'مستخدم'} إذن استيراد مشروعك السحابي.${r.message ? ` — "${r.message}"` : ''}`,
            category: 'cloud',
            senderName: r.requesterName || '',
            actionType: 'open_cloud_projects',
            actionLabelAr: 'مراجعة الطلب',
            actionLabelEn: 'Review Request',
            source: 'cloud',
            createdAt: r.updatedAt || r.createdAt || new Date().toISOString(),
          }));
        setOwnerImportReqNotifs(pending);
      });
    } else {
      setOwnerImportReqNotifs([]);
    }
    return () => {
      unsubNotifs?.();
      unsubImportReqs?.();
    };
  }, [currentUser?.uid]);

  const notificationsFeed = useMemo(
    () =>
      mergeNotificationsFeed(
        localNotifications,
        [...cloudNotifications, ...ownerImportReqNotifs],
        readNotifIds,
        clearedNotifIds
      ),
    [localNotifications, cloudNotifications, ownerImportReqNotifs, readNotifIds, clearedNotifIds]
  );

  const unreadNotifCount = useMemo(
    () => countUnreadNotifications(notificationsFeed),
    [notificationsFeed]
  );

  const handleMarkNotifRead = useCallback((id) => {
    if (!id) return;
    setReadNotifIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      saveIdSet(NOTIF_READ_LS_KEY, next);
      return next;
    });
  }, []);

  const handleMarkAllNotifsRead = useCallback(() => {
    setReadNotifIds((prev) => {
      const next = new Set(prev);
      for (const item of notificationsFeed) {
        if (item?.id) next.add(item.id);
      }
      saveIdSet(NOTIF_READ_LS_KEY, next);
      return next;
    });
  }, [notificationsFeed]);

  const handleClearAllNotifs = useCallback(() => {
    setClearedNotifIds((prev) => {
      const next = new Set(prev);
      for (const item of notificationsFeed) {
        if (item?.id) next.add(item.id);
      }
      saveIdSet(NOTIF_CLEARED_LS_KEY, next);
      return next;
    });
    setLocalNotifications([]);
    saveLocalNotifications([]);
  }, [notificationsFeed]);

  const handleToggleBrowserNotifs = useCallback(async () => {
    const res = await requestBrowserNotificationsPermission();
    setBrowserNotifEnabled(Boolean(res.granted));
    showNotice(
      res.granted
        ? locale === 'en'
          ? 'Browser notifications enabled'
          : 'تم تفعيل إشعارات المتصفح بنجاح'
        : locale === 'en'
          ? 'Browser notifications permission denied or unavailable'
          : 'لم يتم منح إذن إشعارات المتصفح'
    );
  }, [locale, showNotice]);

  const handleTriggerNotifAction = useCallback((item) => {
    setNotificationsOpen(false);
    const act = item?.actionType;
    if (act === 'open_cloud_projects') setCloudProjectsOpen(true);
    else if (act === 'open_certificates') setProfileModalOpen(true);
    else if (act === 'open_chat') setChatOpen(true);
    else if (act === 'open_libs') {
      setMarketplaceTab('libraries');
      setMarketplaceOpen(true);
    } else if (act === 'open_admin') setAdminModalOpen(true);
    else if (act === 'open_levels') {
      setLangRefRequestedTab('levels');
      setLangRefOpen(true);
    }
  }, []);

  const copyTextSafely = useCallback(async (text) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    if (typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = String(text ?? '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch {}
    }
    return false;
  }, []);

  const handleSetLocale = useCallback(
    (nextLocale) => {
      const normalized = normalizeLocale(nextLocale);
      setPrefs((p) => ({ ...p, locale: normalized }));
      const nextTranslator = createTranslator(normalized);
      showNotice(nextTranslator.t('languageSwitchedNotice'));
    },
    [showNotice]
  );

  const handleToggleLocale = useCallback(() => {
    handleSetLocale(getToggleLocale(locale));
  }, [handleSetLocale, locale]);

  const restoreCloudWorkspaceForUser = useCallback(
    async (user, { localFilesSnapshot = null } = {}) => {
      if (!user?.uid) return false;
      try {
        const ws = await loadUserCloudWorkspace(user.uid);
        if (!ws?.files || typeof ws.files !== 'object' || Object.keys(ws.files).length === 0) {
          return false;
        }
        let localUpdatedAt = 0;
        try {
          localUpdatedAt = Number(localStorage.getItem(STORAGE_WS_UPDATED_AT) || 0);
        } catch {}
        const currentFilesCheck = localFilesSnapshot || localFilesRef.current;
        const shouldApply =
          isDefaultStarterWorkspace(currentFilesCheck) ||
          !localUpdatedAt ||
          Number(ws.updatedAtMs || 0) > localUpdatedAt;
        if (!shouldApply) return false;

        suppressNextCloudPushRef.current = true;
        setFiles(ws.files);
        const keys = Object.keys(ws.files);
        const entry =
          ws.activeFile && ws.files[ws.activeFile] !== undefined
            ? ws.activeFile
            : keys[0] || '';
        if (entry) {
          setEditorGroups(createInitialGroups([entry], entry).groups);
          setActiveGroupId('group-1');
        }
        const wsTitle = ws.name || ws.projectName;
        if (wsTitle) {
          const cleanName = sanitizeProjectName(wsTitle);
          setProjectName(cleanName);
          saveProjectName(cleanName);
        }
        if (ws.activeCloudProjectId) {
          setActiveCloudProjectId(ws.activeCloudProjectId);
        }
        try {
          localStorage.setItem(STORAGE_WS_UPDATED_AT, String(ws.updatedAtMs || Date.now()));
        } catch {}
        await saveWorkspaceFiles(ws.files);
        showNotice(
          locale === 'en'
            ? `Synced your latest workspace "${wsTitle || 'project'}" from your account`
            : `تمت مزامنة أحدث مشروع "${wsTitle || 'project'}" من حسابك`
        );
        return true;
      } catch {
        return false;
      }
    },
    [locale, showNotice]
  );

  // Initialize stable per-browser device identifier
  useEffect(() => {
    try {
      let id = localStorage.getItem(STORAGE_DEVICE_ID);
      if (!id) {
        id = `dev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(STORAGE_DEVICE_ID, id);
      }
      deviceIdRef.current = id;
    } catch {}
  }, []);

  // Load persisted workspace (IndexedDB -> legacy localStorage fallback) and preferences
  useEffect(() => {
    let active = true;
    (async () => {
      let localFilesSnapshot = DEFAULT_TPL.files;
      try {
        let loadedFiles = await loadWorkspaceFiles();
        if (!loadedFiles) {
          const legacyRaw = localStorage.getItem(STORAGE_FILES_LEGACY);
          if (legacyRaw) {
            loadedFiles = JSON.parse(legacyRaw);
            if (loadedFiles && Object.keys(loadedFiles).length > 0) {
              await saveWorkspaceFiles(loadedFiles);
              localStorage.removeItem(STORAGE_FILES_LEGACY);
            }
          }
        }

        const savedGroupsRaw = localStorage.getItem(STORAGE_GROUPS);
        const savedActiveGroup = localStorage.getItem(STORAGE_ACTIVE_GROUP);
        const savedSplitDir = localStorage.getItem(STORAGE_SPLIT_DIR);
        const savedTabs = localStorage.getItem(STORAGE_TABS);
        const savedActive = localStorage.getItem(STORAGE_ACTIVE);
        const savedPrefs = localStorage.getItem(STORAGE_PREFS);
        const savedProj = loadProjectName();
        const savedGitHubLink = loadGitHubLink();
        const savedVercelLink = loadVercelLink();
        const loadedSavedProjects = await listSavedProjects();

        if (!active) return;
        setProjectName(savedProj);
        setSavedProjects(Array.isArray(loadedSavedProjects) ? loadedSavedProjects : []);
        if (savedGitHubLink) {
          setGithubLink(savedGitHubLink);
        }
        if (savedVercelLink) {
          setVercelLink(savedVercelLink);
        }
        if (savedSplitDir === 'horizontal' || savedSplitDir === 'vertical') {
          setSplitDirection(savedSplitDir);
        }

        if (loadedFiles && typeof loadedFiles === 'object') {
          localFilesSnapshot = loadedFiles;
          setFiles(loadedFiles);
          const keys = Object.keys(loadedFiles);
          if (keys.length > 0) {
            let candidateGroups = null;
            if (savedGroupsRaw) {
              try {
                const parsed = JSON.parse(savedGroupsRaw);
                if (Array.isArray(parsed) && parsed.length > 0) candidateGroups = parsed;
              } catch {}
            }
            if (!candidateGroups) {
              let validTabs = [];
              if (savedTabs) {
                try {
                  const parsedTabs = JSON.parse(savedTabs);
                  if (Array.isArray(parsedTabs)) {
                    validTabs = parsedTabs.filter((t) => loadedFiles[t] !== undefined);
                  }
                } catch {}
              }
              const fallbackTabs = validTabs.length ? validTabs : [keys[0]];
              const fallbackActive = savedActive && loadedFiles[savedActive] !== undefined ? savedActive : fallbackTabs[0];
              candidateGroups = createInitialGroups(fallbackTabs, fallbackActive).groups;
            }
            const normalized = normalizeGroups(candidateGroups, loadedFiles, savedActiveGroup);
            setEditorGroups(normalized.groups);
            setActiveGroupId(normalized.activeGroupId);
          } else {
            const emptyState = normalizeGroups([], {}, 'group-1');
            setEditorGroups(emptyState.groups);
            setActiveGroupId(emptyState.activeGroupId);
          }
        }

        const narrow = typeof window !== 'undefined' && window.innerWidth < 768;
        const tablet = typeof window !== 'undefined' && window.innerWidth < 1024;
        let parsedPrefs = null;
        if (savedPrefs) {
          try {
            parsedPrefs = JSON.parse(savedPrefs);
          } catch {}
        }
        if (parsedPrefs && typeof parsedPrefs === 'object') {
          setPrefs((prev) => ({
            ...prev,
            ...parsedPrefs,
            locale: normalizeLocale(parsedPrefs.locale),
            ...(narrow
              ? { showPreview: false, showExplorer: false, showDock: false }
              : tablet && parsedPrefs.showPreview && parsedPrefs.showExplorer
                ? { showPreview: false }
                : {}),
          }));
        } else if (tablet) {
          setPrefs((prev) => ({
            ...prev,
            showPreview: false,
            showExplorer: !narrow,
            showDock: false,
            showMobileBar: narrow,
          }));
        }
      } catch {}

      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
      }
      if (active) {
        setEnabledPlugins(loadEnabledPlugins());
        setInstalledExtensions(loadInstalledExtensions());
        setEditorThemeId(loadActiveEditorTheme());
        setSavedFlashcards(loadSavedFlashcards());
        setCodingStats(loadTodayCodingStats());
        const restoredUser = loadStoredUserSession();
        if (restoredUser) {
          setCurrentUser(restoredUser);
        }
        setHydrated(true);

        // Handle shared project (?project=ID) or live collaboration (?collab=ID) URLs
        if (typeof window !== 'undefined') {
          const params = new URLSearchParams(window.location.search);
          const sharedProjId = params.get('project');
          const sharedCollabId = params.get('collab');

          if (sharedProjId) {
            try {
              const proj = await getCloudProjectById(sharedProjId);
              if (proj && active) {
                const isOwner = restoredUser && proj.ownerId === restoredUser.uid;
                const projTitle = proj.name || proj.projectName || 'my-codelab-project';
                const projEntry = proj.entryFile || proj.activeFile;
                if (proj.visibility === 'private' && !isOwner) {
                  setNotice(
                    locale === 'en'
                      ? 'This project is private to its owner.'
                      : 'هذا المشروع خاص بصاحبه ولا يمكن فتحه.'
                  );
                } else {
                  incrementCloudProjectViews(proj.id).catch(() => {});
                  if (proj.allowImport || isOwner) {
                    if (proj.files && typeof proj.files === 'object') {
                      setFiles(proj.files);
                      const keys = Object.keys(proj.files);
                      const firstKey =
                        projEntry && proj.files[projEntry] !== undefined ? projEntry : keys[0];
                      if (firstKey) {
                        setEditorGroups(createInitialGroups([firstKey], firstKey).groups);
                        setActiveGroupId('group-1');
                      }
                      const cleanName = sanitizeProjectName(projTitle);
                      setProjectName(cleanName);
                      saveProjectName(cleanName);
                      setActiveCloudProjectId(proj.id);
                    }
                  } else {
                    const entry =
                      projEntry && proj.files?.[projEntry] !== undefined
                        ? projEntry
                        : Object.keys(proj.files || {})[0] || 'index.html';
                    const doc = await compilePreviewDocAsync({
                      files: proj.files || {},
                      activeFile: entry,
                      injectBridge: true,
                      locale,
                      options: { route: '/' },
                    });
                    if (active) {
                      setPreviewPaneMode('live');
                      setPreviewExternalUrl('');
                      setPreviewDoc(doc);
                      setPreviewRev((n) => n + 1);
                      setPrefs((p) => ({ ...p, showPreview: true }));
                      setNotice(
                        locale === 'en'
                          ? `Previewing "${projTitle}" (Import requires owner approval).`
                          : `معاينة مشروع "${projTitle}" (الاستيراد يتطلب إذن صاحب المشروع).`
                      );
                    }
                  }
                }
              }
            } catch {}
          } else if (sharedCollabId) {
            if (restoredUser) {
              try {
                const session = await joinCollabSessionByIdOrCode(sharedCollabId, restoredUser);
                if (session && active) {
                  collabRevRef.current = Number(session.lastEditRev || 1);
                  lastSyncedCollabFilesRef.current = { ...(session.files || {}) };
                  dirtyCollabFilesRef.current.clear();
                  deletedCollabPathsRef.current.clear();
                  isRemoteCollabUpdateRef.current = true;
                  setActiveCollabSession(session);
                  if (session.files && Object.keys(session.files).length > 0) {
                    setFiles(session.files);
                    const keys = Object.keys(session.files);
                    const first =
                      session.activeFile && session.files[session.activeFile] !== undefined
                        ? session.activeFile
                        : keys[0];
                    if (first) {
                      setEditorGroups(createInitialGroups([first], first).groups);
                      setActiveGroupId('group-1');
                    }
                  }
                  if (session.projectName) setProjectName(session.projectName);
                }
              } catch {}
            } else {
              pendingCollabCodeRef.current = sharedCollabId;
              setAuthModalOpen(true);
            }
          } else if (restoredUser?.uid && active) {
            await restoreCloudWorkspaceForUser(restoredUser, { localFilesSnapshot });
          }
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Track responsive mobile viewport + virtual keyboard height (visualViewport) + offline/online status
  useEffect(() => {
    const syncViewport = () => {
      const w = window.innerWidth;
      const mobile = w < 768;
      const tablet = w < 1024;
      setIsMobile(mobile);
      if (window.visualViewport) {
        setViewportHeight(mobile ? Math.round(window.visualViewport.height) : null);
      } else {
        setViewportHeight(null);
      }
    };
    const syncOnline = () => setIsOnline(navigator.onLine);

    syncViewport();
    syncOnline();

    window.addEventListener('resize', syncViewport);
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    window.visualViewport?.addEventListener('resize', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
      window.visualViewport?.removeEventListener('resize', syncViewport);
    };
  }, []);

  // Close editor settings popover on outside click or Escape
  useEffect(() => {
    if (!settingsOpen) return;
    const handleOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [settingsOpen]);

  // Listen for GitHub OAuth popup callback messages
  useEffect(() => {
    const handleOAuthMessage = (event) => {
      if (!event?.data || typeof event.data !== 'object') return;
      const origin = event.origin || '';
      const isTrustedOrigin =
        origin === window.location.origin ||
        /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.run\.app$/i.test(origin) ||
        /^http:\/\/localhost(:\d+)?$/i.test(origin);
      if (!isTrustedOrigin) return;

      if (event.data.type === 'GITHUB_OAUTH_SUCCESS' && event.data.sessionToken) {
        setGithubSessionToken(event.data.sessionToken);
        setGithubUser(event.data.user || null);
        showNotice(t('githubConnectedNotice', event.data.user?.login || 'user'));
      } else if (event.data.type === 'GITHUB_OAUTH_ERROR') {
        showNotice(event.data.error || t('githubOAuthFailed'));
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [showNotice, t]);

  // Subscribe to signed-in user's cloud projects so all worked-on projects appear across devices
  useEffect(() => {
    if (!currentUser?.uid) {
      setCloudMyProjects([]);
      return;
    }
    const unsub = subscribeMyProjects(currentUser.uid, (list) => {
      setCloudMyProjects(Array.isArray(list) ? list : []);
    });
    return () => unsub?.();
  }, [currentUser?.uid]);

  const mergedSavedProjects = useMemo(() => {
    const byId = new Map();
    for (const p of savedProjects || []) {
      if (p?.id) byId.set(p.id, { ...p, isUserProject: true });
    }
    for (const cp of cloudMyProjects || []) {
      if (!cp?.id) continue;
      const prev = byId.get(cp.id);
      byId.set(cp.id, {
        ...(prev || {}),
        ...cp,
        name: cp.name || cp.projectName || prev?.name || 'my-codelab-project',
        entryFile: cp.entryFile || cp.activeFile || prev?.entryFile || '',
        isUserProject: true,
        isCloudProject: true,
      });
    }
    return Array.from(byId.values()).sort((a, b) =>
      String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
    );
  }, [savedProjects, cloudMyProjects]);

  // Persist workspace locally in IndexedDB (debounced for large files) + lightweight metadata in localStorage
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      saveWorkspaceFiles(files);
    }, 450);
    return () => clearTimeout(timer);
  }, [files, hydrated]);

  // Auto-sync active workspace & current project to user's Firestore account for cross-device continuity
  useEffect(() => {
    if (!hydrated || !currentUser?.uid) return;
    if (suppressNextCloudPushRef.current) {
      suppressNextCloudPushRef.current = false;
      return;
    }
    const editedAtMs = Date.now();
    try {
      localStorage.setItem(STORAGE_WS_UPDATED_AT, String(editedAtMs));
    } catch {}

    const timer = setTimeout(async () => {
      const userSnap = currentUserRef.current;
      if (!userSnap?.uid) return;
      const currentProjName = projectNameRef.current || 'my-codelab-project';
      const currentEntry = activeFileRef.current || '';
      const nowMs = Date.now();
      try {
        localStorage.setItem(STORAGE_WS_UPDATED_AT, String(nowMs));
        await saveUserCloudWorkspace({
          user: userSnap,
          projectName: currentProjName,
          activeFile: currentEntry,
          activeCloudProjectId: activeCloudProjectIdRef.current || '',
          files,
          deviceId: deviceIdRef.current,
          updatedAtMs: nowMs,
        });

        if (!isDefaultStarterWorkspace(files) || activeCloudProjectIdRef.current) {
          const targetId =
            activeCloudProjectIdRef.current ||
            sanitizeDocId(`proj_${userSnap.uid}_${sanitizeProjectName(currentProjName)}`);
          const existingCloud = cloudMyProjectsRef.current.find((p) => p.id === targetId);
          const savedCloud = await saveCloudProject({
            id: targetId,
            owner: userSnap,
            name: currentProjName,
            description: existingCloud?.description || '',
            entryFile: currentEntry,
            files,
            visibility: existingCloud?.visibility || 'private',
            allowImport: Boolean(existingCloud?.allowImport),
          });
          if (savedCloud?.id && !activeCloudProjectIdRef.current) {
            setActiveCloudProjectId(savedCloud.id);
          }
        }
      } catch {}
    }, 1800);
    return () => clearTimeout(timer);
  }, [files, projectName, activeFile, currentUser?.uid, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_GROUPS, JSON.stringify(editorGroups));
      localStorage.setItem(STORAGE_ACTIVE_GROUP, activeGroupId);
      localStorage.setItem(STORAGE_SPLIT_DIR, splitDirection);
      localStorage.setItem(STORAGE_TABS, JSON.stringify(activeGroup.tabs));
      localStorage.setItem(STORAGE_ACTIVE, activeFile);
      localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
      saveProjectName(projectName);
    } catch {}
  }, [editorGroups, activeGroupId, splitDirection, activeGroup.tabs, activeFile, prefs, projectName, hydrated]);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [prefs.theme]);

  // Subscribe to earned certificates for the signed-in user
  useEffect(() => {
    if (!currentUser?.uid) {
      setUserCertificates([]);
      return;
    }
    const unsub = subscribeUserCertificates(currentUser.uid, (list) => {
      setUserCertificates(list);
    });
    return () => unsub?.();
  }, [currentUser?.uid]);

  // Live sync current user document (verification badge, custom permissions, warnings, ban, deletion)
  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsub = subscribeCurrentUserDoc(currentUser.uid, ({ deleted, user }) => {
      if (deleted || user?.isBanned) {
        logoutUserAccount();
        setCurrentUser(null);
        setActiveCollabSession(null);
        setAdminModalOpen(false);
        showNotice(
          deleted
            ? locale === 'en'
              ? 'This account was removed by an administrator.'
              : 'تم حذف هذا الحساب من قِبل الإدارة.'
            : locale === 'en'
              ? 'This account has been suspended by an administrator.'
              : 'تم إيقاف هذا الحساب من قِبل الإدارة.'
        );
        return;
      }
      if (user) {
        setCurrentUser(user);
        saveStoredUserSession(user);
      }
    });
    return () => unsub?.();
  }, [currentUser?.uid, locale, showNotice]);

  const otherCollabParticipants = useMemo(() => {
    if (!activeCollabSession?.participants) return [];
    const now = Date.now();
    return Object.values(activeCollabSession.participants)
      .filter((p) => p && p.uid && p.uid !== currentUser?.uid && isParticipantActive(p, now, 180000))
      .map((p) => ({
        ...p,
        color: p.color || getCollaboratorColor(p.uid),
      }));
  }, [activeCollabSession?.participants, currentUser?.uid]);

  const handleJumpToCollaborator = useCallback(
    (participant) => {
      if (!participant) return;
      const targetFile = participant.activeFile;
      if (targetFile && localFilesRef.current[targetFile] !== undefined) {
        setEditorGroups((prev) => openFileInGroup(prev, activeGroupIdRef.current, targetFile));
      }
      const targetLine = Math.max(1, Number(participant.cursor?.line || 1));
      setTimeout(() => {
        editorApiRef.current?.jumpToLine?.(targetLine);
      }, 75);
    },
    []
  );

  const handleToggleFollowCollaborator = useCallback((uid) => {
    setCollabFollowUid((prev) => (prev === uid ? '' : uid));
  }, []);

  const flushCollabChanges = useCallback(async () => {
    const sessionId = activeCollabSession?.id;
    const uid = currentUser?.uid;
    if (!sessionId || !uid) return;
    if (collabSyncInFlightRef.current) {
      collabNeedsFlushRef.current = true;
      return;
    }

    const dirtyPaths = Array.from(dirtyCollabFilesRef.current);
    const deletedPaths = Array.from(deletedCollabPathsRef.current);
    if (dirtyPaths.length === 0 && deletedPaths.length === 0) return;

    collabSyncInFlightRef.current = true;
    const sentSnapshot = {};
    const baseSnapshot = {};
    for (const p of dirtyPaths) {
      if (localFilesRef.current[p] !== undefined) {
        sentSnapshot[p] = localFilesRef.current[p];
        baseSnapshot[p] = lastSyncedCollabFilesRef.current[p];
      }
    }

    try {
      const res = await syncCollabFileTransaction(sessionId, {
        baseFiles: baseSnapshot,
        dirtyFiles: sentSnapshot,
        deletedPaths,
        activeFile: activeFileRef.current,
        editorUid: uid,
        editorName: currentUser?.displayName || 'Developer',
      });

      if (res && res.files) {
        if (res.rev) collabRevRef.current = Math.max(collabRevRef.current, Number(res.rev));
        lastSyncedCollabFilesRef.current = { ...res.files };

        // Clear dirty flag only if local content hasn't moved past what we just committed
        for (const [p, sentVal] of Object.entries(sentSnapshot)) {
          if (localFilesRef.current[p] === sentVal) {
            dirtyCollabFilesRef.current.delete(p);
          }
        }
        for (const dp of deletedPaths) {
          if (localFilesRef.current[dp] === undefined) {
            deletedCollabPathsRef.current.delete(dp);
          }
        }

        // If 3-way merge incorporated concurrent remote edits, update local buffer seamlessly
        if (res.mergedFromConflict) {
          let updatedAny = false;
          const nextLocal = { ...localFilesRef.current };
          for (const [p, mergedVal] of Object.entries(res.files)) {
            if (!dirtyCollabFilesRef.current.has(p) && nextLocal[p] !== mergedVal) {
              nextLocal[p] = mergedVal;
              updatedAny = true;
            }
          }
          if (updatedAny) {
            isRemoteCollabUpdateRef.current = true;
            setFiles(nextLocal);
          }
        }
      }
    } finally {
      collabSyncInFlightRef.current = false;
      if (collabNeedsFlushRef.current || dirtyCollabFilesRef.current.size > 0 || deletedCollabPathsRef.current.size > 0) {
        collabNeedsFlushRef.current = false;
        setTimeout(() => {
          flushCollabChanges();
        }, 60);
      }
    }
  }, [activeCollabSession?.id, currentUser?.uid, currentUser?.displayName]);

  // Subscribe to real-time collaborative coding session updates with per-file 3-way merge
  useEffect(() => {
    if (!activeCollabSession?.id) return;
    const unsub = subscribeCollabSession(activeCollabSession.id, (remote) => {
      if (!remote) return;
      setActiveCollabSession(remote);

      const remoteFiles = remote.files && typeof remote.files === 'object' ? remote.files : null;
      if (remoteFiles) {
        const prevBaseline = lastSyncedCollabFilesRef.current || {};
        const currLocal = localFilesRef.current || {};
        const nextFiles = { ...currLocal };
        let changed = false;
        const removedPaths = [];

        // Apply remote additions and updates (3-way merging any file currently being edited locally)
        for (const [path, remoteVal] of Object.entries(remoteFiles)) {
          const baseVal = prevBaseline[path];
          const localVal = currLocal[path];

          if (remoteVal !== baseVal) {
            if (!dirtyCollabFilesRef.current.has(path) || localVal === undefined) {
              if (localVal !== remoteVal) {
                nextFiles[path] = remoteVal;
                changed = true;
              }
            } else if (typeof remoteVal === 'string' && typeof localVal === 'string') {
              const baseStr = typeof baseVal === 'string' ? baseVal : '';
              const merged = mergeThreeWay(baseStr, remoteVal, localVal);
              if (merged !== localVal) {
                nextFiles[path] = merged;
                changed = true;
              }
            }
          }
        }

        // Handle files deleted remotely (that weren't recreated locally)
        for (const oldPath of Object.keys(prevBaseline)) {
          if (remoteFiles[oldPath] === undefined && !dirtyCollabFilesRef.current.has(oldPath)) {
            if (nextFiles[oldPath] !== undefined) {
              delete nextFiles[oldPath];
              removedPaths.push(oldPath);
              changed = true;
            }
          }
        }

        lastSyncedCollabFilesRef.current = { ...remoteFiles };

        if (changed) {
          isRemoteCollabUpdateRef.current = true;
          setFiles(nextFiles);
          if (removedPaths.length > 0) {
            setEditorGroups((prev) => {
              let g = prev;
              let ag = activeGroupIdRef.current;
              for (const rp of removedPaths) {
                const res = removeFileFromGroups(g, rp, nextFiles, ag);
                g = res.groups;
                ag = res.activeGroupId;
              }
              return g;
            });
          }
        }
      }

      const remoteRev = Number(remote.lastEditRev || 0);
      if (remoteRev > collabRevRef.current) {
        collabRevRef.current = remoteRev;
      }

      // Only follow another user's open file automatically when Follow mode is explicitly enabled
      if (collabFollowUid && remote.participants) {
        const followed = Object.values(remote.participants).find((p) => p?.uid === collabFollowUid);
        if (followed?.activeFile && remoteFiles?.[followed.activeFile] !== undefined) {
          setEditorGroups((prev) => openFileInGroup(prev, activeGroupIdRef.current, followed.activeFile));
        }
      }
    });
    return () => unsub?.();
  }, [activeCollabSession?.id, collabFollowUid]);

  // Detect local file edits/creations/deletions and push atomically via 3-way Firestore transaction
  useEffect(() => {
    if (!activeCollabSession?.id || !currentUser?.uid) return;
    if (isRemoteCollabUpdateRef.current) {
      isRemoteCollabUpdateRef.current = false;
      return;
    }

    const baseline = lastSyncedCollabFilesRef.current || {};
    let hasChanges = false;
    for (const [path, val] of Object.entries(files || {})) {
      if (val !== baseline[path]) {
        dirtyCollabFilesRef.current.add(path);
        deletedCollabPathsRef.current.delete(path);
        hasChanges = true;
      }
    }
    for (const oldPath of Object.keys(baseline)) {
      if (files?.[oldPath] === undefined) {
        deletedCollabPathsRef.current.add(oldPath);
        dirtyCollabFilesRef.current.delete(oldPath);
        hasChanges = true;
      }
    }

    if (!hasChanges) return;
    const timer = setTimeout(() => {
      flushCollabChanges();
    }, 150);
    return () => clearTimeout(timer);
  }, [files, activeCollabSession?.id, currentUser?.uid, flushCollabChanges]);

  // Broadcast active file switch & 20s presence heartbeat + tab-close leave cleanup
  useEffect(() => {
    const sessionId = activeCollabSession?.id;
    if (!sessionId || !currentUser?.uid) return;

    updateCollabPresence(sessionId, currentUser, {
      activeFile: activeFile || '',
      cursor: collabCursorRef.current,
      isTyping: false,
    });

    const heartbeat = setInterval(() => {
      updateCollabPresence(sessionId, currentUser, {
        activeFile: activeFileRef.current || '',
        cursor: collabCursorRef.current,
        isTyping: false,
      });
    }, 20000);

    const onUnload = () => {
      leaveCollabSession(sessionId, currentUser.uid);
    };
    window.addEventListener('pagehide', onUnload);

    return () => {
      clearInterval(heartbeat);
      window.removeEventListener('pagehide', onUnload);
    };
  }, [activeCollabSession?.id, activeFile, currentUser]);

  const handleLoadCloudProjectIntoEditor = useCallback(
    async (proj) => {
      if (!proj) return;
      let resolvedFiles = proj.files;
      if (proj.hasChunks && (!resolvedFiles || Object.keys(resolvedFiles).length === 0)) {
        resolvedFiles = await resolveCloudProjectFiles(proj);
      }
      if (!resolvedFiles || typeof resolvedFiles !== 'object') return;
      setFiles(resolvedFiles);
      const keys = Object.keys(resolvedFiles);
      const projEntry = proj.entryFile || proj.activeFile;
      const firstKey =
        projEntry && resolvedFiles[projEntry] !== undefined ? projEntry : keys[0];
      if (firstKey) {
        setEditorGroups(createInitialGroups([firstKey], firstKey).groups);
        setActiveGroupId('group-1');
      }
      const projTitle = proj.name || proj.projectName;
      if (projTitle) {
        const cleanName = sanitizeProjectName(projTitle);
        setProjectName(cleanName);
        saveProjectName(cleanName);
      }
      setActiveCloudProjectId(proj.id || '');
      setCloudProjectsOpen(false);
      showNotice(
        locale === 'en'
          ? `Loaded project "${projTitle || 'project'}" into editor`
          : `تم فتح مشروع "${projTitle || 'project'}" داخل المحرر`
      );
    },
    [locale, showNotice]
  );

  const handlePreviewCloudProject = useCallback(
    async (proj) => {
      if (!proj) return;
      let resolvedFiles = proj.files;
      if (proj.hasChunks && (!resolvedFiles || Object.keys(resolvedFiles).length === 0)) {
        resolvedFiles = await resolveCloudProjectFiles(proj);
      }
      if (!resolvedFiles || typeof resolvedFiles !== 'object') return;
      const projEntry = proj.entryFile || proj.activeFile;
      const projTitle = proj.name || proj.projectName || 'project';
      const entry =
        projEntry && resolvedFiles[projEntry] !== undefined
          ? projEntry
          : Object.keys(resolvedFiles)[0] || 'index.html';
      const doc = await compilePreviewDocAsync({
        files: resolvedFiles,
        activeFile: entry,
        injectBridge: true,
        locale,
        options: { route: '/' },
      });
      setPreviewPaneMode('live');
      setPreviewExternalUrl('');
      setEmbedError('');
      setPreviewDoc(doc);
      setPreviewRev((n) => n + 1);
      setPrefs((p) => ({ ...p, showPreview: true }));
      setCloudProjectsOpen(false);
      showNotice(
        locale === 'en'
          ? `Previewing "${projTitle}"`
          : `معاينة حية لمشروع "${projTitle}"`
      );
    },
    [locale, showNotice]
  );

  const handleJoinedCollabSession = useCallback(
    (session) => {
      if (!session) return;
      collabRevRef.current = Number(session.lastEditRev || 1);
      lastSyncedCollabFilesRef.current = { ...(session.files || {}) };
      dirtyCollabFilesRef.current.clear();
      deletedCollabPathsRef.current.clear();
      isRemoteCollabUpdateRef.current = true;
      setCollabFollowUid('');
      setActiveCollabSession(session);
      if (session.files && Object.keys(session.files).length > 0) {
        setFiles(session.files);
        const keys = Object.keys(session.files);
        const firstKey =
          session.activeFile && session.files[session.activeFile] !== undefined
            ? session.activeFile
            : keys[0];
        if (firstKey) {
          setEditorGroups(createInitialGroups([firstKey], firstKey).groups);
          setActiveGroupId('group-1');
        }
      }
      if (session.projectName) setProjectName(session.projectName);
      showNotice(
        locale === 'en'
          ? `Joined live collab room ${session.inviteCode}`
          : `تم الانضمام لجلسة العمل الجماعي (${session.inviteCode})`
      );
    },
    [locale, showNotice]
  );

  const handleLeaveCollabSession = useCallback(async () => {
    if (activeCollabSession?.id && currentUser?.uid) {
      await leaveCollabSession(activeCollabSession.id, currentUser.uid);
    }
    setActiveCollabSession(null);
    setCollabFollowUid('');
    lastSyncedCollabFilesRef.current = {};
    dirtyCollabFilesRef.current.clear();
    deletedCollabPathsRef.current.clear();
    collabRevRef.current = 0;
    showNotice(locale === 'en' ? 'Left collaboration session' : 'تمت مغادرة جلسة العمل الجماعي');
  }, [activeCollabSession?.id, currentUser?.uid, locale, showNotice]);

  const handleAuthSuccess = useCallback(
    async (user) => {
      setCurrentUser(user);
      setAuthModalOpen(false);
      showNotice(
        locale === 'en'
          ? `Welcome, ${user.displayName}!`
          : `مرحباً بك يا ${user.displayName}`
      );
      pushAppNotification({
        title: locale === 'en' ? `Signed in as ${user.displayName}` : `تم تسجيل الدخول: ${user.displayName}`,
        message: locale === 'en'
          ? 'Your cloud projects, certificates, and chat sync are now active.'
          : 'مشاريعك السحابية وشهاداتك ومزامنة الشات نشطة الآن.',
        category: 'system',
      });
      if (pendingCollabCodeRef.current) {
        const pendingCode = pendingCollabCodeRef.current;
        pendingCollabCodeRef.current = '';
        try {
          const session = await joinCollabSessionByIdOrCode(pendingCode, user);
          handleJoinedCollabSession(session);
        } catch {}
      } else {
        await restoreCloudWorkspaceForUser(user);
      }
    },
    [handleJoinedCollabSession, locale, pushAppNotification, restoreCloudWorkspaceForUser, showNotice]
  );

  // Pomodoro Timer Countdown Effect
  useEffect(() => {
    if (!pomodoroState.running) return;
    const timer = setInterval(() => {
      setPomodoroState((prev) => {
        if (!prev.running) return prev;
        if (prev.secondsLeft <= 1) {
          const isFocus = prev.mode === 'focus';
          if (isFocus) {
            setCodingStats((st) => {
              const nextSt = { ...st, pomodorosCompleted: (st.pomodorosCompleted || 0) + 1 };
              saveTodayCodingStats(nextSt);
              return nextSt;
            });
          }
          const pomoMsg = locale === 'en'
            ? isFocus
              ? 'Pomodoro focus session completed! Take a quick break.'
              : 'Break finished! Ready for your next focus session.'
            : isFocus
              ? 'أحسنت! انتهت جلسة التركيز — خذ استراحة قصيرة الآن.'
              : 'انتهت الاستراحة — مستعد لجلسة برمجة جديدة!';
          showNotice(pomoMsg);
          pushAppNotification({
            title: isFocus ? (locale === 'en' ? 'Focus Session Complete' : 'انتهت جلسة التركيز 🍅') : (locale === 'en' ? 'Break Complete' : 'انتهت الاستراحة'),
            message: pomoMsg,
            category: 'achievement',
          });
          const nextMode = isFocus ? 'short' : 'focus';
          const nextSecs = nextMode === 'short' ? 5 * 60 : 25 * 60;
          return { mode: nextMode, secondsLeft: nextSecs, running: false };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomodoroState.running, locale, pushAppNotification, showNotice]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    document.title = dict.docTitle;
  }, [locale, dir, dict.docTitle]);

  const activeEntry = files[activeFile];
  const activeIsMedia = isMediaEntry(activeEntry);
  const activeCode = typeof activeEntry === 'string' ? activeEntry : '';
  const activeLang = detectLang(activeFile);
  const activeMeta = getLangMeta(activeLang);

  useEffect(() => {
    if (activeLang === 'css' || activeLang === 'scss') setWebCodeLangTab('css');
    else if (['html', 'markdown', 'svg', 'xml', 'latex', 'yaml', 'toml', 'sql'].includes(activeLang)) setWebCodeLangTab('html');
    else setWebCodeLangTab('js');
  }, [activeLang]);

  const showCodingBar = !activeIsMedia && (isMobile || prefs.showMobileBar);

  // Check if current workspace has web/previewable files (including JS/TS/JSX/TSX/CSS/JSON without HTML)
  const hasWebFiles = useMemo(
    () =>
      Object.keys(files).some((p) => /\.(html|htm|css|scss|sass|less|js|mjs|cjs|jsx|ts|tsx|svg|md|markdown|json)$/i.test(p)) ||
      activeIsMedia,
    [files, activeIsMedia]
  );

  const previewTarget = useMemo(
    () => resolvePreviewTarget(files, activeFile, previewRoute),
    [files, activeFile, previewRoute]
  );

  const previewId = useMemo(
    () =>
      `${sanitizeProjectName(projectName)}-${previewToken}`
        .replace(/[^a-zA-Z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 72) || 'codelab-live',
    [projectName, previewToken]
  );

  const [previewOrigin, setPreviewOrigin] = useState('');

  const localPreviewUrl = useMemo(() => {
    const suffix = previewRoute && previewRoute !== '/' ? `?route=${encodeURIComponent(previewRoute)}` : '';
    const path = `/preview/${previewId}${suffix}`;
    return previewOrigin ? `${previewOrigin}${path}` : path;
  }, [previewId, previewOrigin, previewRoute]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      setPreviewOrigin(window.location.origin);
    }
    try {
      let tok = localStorage.getItem('codelab_preview_token_v1');
      if (!tok || !/^[a-z0-9]{4,12}$/i.test(tok)) {
        tok = Math.random().toString(36).slice(2, 6);
        localStorage.setItem('codelab_preview_token_v1', tok);
      }
      setPreviewToken(tok);
    } catch {}
  }, []);

  const syncPreviewSnapshot = useCallback(
    async (overrideFiles, overrideActiveFile, overrideExecResult, overrideRoute, overrideHtml) => {
      try {
        const targetFiles = overrideFiles || files;
        const targetActive = overrideActiveFile !== undefined ? overrideActiveFile : activeFile;
        const targetExec = overrideExecResult !== undefined ? overrideExecResult : lastExecResult;
        const targetRoute = overrideRoute !== undefined ? overrideRoute : previewRoute;
        const html =
          typeof overrideHtml === 'string' && overrideHtml.trim()
            ? overrideHtml
            : await compilePreviewDocAsync({
                files: targetFiles,
                activeFile: targetActive,
                injectBridge: false,
                locale,
                options: {
                  baseHref: `/preview/${previewId}/`,
                  execResult: targetExec,
                  route: targetRoute,
                },
              });
        const syncSig = `${previewId}\0${targetActive}\0${targetRoute}\0${html.length}\0${html.slice(0, 128)}\0${html.slice(-128)}`;
        if (lastSyncedKeyRef.current === syncSig) return;
        lastSyncedKeyRef.current = syncSig;

        if (syncAbortRef.current) {
          syncAbortRef.current.abort();
        }
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        syncAbortRef.current = controller;

        await fetch('/api/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller?.signal,
          body: JSON.stringify({
            id: previewId,
            html,
            files: targetFiles,
            activeFile: targetActive,
            projectName,
            locale,
          }),
        });
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('codelab-preview-sync');
          ch.postMessage({ type: 'synced', id: previewId });
          ch.close();
        }
      } catch {}
    },
    [files, activeFile, lastExecResult, locale, previewId, projectName, previewRoute]
  );

  const embedUrlInPreview = useCallback(
    (rawUrl) => {
      const safeUrl = sanitizeEmbedUrl(rawUrl);
      if (!safeUrl) {
        setEmbedError(t('embedInvalidUrl'));
        return false;
      }
      setEmbedError('');
      setPreviewExternalUrl(safeUrl);
      setEmbedUrlInput(safeUrl);
      setPreviewAddressInput(safeUrl);
      setPreviewPaneMode('embed');
      setPreviewNav((prev) => {
        const head = prev.entries.slice(0, prev.idx + 1);
        if (head[head.length - 1] === safeUrl) return prev;
        const entries = [...head, safeUrl];
        return { entries, idx: entries.length - 1 };
      });
      setPreviewRev((n) => n + 1);
      setPrefs((p) => (p.showPreview ? p : { ...p, showPreview: true }));
      showNotice(t('embedUrlActivatedNotice', safeUrl));
      return true;
    },
    [t, showNotice]
  );

  const navigatePreviewRoute = useCallback(
    async (rawInput, { pushHistory = true } = {}) => {
      const parsed = parseSimpleBrowserInput(rawInput, { previewId, previewOrigin });
      if (parsed.kind === 'external') {
        setEmbedError('');
        setPreviewExternalUrl(parsed.url);
        setEmbedUrlInput(parsed.url);
        setPreviewAddressInput(parsed.url);
        setPreviewPaneMode('embed');
        if (pushHistory) {
          setPreviewNav((prev) => {
            const head = prev.entries.slice(0, prev.idx + 1);
            if (head[head.length - 1] === parsed.url) return prev;
            const entries = [...head, parsed.url];
            return { entries, idx: entries.length - 1 };
          });
        }
        setPreviewRev((n) => n + 1);
        return;
      }

      const nextRoute = parsed.route || '/';
      setEmbedError('');
      setPreviewExternalUrl('');
      if (previewPaneMode === 'embed') {
        setPreviewPaneMode('live');
      }
      setPreviewRoute(nextRoute);
      setPreviewAddressInput(nextRoute);
      if (pushHistory) {
        setPreviewNav((prev) => {
          const head = prev.entries.slice(0, prev.idx + 1);
          if (head[head.length - 1] === nextRoute) return prev;
          const entries = [...head, nextRoute];
          return { entries, idx: entries.length - 1 };
        });
      }

      const doc = await compilePreviewDocAsync({
        files,
        activeFile,
        injectBridge: true,
        locale,
        options: {
          baseHref: `/preview/${previewId}/`,
          route: nextRoute,
        },
      });
      prevPreviewFilesRef.current = files;
      prevPreviewActiveRef.current = activeFile;
      prevPreviewTargetRef.current = resolvePreviewTarget(files, activeFile, nextRoute);
      setPreviewDoc(doc);
      setPreviewRev((n) => n + 1);
      syncPreviewSnapshot(files, activeFile, null, nextRoute, doc);
    },
    [files, activeFile, locale, previewId, previewOrigin, previewPaneMode, syncPreviewSnapshot]
  );

  const handlePreviewBack = useCallback(() => {
    if (previewNav.idx <= 0) return;
    const nextIdx = previewNav.idx - 1;
    const target = previewNav.entries[nextIdx] || '/';
    setPreviewNav((prev) => ({ ...prev, idx: nextIdx }));
    navigatePreviewRoute(target, { pushHistory: false });
  }, [previewNav, navigatePreviewRoute]);

  const handlePreviewForward = useCallback(() => {
    if (previewNav.idx >= previewNav.entries.length - 1) return;
    const nextIdx = previewNav.idx + 1;
    const target = previewNav.entries[nextIdx] || '/';
    setPreviewNav((prev) => ({ ...prev, idx: nextIdx }));
    navigatePreviewRoute(target, { pushHistory: false });
  }, [previewNav, navigatePreviewRoute]);

  // Diagnostics across code files
  const problems = useMemo(() => {
    const list = [];
    for (const [path, content] of Object.entries(files)) {
      if (typeof content !== 'string') continue;
      const l = detectLang(path);
      const diags = diagnose(content, l, locale);
      for (const d of diags) {
        list.push({ ...d, file: path });
      }
    }
    return list;
  }, [files, locale]);

  const appendLog = useCallback((level, text) => {
    const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setConsoleLogs((prev) => [...prev.slice(-199), { id: `${Date.now()}-${Math.random()}`, level, text, time }]);
  }, []);

  const appendTerminalLines = useCallback((lines = []) => {
    if (!lines.length) return;
    const stamp = Date.now();
    setTerminalEntries((prev) => [
      ...prev.slice(-299),
      ...lines.map((l, idx) => ({
        id: `exec-${stamp}-${idx}-${Math.random()}`,
        level: l.level || 'stdout',
        text: String(l.text ?? ''),
      })),
    ]);
  }, []);

  // Listen to sandboxed iframe console, error, HMR ack, and Simple Browser navigation messages
  useEffect(() => {
    const onMsg = (e) => {
      if (!e.data?.cl) return;
      if (e.data.cl === 'clear') {
        setConsoleLogs([]);
      } else if (e.data.cl === 'log') {
        const msgText = String(e.data.m);
        const lvl = e.data.level || 'log';
        appendLog(lvl, msgText);
        appendTerminalLines([
          {
            level: lvl === 'error' ? 'error' : lvl === 'warn' ? 'warn' : 'stdout',
            text: msgText,
          },
        ]);
      } else if (e.data.cl === 'err') {
        const lineStr = e.data.l ? t('lineSuffix', e.data.l) : '';
        const errText = `${explainRuntimeError(e.data.m, locale)}${lineStr}`;
        appendLog('error', errText);
        appendTerminalLines([{ level: 'error', text: errText }]);
      } else if (e.data.cl === 'hmr-ack') {
        setHmrActive(true);
        if (hmrTimerRef.current) clearTimeout(hmrTimerRef.current);
        hmrTimerRef.current = setTimeout(() => setHmrActive(false), 1800);
      } else if (e.data.cl === 'hmr-reload' && typeof e.data.html === 'string') {
        setPreviewDoc(e.data.html);
        setPreviewRev((n) => n + 1);
      } else if (e.data.cl === 'navigate' && typeof e.data.route === 'string') {
        navigatePreviewRoute(e.data.route);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [appendLog, appendTerminalLines, locale, t, navigatePreviewRoute]);

  const doRun = useCallback(
    async (silent = false) => {
      if (!activeFile) return;
      const fileKeys = Object.keys(files);
      const hasHtmlWorkspace = fileKeys.some((p) => /\.(html|htm)$/i.test(p));
      const hasMultiFileWeb =
        fileKeys.some((p) => /\.(css|scss|sass|less|vue|svelte)$/i.test(p)) ||
        fileKeys.filter((p) => /\.(js|mjs|cjs|jsx|ts|tsx)$/i.test(p)).length > 1;
      const usesDomOrUi =
        activeLang === 'jsx' ||
        activeLang === 'tsx' ||
        activeLang === 'vue' ||
        activeLang === 'svelte' ||
        /document\.|window\.|export\s+default\s+|React|createRoot|@Component\s*\(/.test(activeCode || '');
      const isWebEntry =
        activeIsMedia ||
        activeLang === 'html' ||
        activeLang === 'css' ||
        activeLang === 'scss' ||
        activeLang === 'less' ||
        activeLang === 'stylus' ||
        activeLang === 'astro' ||
        activeLang === 'pug' ||
        activeLang === 'handlebars' ||
        activeLang === 'ejs' ||
        activeLang === 'jinja' ||
        activeLang === 'twig' ||
        activeLang === 'mdx' ||
        activeLang === 'svg' ||
        activeLang === 'markdown' ||
        activeLang === 'jsx' ||
        activeLang === 'tsx' ||
        activeLang === 'vue' ||
        activeLang === 'svelte' ||
        ((activeLang === 'js' || activeLang === 'ts') &&
          (hasHtmlWorkspace || hasMultiFileWeb || usesDomOrUi || prefs.showPreview));

      if (isWebEntry) {
        if (!silent) {
          setConsoleLogs([]);
          setPreviewExternalUrl('');
          if (previewPaneMode === 'embed') setPreviewPaneMode('live');
        }
        setLastExecResult(null);
        if (!silent) {
          setFocusMode(false);
          editorApiRef.current?.blur();
        }
        if (!silent && !prefs.showPreview) {
          const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
          setPrefs((p) => ({
            ...p,
            showPreview: true,
            ...(isPhone ? { showExplorer: false } : {}),
          }));
        }
        const doc = await compilePreviewDocAsync({
          files,
          activeFile,
          injectBridge: true,
          locale,
          options: {
            baseHref: `/preview/${previewId}/`,
            route: previewRoute,
          },
        });
        prevPreviewFilesRef.current = files;
        prevPreviewActiveRef.current = activeFile;
        prevPreviewTargetRef.current = resolvePreviewTarget(files, activeFile, previewRoute);
        setPreviewDoc(doc);
        setPreviewRev((n) => n + 1);
        syncPreviewSnapshot(files, activeFile, null, previewRoute, doc);
        return;
      }

      if (!activeMeta.runnable) {
        if (!silent) showNotice(t('notRunnableNotice', activeFile, activeMeta.label));
        return;
      }

      if (!silent) {
        setFocusMode(false);
        editorApiRef.current?.blur();
      }

      const localDiags = diagnose(activeCode, activeLang, locale);
      if (localDiags.length) {
        setDockTab('problems');
        setPrefs((p) => ({ ...p, showDock: true }));
        const diagErr = t('fileErrorsCheckProblems', localDiags.length, activeFile);
        appendLog('error', diagErr);
        appendTerminalLines([
          { level: 'info', text: `$ run ${activeFile}` },
          { level: 'error', text: diagErr },
        ]);
        return;
      }

      setRunning(true);
      if (dockTab === 'problems') setDockTab('terminal');
      const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
      setPrefs((p) => ({
        ...p,
        showDock: true,
        ...(isPhone ? { showPreview: false, showExplorer: false } : {}),
      }));

      if (activeLang === 'python' && !isPyodideReady()) {
        appendLog('info', t('pyodideLoading'));
        appendTerminalLines([{ level: 'info', text: t('pyodideLoading') }]);
      }

      const res = await runCode(activeLang, activeCode, files, locale);
      setRunning(false);
      setLastExecResult(res);

      // Sync live execution output (including PHP/Python HTML responses) to Preview pane and local preview server
      setPreviewExternalUrl('');
      setPreviewRoute('/');
      setPreviewAddressInput('/');
      if (activeCapstone) {
        setPreviewPaneMode('live');
        setCapstonePreviewMode('mine');
      }
      const execDoc =
        activeCapstone && res?.noRun
          ? await buildCapstoneUserPreviewHtml(activeCapstone, files, locale)
          : await compilePreviewDocAsync({
              files,
              activeFile,
              injectBridge: true,
              locale,
              options: {
                baseHref: `/preview/${previewId}/`,
                execResult: res,
              },
            });
      prevPreviewFilesRef.current = files;
      prevPreviewActiveRef.current = activeFile;
      prevPreviewTargetRef.current = resolvePreviewTarget(files, activeFile, '/');
      setPreviewDoc(execDoc);
      setPreviewRev((n) => n + 1);
      syncPreviewSnapshot(files, activeFile, res, '/', execDoc);
      if ((detectHtmlResponse(res.out || '') || activeCapstone) && !isPhone) {
        setPrefs((p) => (p.showPreview ? p : { ...p, showPreview: true }));
      }

      const formattedErr = res.noRun || res.err ? explainRuntimeError(res.err, locale) : '';
      appendTerminalLines(
        formatExecutionTerminalEntries({
          filePath: activeFile,
          out: res.out,
          stderr: res.stderr,
          err: formattedErr,
          noRun: res.noRun,
          finishedNoOutputLabel: t('executionFinishedNoOutput'),
        })
      );

      if (res.noRun || res.err) {
        appendLog('error', formattedErr);
        return;
      }
      const output = (res.out || '').trimEnd();
      if (output) {
        output.split('\n').forEach((line) => appendLog('output', line));
      } else {
        appendLog('info', t('executionFinishedNoOutput'));
      }
      if (res.stderr) {
        appendLog('warn', res.stderr);
      }
    },
    [activeFile, activeIsMedia, activeLang, activeCode, activeMeta.runnable, activeMeta.label, files, prefs.showPreview, dockTab, appendLog, appendTerminalLines, showNotice, locale, t, previewId, previewRoute, syncPreviewSnapshot, activeCapstone]
  );

  // Compile "Compiled Web Code" view asynchronously only when that pane tab is active
  useEffect(() => {
    if (!hydrated || previewPaneMode !== 'webcode') return;
    if (activeIsMedia || activeLang === 'text' || typeof activeCode !== 'string') {
      setCompiledWebCode(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      const webResult = await transpileFileToWebAsync({
        lang: activeLang,
        code: activeCode,
        files,
        activeFile,
        locale,
      });
      if (!cancelled) {
        setCompiledWebCode(webResult);
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [hydrated, previewPaneMode, activeIsMedia, activeLang, activeCode, files, activeFile, locale]);

  // Initial preview & true in-memory HMR debounce for all web, framework, systems, backend, and markup languages
  useEffect(() => {
    if (!hydrated) return;
    if (previewPaneMode === 'embed' || previewExternalUrl) return;
    if (!prefs.autoRun && previewRev > 0) return;

    // When a Real Capstone Project is active, preview shows ONLY the final rendered result — NEVER raw source code
    if (activeCapstone) {
      const capstoneHasCode = (activeCapstone.starterFiles || []).some(
        (fn) => typeof files[fn] === 'string' && files[fn].trim().length > 0
      );
      if (capstonePreviewMode === 'expected' || !capstoneHasCode) {
        const expectedDoc = buildCapstoneExpectedPreviewHtml(activeCapstone, locale);
        prevPreviewFilesRef.current = files;
        prevPreviewActiveRef.current = activeFile;
        prevPreviewTargetRef.current = previewTarget;
        setPreviewDoc(expectedDoc);
        syncPreviewSnapshot(files, activeFile, null, previewRoute, expectedDoc);
        return;
      }

      const isUiCapstone =
        activeCapstone.family === 'markup' ||
        activeCapstone.family === 'style' ||
        /\.(html?|jsx|tsx|vue|svelte|svg)$/i.test(activeFile);

      if (!isUiCapstone) {
        let cancelledCapstone = false;
        const capTimer = setTimeout(async () => {
          const capDoc = await buildCapstoneUserPreviewHtml(activeCapstone, files, locale);
          if (cancelledCapstone) return;
          prevPreviewFilesRef.current = files;
          prevPreviewActiveRef.current = activeFile;
          prevPreviewTargetRef.current = previewTarget;
          setPreviewDoc(capDoc);
          syncPreviewSnapshot(files, activeFile, null, previewRoute, capDoc);
        }, 420);
        return () => {
          cancelledCapstone = true;
          clearTimeout(capTimer);
        };
      }
    }

    const isWebContext = activeIsMedia || activeLang !== 'text';
    if (!isWebContext) return;

    let cancelled = false;
    const delayMs = !previewDoc ? 16 : 320;
    const timer = setTimeout(async () => {
      const iframeWin = previewIframeRef.current?.contentWindow || null;
      const plan = classifyPreviewUpdate({
        prevFiles: prevPreviewFilesRef.current,
        nextFiles: files,
        activeFile,
        prevActiveFile: prevPreviewActiveRef.current,
        prevTarget: prevPreviewTargetRef.current,
        nextTarget: previewTarget,
        hasMountedPreview: Boolean(previewDoc && iframeWin && !previewExternalUrl),
        forceFullReload: false,
      });

      if (plan.mode === 'none') {
        prevPreviewFilesRef.current = files;
        prevPreviewActiveRef.current = activeFile;
        prevPreviewTargetRef.current = previewTarget;
        return;
      }

      if (plan.mode === 'css-hmr' && iframeWin) {
        const { stylesPayload, mergedCss } = await compileCssHmrAsync({
          files,
          changedStyleFiles: plan.changedStyleFiles,
        });
        if (cancelled) return;
        const liveWin = previewIframeRef.current?.contentWindow || iframeWin;
        liveWin.postMessage({ __codelabHmr: true, type: 'css-update', styles: stylesPayload, mergedCss }, '*');
        prevPreviewFilesRef.current = files;
        prevPreviewActiveRef.current = activeFile;
        prevPreviewTargetRef.current = previewTarget;
        syncPreviewSnapshot(files, activeFile, null, previewRoute);
        return;
      }

      const doc = await compilePreviewDocAsync({
        files,
        activeFile,
        injectBridge: true,
        locale,
        options: {
          baseHref: `/preview/${previewId}/`,
          route: previewRoute,
        },
      });
      if (cancelled) return;

      const liveWin = previewIframeRef.current?.contentWindow || iframeWin;
      if (plan.mode === 'dom-hmr' && liveWin && plan.changedFiles.length <= 3 && doc.length <= 50000) {
        liveWin.postMessage({ __codelabHmr: true, type: 'dom-update', html: doc }, '*');
        prevPreviewFilesRef.current = files;
        prevPreviewActiveRef.current = activeFile;
        prevPreviewTargetRef.current = previewTarget;
        syncPreviewSnapshot(files, activeFile, null, previewRoute, doc);
        return;
      }

      prevPreviewFilesRef.current = files;
      prevPreviewActiveRef.current = activeFile;
      prevPreviewTargetRef.current = previewTarget;
      if (previewDoc) {
        setPreviewRev((n) => n + 1);
      }
      setPreviewDoc(doc);
      syncPreviewSnapshot(files, activeFile, null, previewRoute, doc);
    }, delayMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, activeFile, activeCode, activeLang, activeIsMedia, prefs.autoRun, hydrated, locale, previewId, previewRoute, previewTarget, activeCapstone, capstonePreviewMode]);

  const handleSplitGroup = useCallback(
    (sourceGroupId, explicitFile) => {
      const targetId = sourceGroupId || activeGroupId;
      if (editorGroups.length >= MAX_EDITOR_GROUPS && !explicitFile) {
        showNotice(t('maxSplitNotice', MAX_EDITOR_GROUPS));
        return;
      }
      const res = splitEditorGroup(editorGroups, targetId, explicitFile, files);
      setEditorGroups(res.groups);
      setActiveGroupId(res.activeGroupId);
      if (res.didSplit) {
        setGroupRatios(null);
      }
    },
    [editorGroups, activeGroupId, files, showNotice, t]
  );

  const handleCloseGroup = useCallback(
    (groupId) => {
      const res = closeEditorGroup(editorGroups, groupId, activeGroupId);
      setEditorGroups(res.groups);
      setActiveGroupId(res.activeGroupId);
      setGroupRatios(null);
    },
    [editorGroups, activeGroupId]
  );

  const handleToggleSplitDirection = useCallback(() => {
    setSplitDirection((prev) => (prev === 'horizontal' ? 'vertical' : 'horizontal'));
    setGroupRatios(null);
  }, []);

  const handleMoveActiveTab = useCallback(
    (groupId, path) => {
      const res = moveTabBetweenGroups(editorGroups, groupId, path, files);
      setEditorGroups(res.groups);
      setActiveGroupId(res.activeGroupId);
      setGroupRatios(null);
    },
    [editorGroups, files]
  );

  // Global IDE keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteInitialQuery('');
        setPaletteOpen((v) => !v);
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPaletteInitialQuery('>');
        setPaletteOpen(true);
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setFocusMode(false);
        setPrefs((p) => ({ ...p, showExplorer: !p.showExplorer }));
      } else if (mod && e.key === '\\') {
        e.preventDefault();
        handleSplitGroup(activeGroupId);
      } else if (mod && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setFocusMode(false);
        setPrefs((p) => ({ ...p, showDock: !p.showDock }));
      } else if (mod && e.key === '`') {
        e.preventDefault();
        setFocusMode(false);
        setDockTab('terminal');
        setPrefs((p) => ({ ...p, showDock: !(p.showDock && dockTab === 'terminal') }));
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFocusMode((v) => !v);
      } else if (mod && !e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setQuickOpenOpen((v) => !v);
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        showNotice(t('savedLocallyNotice'));
      } else if (mod && e.key === 'Enter') {
        e.preventDefault();
        doRun(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doRun, showNotice, dockTab, handleSplitGroup, activeGroupId, t]);

  // File management handlers
  const handleSelectFile = useCallback(
    (path, targetGroupId) => {
      if (!path) return;
      const gid = targetGroupId || activeGroupId;
      setEditorGroups((prev) => openFileInGroup(prev, gid, path));
      if (targetGroupId) setActiveGroupId(targetGroupId);
      if (previewRoute !== '/' && previewPaneMode !== 'embed' && !previewExternalUrl) {
        setPreviewRoute('/');
        setPreviewAddressInput('/');
      }
    },
    [activeGroupId, previewRoute, previewExternalUrl, previewPaneMode]
  );

  const handleSelectTab = useCallback(
    (groupId, path) => {
      if (!path) return;
      setActiveGroupId(groupId);
      setEditorGroups((prev) => openFileInGroup(prev, groupId, path));
      if (previewRoute !== '/' && previewPaneMode !== 'embed' && !previewExternalUrl) {
        setPreviewRoute('/');
        setPreviewAddressInput('/');
      }
    },
    [previewRoute, previewExternalUrl, previewPaneMode]
  );

  const handleCloseTab = useCallback(
    (groupId, path) => {
      setEditorGroups((prev) => {
        const res = closeTabInGroup(prev, groupId, path, activeGroupId);
        if (res.activeGroupId !== activeGroupId) {
          setActiveGroupId(res.activeGroupId);
          setGroupRatios(null);
        } else if (res.groups.length !== prev.length) {
          setGroupRatios(null);
        }
        return res.groups;
      });
    },
    [activeGroupId]
  );

  const handleCreateFile = useCallback(
    (rawPath, initialContent) => {
      const res = createWorkspaceFile(files, rawPath, initialContent);
      if (!res.ok) {
        if (res.reason === 'exists') {
          handleSelectFile(res.path);
          showNotice(t('fileExistsNotice'));
        } else {
          showNotice(t('invalidPathNotice'));
        }
        return;
      }
      setFiles(res.files);
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, res.path));
    },
    [files, activeGroupId, handleSelectFile, showNotice, t]
  );

  const handleCreateLanguageFile = useCallback(
    (langMeta) => {
      const specialNames = {
        dockerfile: ['Dockerfile', (n) => `Dockerfile.${n}`],
        makefile: ['Makefile', (n) => `Makefile.${n}`],
        dotenv: ['.env', (n) => `.env.${n}`],
        cmake: ['CMakeLists.txt', (n) => `CMakeLists${n}.txt`],
        java: ['Main.java', (n) => `Main${n}.java`],
        jenkinsfile: ['Jenkinsfile', (n) => `Jenkinsfile.${n}`],
        vagrant: ['Vagrantfile', (n) => `Vagrantfile.${n}`],
        caddyfile: ['Caddyfile', (n) => `Caddyfile.${n}`],
        apache: ['.htaccess', (n) => `.htaccess.${n}`],
      };
      const special = specialNames[langMeta.id];
      let baseName = langMeta.defaultFile || (special ? special[0] : `main.${langMeta.ext}`);
      let idx = 2;
      while (files[baseName] !== undefined) {
        if (special) {
          baseName = special[1](idx);
        } else if (langMeta.defaultFile) {
          const dotIdx = langMeta.defaultFile.indexOf('.');
          if (dotIdx > 0) {
            baseName = `${langMeta.defaultFile.slice(0, dotIdx)}-${idx}${langMeta.defaultFile.slice(dotIdx)}`;
          } else {
            baseName = `${langMeta.defaultFile}-${idx}`;
          }
        } else {
          baseName = `main-${idx}.${langMeta.ext}`;
        }
        idx += 1;
      }
      const starterText = langMeta?.isCustom && typeof langMeta.starter === 'string' ? langMeta.starter : '';
      setFiles((prev) => ({ ...prev, [baseName]: starterText }));
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, baseName));
      showNotice(t('fileCreatedNotice', baseName, langMeta.label));
    },
    [files, activeGroupId, showNotice, t]
  );

  const handleOpenAddCustomLang = useCallback(() => {
    setEditingCustomLang(null);
    setAddLangModalOpen(true);
  }, []);

  const handleEditCustomLang = useCallback((langMeta) => {
    setEditingCustomLang(langMeta || null);
    setAddLangModalOpen(true);
  }, []);

  const handleDeleteCustomLang = useCallback(
    async (langMeta) => {
      if (!langMeta?.id) return;
      try {
        await deleteCustomLanguage(langMeta.id);
        const reg = setCustomLanguagesRegistry(loadCachedCustomLanguages());
        setCustomLanguages([...reg]);
        showNotice(
          locale === 'en'
            ? `Deleted custom language "${langMeta.label}".`
            : `تم حذف اللغة "${langMeta.label}" بنجاح.`
        );
      } catch {
        showNotice(locale === 'en' ? 'Could not delete language.' : 'تعذر حذف اللغة.');
      }
    },
    [locale, showNotice]
  );

  const handleStartCapstoneProject = useCallback(
    async (project) => {
      const targetFiles = project?.starterFiles || [];
      const nextFilesSnapshot = { ...files };
      if (targetFiles.length > 0) {
        targetFiles.forEach((fname) => {
          if (nextFilesSnapshot[fname] === undefined) {
            nextFilesSnapshot[fname] = '';
          }
        });
        setFiles((prev) => {
          const next = { ...prev };
          targetFiles.forEach((fname) => {
            if (next[fname] === undefined) {
              next[fname] = '';
            }
          });
          return next;
        });
        setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, targetFiles[0]));
      }
      setActiveCapstone(project || null);
      setCapstonePreviewMode('auto');
      setLangRefOpen(false);
      setLangRefRequestedTab(null);
      setPreviewPaneMode('live');
      setPreviewExternalUrl('');
      setEmbedError('');
      setPreviewRoute('/');
      setPreviewAddressInput('/');

      const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
      if (!isPhone) {
        setPrefs((p) => ({
          ...p,
          showPreview: true,
        }));
      }

      if (project) {
        const hasAnyCode = targetFiles.some(
          (fn) => typeof nextFilesSnapshot[fn] === 'string' && nextFilesSnapshot[fn].trim().length > 0
        );
        const initialDoc = hasAnyCode
          ? await buildCapstoneUserPreviewHtml(project, nextFilesSnapshot, locale)
          : buildCapstoneExpectedPreviewHtml(project, locale);
        setPreviewDoc(initialDoc);
        setPreviewRev((n) => n + 1);
      }

      showNotice(
        locale === 'en'
          ? `Capstone "${project?.title}" initialized — Live Final Result Preview is ready!`
          : `تم تجهيز المشروع «${project?.title}» وفتح معاينة النتيجة النهائية!`
      );
    },
    [activeGroupId, files, locale, showNotice]
  );

  const openSourceExtractor = useCallback((prefillUrl = '') => {
    setSourcePrefillUrl(typeof prefillUrl === 'string' ? prefillUrl.trim() : '');
    setSourceModalOpen(true);
  }, []);

  const handleImportExtractedSource = useCallback(
    (bundleFiles, entryName) => {
      if (!bundleFiles || typeof bundleFiles !== 'object') return;
      const entries = Object.entries(bundleFiles).filter(
        ([k, v]) => typeof k === 'string' && k.trim() && typeof v === 'string'
      );
      if (entries.length === 0) return;
      const primary = entryName && bundleFiles[entryName] !== undefined ? entryName : entries[0][0];

      setFiles((prev) => {
        const next = { ...prev };
        for (const [filePath, content] of entries) {
          next[filePath] = content;
        }
        return next;
      });
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, primary));
      setPreviewExternalUrl('');
      setPreviewPaneMode('live');
      setPreviewRoute('/');
      setPreviewAddressInput('/');
      showNotice(t('sourceImportedNotice', entries.length, primary));
    },
    [activeGroupId, showNotice, t]
  );

  const handleRenameFile = useCallback(
    (oldPath, newPath) => {
      const res = renameWorkspaceFile(files, oldPath, newPath);
      if (!res.ok) {
        if (res.reason === 'exists') showNotice(t('duplicateNameNotice'));
        else if (res.reason === 'invalid') showNotice(t('invalidPathNotice'));
        return;
      }
      setFiles(res.files);
      setEditorGroups((prev) => renameFileInGroups(prev, res.oldPath, res.newPath));
    },
    [files, showNotice, t]
  );

  const handleDuplicateFile = useCallback(
    (path) => {
      const dot = path.lastIndexOf('.');
      const base = dot > -1 ? path.slice(0, dot) : path;
      const ext = dot > -1 ? path.slice(dot) : '';
      let idx = 1;
      let candidate = `${base}-copy${ext}`;
      while (files[candidate] !== undefined) {
        idx += 1;
        candidate = `${base}-copy${idx}${ext}`;
      }
      setFiles((prev) => ({ ...prev, [candidate]: prev[path] }));
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, candidate));
    },
    [files, activeGroupId]
  );

  const handleDeleteFile = useCallback(
    (path) => {
      const del = deleteWorkspaceFile(files, path);
      if (!del.ok) return;
      const keys = Object.keys(del.files);
      setFiles(del.files);
      const groupRes = removeFileFromGroups(editorGroups, path, del.files, activeGroupId);
      setEditorGroups(groupRes.groups);
      setActiveGroupId(groupRes.activeGroupId);
      if (groupRes.groups.length !== editorGroups.length) setGroupRatios(null);
      if (keys.length === 0) {
        prevPreviewFilesRef.current = null;
        prevPreviewActiveRef.current = '';
        prevPreviewTargetRef.current = '';
        setLastExecResult(null);
        setHmrActive(false);
        setPreviewExternalUrl('');
        setPreviewRoute('/');
        setPreviewAddressInput('/');
        setPreviewNav({ entries: ['/'], idx: 0 });
        setPreviewDoc('');
        setPreviewRev((n) => n + 1);
        setConsoleLogs([]);
        showNotice(t('allFilesDeletedNotice'));
      }
    },
    [files, editorGroups, activeGroupId, showNotice, t]
  );

  const handleRenameFolder = useCallback(
    (oldPrefix, newPrefix) => {
      const res = renameWorkspaceFolder(files, oldPrefix, newPrefix);
      if (!res.ok) {
        if (res.reason === 'exists') showNotice(t('duplicateNameNotice'));
        else if (res.reason === 'invalid') showNotice(t('invalidPathNotice'));
        return;
      }
      setFiles(res.files);
      setEditorGroups((prev) => {
        let updated = prev;
        for (const [src, dest] of Object.entries(res.renamedMap)) {
          updated = renameFileInGroups(updated, src, dest);
        }
        return updated;
      });
    },
    [files, showNotice, t]
  );

  const handleDeleteFolder = useCallback(
    (folderPrefix) => {
      const res = deleteWorkspaceFolder(files, folderPrefix);
      if (!res.ok) return;
      const keys = Object.keys(res.files);
      setFiles(res.files);
      let nextGroups = editorGroups;
      let nextActiveGroupId = activeGroupId;
      for (const p of res.removedPaths) {
        const removed = removeFileFromGroups(nextGroups, p, res.files, nextActiveGroupId);
        nextGroups = removed.groups;
        nextActiveGroupId = removed.activeGroupId;
      }
      setEditorGroups(nextGroups);
      setActiveGroupId(nextActiveGroupId);
      if (nextGroups.length !== editorGroups.length) setGroupRatios(null);
      if (keys.length === 0) {
        prevPreviewFilesRef.current = null;
        prevPreviewActiveRef.current = '';
        prevPreviewTargetRef.current = '';
        setLastExecResult(null);
        setHmrActive(false);
        setPreviewExternalUrl('');
        setPreviewRoute('/');
        setPreviewAddressInput('/');
        setPreviewNav({ entries: ['/'], idx: 0 });
        setPreviewDoc('');
        setPreviewRev((n) => n + 1);
        setConsoleLogs([]);
        showNotice(t('allFilesDeletedNotice'));
      }
    },
    [files, editorGroups, activeGroupId, showNotice, t]
  );

  const handleClearAllFiles = useCallback(() => {
    setFiles({});
    setEditorGroups([{ id: 'group-1', tabs: [], activeFile: '' }]);
    setActiveGroupId('group-1');
    setGroupRatios(null);
    prevPreviewFilesRef.current = null;
    prevPreviewActiveRef.current = '';
    prevPreviewTargetRef.current = '';
    setLastExecResult(null);
    setHmrActive(false);
    setPreviewExternalUrl('');
    setPreviewRoute('/');
    setPreviewAddressInput('/');
    setPreviewNav({ entries: ['/'], idx: 0 });
    setPreviewDoc('');
    setPreviewRev((n) => n + 1);
    setConsoleLogs([]);
    showNotice(t('allFilesDeletedNotice'));
  }, [showNotice, t]);

  const handleImportFiles = useCallback(
    (loaded, importedProjectName, meta) => {
      setFiles((prev) => ({ ...prev, ...loaded }));
      if (importedProjectName) {
        setProjectName(sanitizeProjectName(importedProjectName));
        setActiveCloudProjectId('');
      }
      const importedNames = Object.keys(loaded);
      if (importedNames.length) {
        const entry =
          importedNames.find((p) => /^index\.html?$/i.test(p)) ||
          importedNames.find((p) => /\/index\.html?$/i.test(p)) ||
          importedNames.find((p) => /^(?:src\/)?(?:main|App|index)\.[^/]+$/i.test(p)) ||
          importedNames.find((p) => /^app\/page\.[^/]+$/i.test(p)) ||
          importedNames.find((p) => !isMediaEntry(loaded[p])) ||
          importedNames[0];
        setEditorGroups((prev) => {
          const targetId = prev.some((g) => g.id === activeGroupId) ? activeGroupId : prev[0]?.id || 'group-1';
          const next = prev.map((g) => {
            if (g.id !== targetId) return g;
            return {
              ...g,
              tabs: Array.from(new Set([...g.tabs, entry, ...importedNames.slice(0, 8)])),
              activeFile: entry,
            };
          });
          return next;
        });
        prevPreviewFilesRef.current = null;
        prevPreviewActiveRef.current = '';
        prevPreviewTargetRef.current = '';
        setLastExecResult(null);
        setHmrActive(false);
        setPreviewExternalUrl('');
        setPreviewRoute('/');
        setPreviewAddressInput('/');
        setPreviewNav({ entries: ['/'], idx: 0 });
        setPreviewDoc('');
        setPreviewRev((n) => n + 1);
        setPrefs((p) => ({ ...p, showExplorer: true }));
        showNotice(
          meta?.source === 'zip'
            ? t('zipImportedNotice', importedNames.length)
            : meta?.source === 'folder'
              ? t('folderImportedNotice', importedNames.length)
              : t('filesImportedNotice', importedNames.length)
        );
      }
    },
    [activeGroupId, showNotice, t]
  );

  const handleZipUpload = useCallback(
    async (fileList) => {
      const list = Array.from(fileList || []);
      if (!list.length) return;
      const merged = {};
      let projectTitle = null;
      for (const file of list) {
        try {
          const extracted = await extractZipArchive(file);
          if (extracted.count === 0) {
            showNotice(t('zipEmptyNotice', file.name));
            continue;
          }
          Object.assign(merged, extracted.files);
          if (extracted.projectName) projectTitle = extracted.projectName;
        } catch {
          showNotice(t('zipExtractFailedNotice', file.name));
        }
      }
      if (Object.keys(merged).length > 0) {
        handleImportFiles(merged, projectTitle, { source: 'zip' });
      }
    },
    [handleImportFiles, showNotice, t]
  );

  const handleFolderUpload = useCallback(
    async (fileList) => {
      const list = Array.from(fileList || []);
      if (!list.length) return;
      try {
        const extracted = await importFolderFileList(list);
        if (extracted.count === 0) {
          showNotice(t('folderEmptyNotice'));
          return;
        }
        handleImportFiles(extracted.files, extracted.projectName, { source: 'folder' });
      } catch {
        showNotice(t('folderReadFailedNotice'));
      }
    },
    [handleImportFiles, showNotice, t]
  );

  const handleInsertIntoHtml = useCallback(
    (snippet) => {
      const htmlPath =
        files['index.html'] !== undefined
          ? 'index.html'
          : Object.keys(files).find((p) => /\.(html|htm)$/i.test(p)) || 'index.html';
      const currentHtml =
        typeof files[htmlPath] === 'string'
          ? files[htmlPath]
          : getLangMeta('html').starter;
      const updated = /<\/body>/i.test(currentHtml)
        ? currentHtml.replace(/<\/body>/i, `  ${snippet}\n</body>`)
        : `${currentHtml}\n${snippet}\n`;
      setFiles((prev) => ({ ...prev, [htmlPath]: updated }));
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, htmlPath));
      showNotice(t('insertedIntoHtmlNotice', htmlPath));
    },
    [files, activeGroupId, showNotice, t]
  );

  const handleRenameProject = useCallback((raw) => {
    setProjectName(sanitizeProjectName(raw));
  }, []);

  const handleDownloadZip = useCallback(
    (customName) => {
      const safe = sanitizeProjectName(customName || projectName);
      const blob = buildProjectZip(safe, files);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safe}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      showNotice(t('projectDownloadedNotice', `${safe}.zip`));
    },
    [files, projectName, showNotice, t]
  );

  const handleDownloadJson = useCallback(
    (customName) => {
      const safe = sanitizeProjectName(customName || projectName);
      const blob = new Blob(
        [JSON.stringify({ projectName: safe, files, exportedAt: new Date().toISOString() }, null, 2)],
        { type: 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safe}.codelab.json`;
      a.click();
      URL.revokeObjectURL(url);
      showNotice(t('projectDownloadedNotice', `${safe}.codelab.json`));
    },
    [files, projectName, showNotice, t]
  );

  const handleDownloadActive = useCallback(() => {
    if (!activeFile) return;
    if (activeIsMedia && activeEntry?.dataUrl) {
      const a = document.createElement('a');
      a.href = activeEntry.dataUrl;
      a.download = activeFile.split('/').pop() || 'media';
      a.click();
      return;
    }
    const blob = new Blob([activeCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.split('/').pop() || 'code.txt';
    a.click();
    URL.revokeObjectURL(url);
  }, [activeFile, activeIsMedia, activeEntry, activeCode]);

  const handleSaveLocalFile = useCallback(async () => {
    if (!activeFile || activeIsMedia) return;
    if (typeof window === 'undefined' || !window.showSaveFilePicker) {
      handleDownloadActive();
      return;
    }
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: activeFile.split('/').pop() || 'code.txt',
        types: [
          {
            description: 'Source Code / Text',
            accept: { 'text/plain': ['.txt', '.js', '.ts', '.jsx', '.tsx', '.html', '.css', '.py', '.json', '.sql', '.php', '.md'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(activeCode);
      await writable.close();
      showNotice(t('savedLocalFileNotice', handle.name));
    } catch (err) {
      if (err?.name !== 'AbortError') {
        handleDownloadActive();
      }
    }
  }, [activeFile, activeIsMedia, activeCode, handleDownloadActive, showNotice, t]);

  const handleOpenLocalFile = useCallback(async () => {
    if (typeof window === 'undefined' || !window.showOpenFilePicker) {
      document.getElementById('codelab-local-file-input')?.click();
      return;
    }
    try {
      const [handle] = await window.showOpenFilePicker({
        multiple: false,
        types: [
          {
            description: 'Code & Text Files',
            accept: { 'text/*': ['.js', '.ts', '.jsx', '.tsx', '.html', '.css', '.py', '.json', '.sql', '.php', '.md', '.txt', '.sh', '.yaml', '.yml'] },
          },
        ],
      });
      const file = await handle.getFile();
      const content = await file.text();
      const fileName = file.name || 'imported.txt';
      setFiles((prev) => ({ ...prev, [fileName]: content }));
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, fileName));
      showNotice(t('openedLocalFileNotice', fileName));
    } catch (err) {
      if (err?.name !== 'AbortError') {
        document.getElementById('codelab-local-file-input')?.click();
      }
    }
  }, [activeGroupId, showNotice, t]);

  const handleFormat = useCallback(async () => {
    if (!activeFile || activeIsMedia) return;
    try {
      const formatted = await formatWithPrettier(activeCode, activeFile);
      setFiles((prev) => ({ ...prev, [activeFile]: formatted }));
      showNotice(t('formattedPrettierNotice'));
    } catch (err) {
      try {
        const formatted = formatCode(activeCode, activeLang, prefs.tabSize);
        setFiles((prev) => ({ ...prev, [activeFile]: formatted }));
        showNotice(t('formattedBasicNotice'));
      } catch {
        showNotice(t('formatErrorSyntaxNotice'));
      }
    }
  }, [activeFile, activeIsMedia, activeCode, activeLang, prefs.tabSize, showNotice, t]);

  const handleLoadTemplate = useCallback(
    async (tpl) => {
      let sourceFiles = tpl.files || {};
      if (tpl.isCloudProject && tpl.hasChunks && Object.keys(sourceFiles).length === 0) {
        try {
          sourceFiles = await resolveCloudProjectFiles(tpl);
        } catch {}
      }
      const nextFiles = { ...sourceFiles };
      const fileKeys = Object.keys(nextFiles);
      const preferredEntry = tpl.entryFile || tpl.activeFile;
      const entry =
        preferredEntry && nextFiles[preferredEntry] !== undefined ? preferredEntry : fileKeys[0] || '';
      setFiles(nextFiles);
      const initial = createInitialGroups(fileKeys, entry);
      setEditorGroups(initial.groups);
      setActiveGroupId(initial.activeGroupId);
      setGroupRatios(null);
      setConsoleLogs([]);
      prevPreviewFilesRef.current = null;
      prevPreviewActiveRef.current = '';
      prevPreviewTargetRef.current = '';
      setLastExecResult(null);
      setHmrActive(false);
      setPreviewExternalUrl('');
      setPreviewRoute('/');
      setPreviewAddressInput('/');
      setPreviewNav({ entries: ['/'], idx: 0 });
      setPreviewDoc('');
      setPreviewRev((n) => n + 1);
      clearGitHubLink();
      setGithubLink(null);
      clearVercelLink();
      setVercelLink(null);
      setFocusMode(false);
      setPrefs((p) => ({ ...p, showPreview: !isMobile, showDock: false }));
      setActiveCloudProjectId(tpl.isCloudProject ? tpl.id || '' : '');
      if (tpl.isUserProject && tpl.name) {
        const cleanName = sanitizeProjectName(tpl.name);
        setProjectName(cleanName);
        saveProjectName(cleanName);
      }
      const localizedTplName = tpl.isUserProject ? tpl.name : dict.templates?.[tpl.id]?.name || tpl.name;
      showNotice(t('templateLoadedNotice', localizedTplName));
    },
    [isMobile, showNotice, dict, t]
  );

  const handleSaveLocalProjectTemplate = useCallback(
    async ({ id, name, description, entryFile } = {}) => {
      const finalName = String(name || projectName || 'my-codelab-project').trim() || 'my-codelab-project';
      const userSnap = currentUserRef.current;
      let unifiedId = id;

      if (userSnap?.uid) {
        unifiedId =
          id ||
          activeCloudProjectIdRef.current ||
          sanitizeDocId(`proj_${userSnap.uid}_${sanitizeProjectName(finalName)}`);
        const existingCloud = cloudMyProjectsRef.current.find((p) => p.id === unifiedId);
        try {
          const cloudSaved = await saveCloudProject({
            id: unifiedId,
            owner: userSnap,
            name: finalName,
            description: description || existingCloud?.description || '',
            entryFile: entryFile || activeFile,
            files,
            visibility: existingCloud?.visibility || 'private',
            allowImport: Boolean(existingCloud?.allowImport),
          });
          if (cloudSaved?.id) {
            unifiedId = cloudSaved.id;
            setActiveCloudProjectId(cloudSaved.id);
          }
        } catch {}
      }

      const saved = await saveLocalProject({
        id: unifiedId,
        name: finalName,
        description: description || '',
        entryFile: entryFile || activeFile,
        files,
      });
      const updatedList = await listSavedProjects();
      setSavedProjects(Array.isArray(updatedList) ? updatedList : []);
      showNotice(t('projectSavedLocalNotice', saved?.name || finalName));
      return saved;
    },
    [projectName, activeFile, files, showNotice, t]
  );

  const handleDeleteLocalProjectTemplate = useCallback(
    async (proj) => {
      if (!proj?.id) return;
      await deleteLocalProject(proj.id).catch(() => {});
      const userSnap = currentUserRef.current;
      if (userSnap?.uid && (proj.isCloudProject || proj.ownerId === userSnap.uid)) {
        await deleteCloudProject(proj.id).catch(() => {});
        if (activeCloudProjectIdRef.current === proj.id) {
          setActiveCloudProjectId('');
        }
      }
      const updatedList = await listSavedProjects();
      setSavedProjects(Array.isArray(updatedList) ? updatedList : []);
      showNotice(t('projectDeletedLocalNotice', proj.name || ''));
    },
    [showNotice, t]
  );

  const handleConnectGitHub = useCallback(async () => {
    try {
      const res = await fetch('/api/github/auth');
      const data = await res.json();
      if (!data?.configured || !data?.url) {
        setGithubOpen(true);
        showNotice(t('githubAddKeys'));
        return;
      }
      const popup = window.open(data.url, 'github_oauth_popup', 'width=600,height=700');
      if (!popup) {
        showNotice(t('githubAllowPopups'));
      }
    } catch {
      showNotice(t('githubLoginFailed'));
    }
  }, [showNotice, t]);

  const handleDisconnectGitHub = useCallback(() => {
    setGithubSessionToken(null);
    setGithubUser(null);
    showNotice(t('githubDisconnected'));
  }, [showNotice, t]);

  const handleLinkRepository = useCallback(
    (linkInfo) => {
      if (!linkInfo?.fullName) return;
      saveGitHubLink(linkInfo);
      setGithubLink(linkInfo);
      showNotice(t('githubLinkedNotice', linkInfo.fullName, linkInfo.branch || 'main'));
    },
    [showNotice, t]
  );

  const handlePullRepository = useCallback(
    (linkInfo, pulledFiles) => {
      const nextFiles = pulledFiles && typeof pulledFiles === 'object' ? pulledFiles : {};
      const keys = Object.keys(nextFiles);
      setFiles(nextFiles);
      prevPreviewFilesRef.current = null;
      prevPreviewActiveRef.current = '';
      prevPreviewTargetRef.current = '';
      setLastExecResult(null);
      setHmrActive(false);
      setPreviewExternalUrl('');
      setPreviewRoute('/');
      setPreviewAddressInput('/');
      setPreviewNav({ entries: ['/'], idx: 0 });
      setPreviewDoc('');
      setPreviewRev((n) => n + 1);

      if (keys.length > 0) {
        const entry =
          keys.find((p) => /^index\.html?$/i.test(p)) ||
          keys.find((p) => /\/index\.html?$/i.test(p)) ||
          keys.find((p) => /^(?:src\/)?(?:main|App|index)\.[^/]+$/i.test(p)) ||
          keys.find((p) => /^app\/page\.[^/]+$/i.test(p)) ||
          keys.find((p) => !isMediaEntry(nextFiles[p])) ||
          keys[0];
        const initialTabs = Array.from(new Set([entry, ...keys.slice(0, 6)]));
        const initial = createInitialGroups(initialTabs, entry);
        setEditorGroups(initial.groups);
        setActiveGroupId(initial.activeGroupId);
      } else {
        const emptyState = normalizeGroups([], {}, 'group-1');
        setEditorGroups(emptyState.groups);
        setActiveGroupId(emptyState.activeGroupId);
      }
      setGroupRatios(null);

      if (linkInfo?.name) {
        setProjectName(sanitizeProjectName(linkInfo.name));
      }
      if (linkInfo?.fullName) {
        saveGitHubLink(linkInfo);
        setGithubLink(linkInfo);
      }
      showNotice(t('githubPulledNotice', keys.length, linkInfo?.fullName || 'GitHub'));
    },
    [showNotice, t]
  );

  const handleUnlinkRepository = useCallback(() => {
    clearGitHubLink();
    setGithubLink(null);
    showNotice(t('githubUnlinkedNotice'));
  }, [showNotice, t]);

  const handleChangeLinkedBranch = useCallback((nextBranch) => {
    if (!nextBranch) return;
    setGithubLink((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, branch: nextBranch };
      saveGitHubLink(updated);
      return updated;
    });
  }, []);

  const handleDisconnectVercel = useCallback(() => {
    setVercelSessionToken(null);
    setVercelUser(null);
    setVercelTeams([]);
    showNotice(t('vercelDisconnectedNotice'));
  }, [showNotice, t]);

  const handleLinkVercelProject = useCallback(
    (linkInfo) => {
      if (!linkInfo?.projectName) return;
      saveVercelLink(linkInfo);
      setVercelLink(linkInfo);
      showNotice(t('vercelLinkedNotice', linkInfo.projectName));
    },
    [showNotice, t]
  );

  const handleUnlinkVercelProject = useCallback(() => {
    clearVercelLink();
    setVercelLink(null);
    showNotice(t('vercelUnlinkedNotice'));
  }, [showNotice, t]);

  const handleVercelDeploySuccess = useCallback(
    (deployData) => {
      setVercelLink((prev) => {
        const nextLink = {
          projectId: deployData?.projectId || prev?.projectId || '',
          projectName: deployData?.projectName || prev?.projectName || '',
          teamId: deployData?.teamId ?? prev?.teamId ?? '',
          teamName: deployData?.teamName || prev?.teamName || '',
          latestUrl: deployData?.url || prev?.latestUrl || '',
          inspectorUrl: deployData?.inspectorUrl || prev?.inspectorUrl || '',
          lastDeployedAt: new Date().toISOString(),
        };
        if (nextLink.projectName) saveVercelLink(nextLink);
        return nextLink;
      });
      if (deployData?.url) {
        showNotice(t('vercelDeploySuccessNotice', deployData.url));
        pushAppNotification({
          title: locale === 'en' ? 'Deployed to Vercel 🚀' : 'تم النشر على Vercel بنجاح 🚀',
          message: deployData.url,
          category: 'cloud',
        });
      }
    },
    [locale, pushAppNotification, showNotice, t]
  );

  const handlePrepareStaticHtml = useCallback(async () => {
    try {
      return await compilePreviewDocAsync({
        files,
        activeFile,
        injectBridge: false,
        locale,
      });
    } catch {
      return '';
    }
  }, [files, activeFile, locale]);

  const handleGitHubPushSuccess = useCallback(
    (data) => {
      const prevSnapshot = { ...(githubLink?.syncedSnapshot || {}) };
      const pushedItems = Array.isArray(data?.pushedItems) ? data.pushedItems : [];

      if (pushedItems.length > 0) {
        for (const item of pushedItems) {
          if (item.status === 'deleted') {
            delete prevSnapshot[item.path];
          } else if (files[item.path] !== undefined) {
            prevSnapshot[item.path] = getEntrySignature(files[item.path]);
          }
        }
      } else {
        Object.assign(prevSnapshot, buildGitHubSnapshot(files));
      }

      if (data?.fullName || githubLink?.fullName) {
        const nextLink = {
          fullName: data?.fullName || githubLink.fullName,
          owner: data?.owner || githubLink?.owner,
          name: data?.repo || githubLink?.name,
          branch: data?.branch || githubLink?.branch || 'main',
          private: Boolean(data?.private ?? githubLink?.private),
          htmlUrl: data?.repoUrl || githubLink?.htmlUrl,
          lastCommitSha: data?.commitSha || githubLink?.lastCommitSha || null,
          lastSyncedAt: new Date().toISOString(),
          syncedSnapshot: prevSnapshot,
        };
        saveGitHubLink(nextLink);
        setGithubLink(nextLink);
      }

      const changedCount =
        (data?.filesCount || 0) + (data?.deletedCount || 0) ||
        pushedItems.length ||
        Object.keys(files).length;
      showNotice(t('uploadSuccess', changedCount));
      pushAppNotification({
        title: locale === 'en' ? 'Pushed to GitHub' : 'تم رفع التعديلات إلى GitHub',
        message: `${data?.fullName || githubLink?.fullName || 'Repository'} (${changedCount} files)`,
        category: 'cloud',
      });
    },
    [files, githubLink, locale, pushAppNotification, showNotice, t]
  );

  const handleUpdateFilesFromTerminal = useCallback(
    (nextFiles) => {
      setFiles(nextFiles);
      setEditorGroups((prev) => {
        const res = normalizeGroups(prev, nextFiles, activeGroupId);
        setActiveGroupId(res.activeGroupId);
        return res.groups;
      });
    },
    [activeGroupId]
  );

  const handleOpenFileFromTerminal = useCallback(
    (path, line) => {
      if (!path) return;
      handleSelectFile(path);
      if (line) {
        setTimeout(() => editorApiRef.current?.jumpToLine(line), 60);
      }
    },
    [handleSelectFile]
  );

  const handleRefreshPreviewFromTerminal = useCallback(async () => {
    setPreviewExternalUrl('');
    const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
    setPrefs((p) => ({
      ...p,
      showPreview: true,
      ...(isPhone ? { showDock: false } : {}),
    }));
    const doc = await compilePreviewDocAsync({
      files,
      activeFile,
      injectBridge: true,
      locale,
      options: {
        baseHref: `/preview/${previewId}/`,
        route: previewRoute,
      },
    });
    prevPreviewFilesRef.current = files;
    prevPreviewActiveRef.current = activeFile;
    prevPreviewTargetRef.current = resolvePreviewTarget(files, activeFile, previewRoute);
    setPreviewDoc(doc);
    setPreviewRev((n) => n + 1);
    syncPreviewSnapshot(files, activeFile, null, previewRoute, doc);
  }, [files, activeFile, locale, previewId, previewRoute, syncPreviewSnapshot]);

  const handleEditorGroupFocusChange = useCallback((groupId, focused) => {
    if (focused) {
      setActiveGroupId(groupId);
    }
    setEditorFocused(focused);
    if (focused && typeof window !== 'undefined' && window.innerWidth < 1024) {
      setPrefs((p) =>
        p.showExplorer || p.showPreview
          ? { ...p, showExplorer: false, showPreview: false }
          : p
      );
    }
  }, []);

  const handleEditorGroupCursorChange = useCallback(
    (groupId, nextCursor) => {
      if (groupId !== activeGroupIdRef.current) return;
      setCursor(nextCursor);
      collabCursorRef.current = nextCursor;
      if (activeCollabSession?.id && currentUser?.uid) {
        const now = Date.now();
        if (now - collabPresenceThrottleRef.current >= 140) {
          collabPresenceThrottleRef.current = now;
          updateCollabPresence(activeCollabSession.id, currentUser, {
            activeFile: activeFileRef.current || '',
            cursor: nextCursor,
            isTyping: true,
          });
          if (collabTypingTimerRef.current) clearTimeout(collabTypingTimerRef.current);
          collabTypingTimerRef.current = setTimeout(() => {
            if (activeCollabSession?.id && currentUser?.uid) {
              updateCollabPresence(activeCollabSession.id, currentUser, {
                activeFile: activeFileRef.current || '',
                cursor: collabCursorRef.current,
                isTyping: false,
              });
            }
          }, 1500);
        }
      }
    },
    [activeCollabSession?.id, currentUser]
  );

  const handleFileContentChange = useCallback(
    (path, val) => {
      setFiles((prev) => {
        const oldVal = typeof prev[path] === 'string' ? prev[path] : '';
        const nextVal = typeof val === 'string' ? val : '';
        if (enabledPlugins['pomodoro-stats'] !== false) {
          const oldLines = oldVal ? oldVal.split('\n').length : 0;
          const newLines = nextVal ? nextVal.split('\n').length : 0;
          const addedLines = Math.max(0, newLines - oldLines);
          const addedChars = Math.max(0, nextVal.length - oldVal.length);
          const now = Date.now();
          const elapsedSec =
            lastCodingTickRef.current && now - lastCodingTickRef.current < 15000
              ? Math.max(1, Math.round((now - lastCodingTickRef.current) / 1000))
              : 1;
          lastCodingTickRef.current = now;
          if (addedLines > 0 || addedChars > 0 || elapsedSec > 0) {
            setCodingStats((st) => {
              const filesSet = new Set(Array.isArray(st.filesTouched) ? st.filesTouched : []);
              if (path) filesSet.add(path);
              const nextSt = {
                ...st,
                linesWritten: (st.linesWritten || 0) + addedLines,
                charsTyped: (st.charsTyped || 0) + addedChars,
                activeSeconds: (st.activeSeconds || 0) + Math.min(elapsedSec, 15),
                filesTouched: Array.from(filesSet).slice(-50),
              };
              saveTodayCodingStats(nextSt);
              return nextSt;
            });
          }
        }
        return { ...prev, [path]: val };
      });
    },
    [enabledPlugins]
  );

  const openPluginModal = useCallback((pluginId = 'ai-autofixer', errorCtx = null) => {
    setActivePluginTab(pluginId);
    setPluginErrorCtx(errorCtx);
    setPluginsOpen(true);
  }, []);

  const openMarketplaceModal = useCallback((tab = 'extensions') => {
    setMarketplaceTab(tab || 'extensions');
    setMarketplaceOpen(true);
  }, []);

  const handleTogglePlugin = useCallback((pluginId) => {
    setEnabledPlugins((prev) => {
      const nextVal = prev[pluginId] === false;
      const next = { ...prev, [pluginId]: nextVal };
      saveEnabledPlugins(next);
      if (SHARED_MARKETPLACE_PLUGIN_IDS.has(pluginId)) {
        setInstalledExtensions((prevExt) => {
          const nextExt = { ...prevExt, [pluginId]: nextVal };
          saveInstalledExtensions(nextExt);
          return nextExt;
        });
      }
      return next;
    });
  }, []);

  const handleToggleExtension = useCallback(
    (extId) => {
      const meta = MARKETPLACE_EXTENSIONS.find((x) => x.id === extId);
      setInstalledExtensions((prev) => {
        const nextVal = !prev[extId];
        const next = { ...prev, [extId]: nextVal };
        saveInstalledExtensions(next);
        if (SHARED_MARKETPLACE_PLUGIN_IDS.has(extId)) {
          setEnabledPlugins((prevPlug) => {
            const nextPlug = { ...prevPlug, [extId]: nextVal };
            saveEnabledPlugins(nextPlug);
            return nextPlug;
          });
        }
        showNotice(
          nextVal
            ? locale === 'en'
              ? `Installed ${meta?.name || extId}`
              : `تم تثبيت ${meta?.name || extId}`
            : locale === 'en'
              ? `Uninstalled ${meta?.name || extId}`
              : `تم إلغاء تثبيت ${meta?.name || extId}`
        );
        return next;
      });
    },
    [locale, showNotice]
  );

  const handleResetAllExtensions = useCallback(() => {
    const fresh = resetAllInstalledExtensions();
    setInstalledExtensions(fresh);
    showNotice(
      locale === 'en'
        ? 'All extensions and packages reset to default'
        : 'تمت إعادة تعيين جميع الإضافات والحزم للوضع الافتراضي'
    );
  }, [locale, showNotice]);

  const handleSelectEditorTheme = useCallback(
    (nextThemeId) => {
      const valid = EDITOR_THEMES[nextThemeId] ? nextThemeId : 'default';
      setEditorThemeId(valid);
      saveActiveEditorTheme(valid);
      showNotice(
        locale === 'en'
          ? `Editor theme: ${EDITOR_THEMES[valid]?.name || valid}`
          : `تم تفعيل ثيم المحرر: ${EDITOR_THEMES[valid]?.name || valid}`
      );
    },
    [locale, showNotice]
  );

  const handleSaveFlashcard = useCallback(
    (card) => {
      const next = saveFlashcardToDeck(card);
      setSavedFlashcards(next);
      showNotice(locale === 'en' ? `Saved flashcard: ${card.title}` : `تم حفظ البطاقة للمراجعة: ${card.title}`);
    },
    [locale, showNotice]
  );

  const handleRemoveFlashcard = useCallback((cardId) => {
    const next = removeFlashcardFromDeck(cardId);
    setSavedFlashcards(next);
  }, []);

  const handlePomodoroAction = useCallback((action, payload) => {
    const modeSecs = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
    if (action === 'toggle') {
      setPomodoroState((prev) => ({ ...prev, running: !prev.running }));
    } else if (action === 'reset') {
      setPomodoroState((prev) => ({ ...prev, running: false, secondsLeft: modeSecs[prev.mode] || 1500 }));
    } else if (action === 'setMode' && modeSecs[payload]) {
      setPomodoroState({ mode: payload, secondsLeft: modeSecs[payload], running: false });
    }
  }, []);

  const handleApplyPluginFileCode = useCallback(
    (filePath, newCode) => {
      const target = filePath || activeFile;
      if (!target) return;
      setFiles((prev) => ({ ...prev, [target]: newCode }));
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, target));
      setPluginsOpen(false);
      showNotice(locale === 'en' ? `Applied AI fix to ${target}` : `تم تطبيق الإصلاح على ${target} بنجاح`);
    },
    [activeFile, activeGroupId, locale, showNotice]
  );

  const handleInsertBelowLineFromPlugin = useCallback(
    (lineNum, codeText) => {
      const api = editorApiRef.current;
      if (api?.insertBelowLine) {
        api.insertBelowLine(lineNum, codeText);
        setPluginsOpen(false);
        showNotice(locale === 'en' ? `Code inserted below line ${lineNum}` : `تم إدراج الكود أسفل السطر ${lineNum}`);
        return;
      }
      if (activeFile) {
        const lines = String(activeCode || '').split('\n');
        const idx = Math.min(lines.length, Math.max(1, Number(lineNum) || lines.length));
        lines.splice(idx, 0, codeText);
        setFiles((prev) => ({ ...prev, [activeFile]: lines.join('\n') }));
        setPluginsOpen(false);
      }
    },
    [activeFile, activeCode, locale, showNotice]
  );

  const handleCreateOrOpenFileFromPlugin = useCallback(
    (filePath, content) => {
      if (!filePath) return;
      setFiles((prev) => ({ ...prev, [filePath]: content }));
      setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, filePath));
      setPluginsOpen(false);
      showNotice(locale === 'en' ? `Opened ${filePath}` : `تم فتح ${filePath} في المحرر`);
    },
    [activeGroupId, locale, showNotice]
  );

  const handleInjectCdnResult = useCallback(
    (res, pkg) => {
      if (!res?.files) return;
      setFiles(res.files);
      if (res.targetFile) {
        setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, res.targetFile));
      }
      showNotice(
        res.alreadyPresent
          ? locale === 'en'
            ? `${pkg?.name || 'Package'} is already in ${res.targetFile}`
            : `${pkg?.name || 'المكتبة'} مضافة بالفعل في ${res.targetFile}`
          : locale === 'en'
            ? `Injected ${pkg?.name || 'CDN'} into ${res.targetFile}`
            : `تمت إضافة ${pkg?.name || 'الحزمة'} في ${res.targetFile}`
      );
      if (!res.alreadyPresent && pkg?.name) {
        pushAppNotification({
          title: locale === 'en' ? `Linked ${pkg.name}` : `تم ربط مكتبة ${pkg.name}`,
          message: locale === 'en'
            ? `Connected directly inside ${res.targetFile}`
            : `تمت إضافة رابط المكتبة مباشرة داخل ${res.targetFile}.`,
          category: 'library',
          actionType: 'open_libs',
          actionLabelAr: 'عرض المكتبات',
          actionLabelEn: 'View Libraries',
        });
      }
    },
    [activeGroupId, locale, pushAppNotification, showNotice]
  );

  const handleUninstallCdnPackage = useCallback(
    (res, pkg) => {
      if (!res?.files) return;
      setFiles(res.files);
      showNotice(
        locale === 'en'
          ? `Removed ${pkg?.name || 'package'} from project`
          : `تمت إزالة ${pkg?.name || 'الحزمة'} من المشروع`
      );
    },
    [locale, showNotice]
  );

  const handleInsertCodeSnippet = useCallback(
    (snippet, label) => {
      if (!snippet) return;
      const res = insertUsageSnippetIntoFiles(files, activeFile, snippet);
      if (res?.changed && res.files) {
        setFiles(res.files);
        if (res.targetFile) {
          setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, res.targetFile));
        }
        showNotice(
          locale === 'en'
            ? `Inserted ${label || 'code snippet'} into ${res.targetFile}`
            : `تم إدراج ${label || 'الكود'} داخل ${res.targetFile}`
        );
      }
    },
    [activeFile, activeGroupId, files, locale, showNotice]
  );

  const handleRunExtensionAction = useCallback(
    (actionType) => {
      if (actionType === 'open-copilot') {
        setMarketplaceOpen(false);
        setCopilotOpen(true);
      } else if (actionType === 'format') {
        handleFormat();
      } else if (actionType === 'open-review') {
        setMarketplaceOpen(false);
        setReviewOpen(true);
      } else if (actionType === 'open-preview') {
        setMarketplaceOpen(false);
        setPrefs((p) => ({ ...p, showPreview: true }));
      } else if (actionType === 'open-collab') {
        setMarketplaceOpen(false);
        setCollabModalOpen(true);
      } else if (actionType === 'open-langref') {
        setMarketplaceOpen(false);
        setLangRefOpen(true);
      } else if (actionType === 'focus-editor') {
        setMarketplaceOpen(false);
        editorApiRef.current?.focus?.();
        showNotice(
          locale === 'en'
            ? 'Extension is active inside the editor'
            : 'الإضافة نشطة الآن وتعمل تلقائياً داخل المحرر'
        );
      } else if (actionType === 'toggle-autorun') {
        setPrefs((p) => {
          const next = !p.autoRun;
          showNotice(
            next
              ? locale === 'en'
                ? 'Live Server Auto-Run enabled'
                : 'تم تفعيل التشغيل التلقائي (Live Server)'
              : locale === 'en'
                ? 'Live Server Auto-Run paused'
                : 'تم إيقاف التشغيل التلقائي مؤقتاً'
          );
          return { ...p, autoRun: next };
        });
      } else if (actionType === 'open-github') {
        setMarketplaceOpen(false);
        setGithubOpen(true);
      } else if (actionType === 'open-vercel') {
        setMarketplaceOpen(false);
        setVercelOpen(true);
      } else if (actionType === 'open-graph') {
        setMarketplaceOpen(false);
        setGraphOpen(true);
      } else if (actionType === 'open-export') {
        setMarketplaceOpen(false);
        setExportOpen(true);
      } else if (actionType === 'inject-tailwind') {
        const twPkg = CDN_CATALOG.find((p) => p.id === 'tailwindcss' || p.id === 'tailwind-cdn');
        if (twPkg) {
          const res = injectCdnPackageIntoFiles(files, activeFile, twPkg, { syncPackageJson: true });
          handleInjectCdnResult(res, twPkg);
        }
      }
    },
    [activeFile, files, handleFormat, handleInjectCdnResult, locale, showNotice]
  );

  const startSplitResize = useCallback(
    (dividerIdx, e) => {
      e.preventDefault();
      const container = splitContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const totalSize = splitDirection === 'horizontal' ? rect.width : rect.height;
      if (!totalSize) return;

      const count = editorGroups.length;
      const initialRatios =
        groupRatios && groupRatios.length === count
          ? [...groupRatios]
          : Array.from({ length: count }, () => 100 / count);

      const startPos = splitDirection === 'horizontal' ? e.clientX : e.clientY;
      const combined = initialRatios[dividerIdx] + initialRatios[dividerIdx + 1];
      const minPct = Math.min(20, combined / 2);

      const onMove = (ev) => {
        const curPos = splitDirection === 'horizontal' ? ev.clientX : ev.clientY;
        const deltaPct = ((curPos - startPos) / totalSize) * 100;
        const nextLeft = Math.min(combined - minPct, Math.max(minPct, initialRatios[dividerIdx] + deltaPct));
        const nextRight = combined - nextLeft;
        const updated = [...initialRatios];
        updated[dividerIdx] = nextLeft;
        updated[dividerIdx + 1] = nextRight;
        setGroupRatios(updated);
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [splitDirection, editorGroups.length, groupRatios]
  );

  const toggleExplorer = useCallback(() => {
    setFocusMode(false);
    const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
    setPrefs((p) => {
      const next = !p.showExplorer;
      return {
        ...p,
        showExplorer: next,
        ...(next && isPhone ? { showDock: false } : {}),
      };
    });
  }, []);

  const toggleDock = useCallback(() => {
    setFocusMode(false);
    const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
    setPrefs((p) => {
      const next = !p.showDock;
      return {
        ...p,
        showDock: next,
        ...(next && isPhone ? { showPreview: false, showExplorer: false } : {}),
      };
    });
  }, []);

  const togglePreview = useCallback(() => {
    setFocusMode(false);
    const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
    setPrefs((p) => {
      const next = !p.showPreview;
      return {
        ...p,
        showPreview: next,
        ...(next && isPhone ? { showDock: false } : {}),
      };
    });
  }, []);

  const handleReplSubmit = async (e) => {
    e.preventDefault();
    const expr = replInput.trim();
    if (!expr) return;
    setReplInput('');
    appendLog('info', `> ${expr}`);
    const wrapped = `try { const __res = (${expr}); if (__res !== undefined) console.log(typeof __res === 'object' ? JSON.stringify(__res) : __res); } catch { ${expr} }`;
    const res = await runWorker(wrapped);
    if (res.err) appendLog('error', explainRuntimeError(res.err, locale));
    else if (res.out) res.out.trimEnd().split('\n').forEach((l) => appendLog('output', l));
  };

  useEffect(() => {
    if (!hydrated) return;
    if (previewDoc && activeLang !== 'text') return;
    const timer = setTimeout(() => {
      syncPreviewSnapshot();
    }, 550);
    return () => clearTimeout(timer);
  }, [hydrated, previewDoc, activeLang, syncPreviewSnapshot]);

  useEffect(() => {
    if (!hydrated || typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('codelab-preview-sync');
    ch.onmessage = (ev) => {
      if (ev.data?.type === 'request-sync' && ev.data?.id === previewId) {
        syncPreviewSnapshot();
      }
    };
    return () => ch.close();
  }, [hydrated, previewId, syncPreviewSnapshot]);

  const paletteCommands = useMemo(() => {
    const isEn = locale === 'en';
    const cat = {
      editor: isEn ? 'Editor' : 'المحرر',
      view: isEn ? 'View' : 'العرض',
      files: isEn ? 'Files' : 'الملفات',
      run: isEn ? 'Run & Deploy' : 'التشغيل والنشر',
      tools: isEn ? 'Tools' : 'الأدوات',
    };
    return [
      { id: 'format', category: cat.editor, label: t('cmdFormat'), keywords: 'Format Code Format Document Prettier Beautify تنسيق الكود ترتيب', shortcut: 'Toolbar', action: handleFormat },
      {
        id: 'theme',
        category: cat.view,
        label: prefs.theme === 'dark' ? t('cmdLightTheme') : t('cmdDarkTheme'),
        keywords: 'Toggle Theme Dark Light Mode Switch Theme تبديل الثيم الوضع الليلي النهاري',
        shortcut: '',
        action: () => setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' })),
      },
      { id: 'quick-open', category: cat.files, label: t('cmdQuickOpen'), keywords: 'Search Files Find File Open File Quick Open Go to File بحث الملفات فتح ملف', shortcut: 'Ctrl+P', action: () => setQuickOpenOpen(true) },
      { id: 'find', category: cat.editor, label: t('cmdFind'), keywords: 'Find Replace Search in File بحث استبدال', shortcut: 'Ctrl+F', action: () => editorApiRef.current?.openFind() },
      { id: 'run', category: cat.run, label: t('cmdRun'), keywords: 'Run Code Execute Preview تشغيل تنفيذ', shortcut: 'Ctrl+Enter', action: () => doRun(false) },
      { id: 'focus', category: cat.view, label: focusMode ? t('cmdFocusExit') : t('cmdFocusEnter'), keywords: 'Focus Mode Zen Mode وضع التركيز', shortcut: 'Ctrl+Shift+F', action: () => setFocusMode((v) => !v) },
      { id: 'new-lang', category: cat.files, label: t('cmdNewLang'), keywords: 'New Language File Create Language اختيار لغة برمجة جديدة', shortcut: '', action: () => setLanguagesOpen(true) },
      { id: 'add-custom-lang', category: cat.tools, label: isEn ? 'Add Custom Language for Everyone' : 'إضافة لغة برمجة جديدة للجميع', keywords: 'Add Custom Language Create Language Dictionary Levels إضافة لغة مخصصة قاموس', shortcut: '', action: handleOpenAddCustomLang },
      { id: 'import-folder', category: cat.files, label: t('cmdImportFolder'), keywords: 'Import Folder Upload Directory استيراد مجلد', shortcut: '', action: () => folderInputRef.current?.click() },
      { id: 'import-zip', category: cat.files, label: t('cmdImportZip'), keywords: 'Import ZIP Archive Upload استيراد ملف مضغوط', shortcut: '', action: () => zipInputRef.current?.click() },
      { id: 'github-push', category: cat.run, label: t('cmdGithubPush'), keywords: 'GitHub Push Pull Sync Repo جيت هب', shortcut: '', action: () => setGithubOpen(true) },
      { id: 'vercel-deploy', category: cat.run, label: t('cmdVercelDeploy'), keywords: 'Vercel Deploy Publish Hosting فيرسل نشر', shortcut: '', action: () => setVercelOpen(true) },
      {
        id: 'embed-preview-url',
        category: cat.view,
        label: t('cmdEmbedPreviewUrl'),
        keywords: 'Embed URL Browser Preview فتح رابط معاينة',
        shortcut: '',
        action: () => {
          setPreviewPaneMode('embed');
          setPrefs((p) => (p.showPreview ? p : { ...p, showPreview: true }));
        },
      },
      { id: 'get-source', category: cat.tools, label: t('cmdGetSource'), keywords: 'Extract Source Code Fetch HTML CSS استخراج الكود المصدري', shortcut: '', action: () => openSourceExtractor(previewExternalUrl || '') },
      { id: 'save-local-project', category: cat.files, label: t('cmdSaveLocalProject'), keywords: 'Save Project Templates القوالب حفظ المشروع', shortcut: '', action: () => setTemplatesOpen(true) },
      { id: 'export-project', category: cat.files, label: t('cmdExportProject'), keywords: 'Export Download ZIP JSON تنزيل المشروع', shortcut: '', action: () => setExportOpen(true) },
      { id: 'json-backup', category: cat.files, label: isEn ? 'JSON Backup & Restore' : 'نسخ احتياطي واستعادة JSON', keywords: 'JSON Backup Export Import نسخ احتياطي', shortcut: '', action: () => setJsonBackupOpen(true) },
      {
        id: 'explorer',
        category: cat.view,
        label: prefs.showExplorer ? t('cmdHideExplorer') : t('cmdShowExplorer'),
        keywords: 'Toggle Explorer Sidebar Files Tree إظهار إخفاء الملفات',
        shortcut: 'Ctrl+B',
        action: toggleExplorer,
      },
      {
        id: 'terminal',
        category: cat.view,
        label: t('cmdOpenTerminal'),
        keywords: 'Open Terminal Console Shell الطرفية',
        shortcut: 'Ctrl+`',
        action: () => {
          setFocusMode(false);
          setDockTab('terminal');
          const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
          setPrefs((p) => ({
            ...p,
            showDock: true,
            ...(isPhone ? { showPreview: false, showExplorer: false } : {}),
          }));
        },
      },
      {
        id: 'dock',
        category: cat.view,
        label: prefs.showDock ? t('cmdHideDock') : t('cmdShowDock'),
        keywords: 'Toggle Bottom Dock Console Problems اللوحة السفلية',
        shortcut: 'Ctrl+J',
        action: toggleDock,
      },
      {
        id: 'preview',
        category: cat.view,
        label: prefs.showPreview ? t('cmdHidePreview') : t('cmdShowPreview'),
        keywords: 'Toggle Live Preview Output المعاينة الحية',
        shortcut: '',
        action: togglePreview,
      },
      {
        id: 'mobilebar',
        category: cat.editor,
        label: prefs.showMobileBar ? t('cmdHideMobileBar') : t('cmdShowMobileBar'),
        keywords: 'Toggle Mobile Code Bar شريط اختصارات الموبايل',
        shortcut: '',
        action: () => setPrefs((p) => ({ ...p, showMobileBar: !p.showMobileBar })),
      },
      {
        id: 'wrap',
        category: cat.editor,
        label: prefs.wordWrap ? t('cmdDisableWrap') : t('cmdEnableWrap'),
        keywords: 'Toggle Word Wrap التفاف الأسطر',
        shortcut: '',
        action: () => setPrefs((p) => ({ ...p, wordWrap: !p.wordWrap })),
      },
      {
        id: 'minimap',
        category: cat.editor,
        label: prefs.showMinimap !== false ? t('cmdHideMinimap') : t('cmdShowMinimap'),
        keywords: 'Toggle Minimap الخريطة المصغرة',
        shortcut: '',
        action: () => setPrefs((p) => ({ ...p, showMinimap: p.showMinimap === false })),
      },
      {
        id: 'switch-language',
        category: cat.view,
        label: t('cmdSwitchLanguage'),
        keywords: 'Switch Interface Language Arabic English تبديل لغة الواجهة',
        shortcut: '',
        action: handleToggleLocale,
      },
      {
        id: 'split-editor',
        category: cat.editor,
        label: t('cmdSplitEditor'),
        keywords: 'Split Editor Group تقسيم الشاشة',
        shortcut: 'Ctrl+\\',
        action: () => handleSplitGroup(activeGroupId),
      },
      ...(editorGroups.length > 1
        ? [
            {
              id: 'toggle-split-dir',
              category: cat.editor,
              label:
                splitDirection === 'horizontal'
                  ? t('cmdToggleSplitVertical')
                  : t('cmdToggleSplitHorizontal'),
              keywords: 'Split Direction Horizontal Vertical اتجاه التقسيم',
              shortcut: '',
              action: handleToggleSplitDirection,
            },
            {
              id: 'close-split-group',
              category: cat.editor,
              label: t('cmdCloseSplitGroup'),
              keywords: 'Close Split Group إغلاق المجموعة',
              shortcut: '',
              action: () => handleCloseGroup(activeGroupId),
            },
          ]
        : []),
      { id: 'open-marketplace', category: cat.tools, label: isEn ? 'Marketplace: Extensions & Color Themes' : 'متجر الإضافات والثيمات (VS Code)', keywords: 'Marketplace Extensions Themes متجر الإضافات', shortcut: 'Ctrl+Shift+X', action: () => openMarketplaceModal('extensions') },
      { id: 'marketplace-libraries', category: cat.tools, label: isEn ? 'External Libraries: 122+ (Google Fonts, Font Awesome, Icons & CDN)' : 'مكتبات خارجية +122: جوجل فونت، فونت أوسوم، الأيقونات وروابط CDN', keywords: 'Libraries CDN Google Fonts Icons مكتبات خارجية', shortcut: '', action: () => openMarketplaceModal('libraries') },
      { id: 'marketplace-packages', category: cat.tools, label: isEn ? 'Marketplace: Install npm / CDN Packages' : 'متجر الحزم: تثبيت مكتبات npm و CDN', keywords: 'Install npm CDN Packages حزم', shortcut: '', action: () => openMarketplaceModal('packages') },
      { id: 'marketplace-ai', category: cat.tools, label: isEn ? 'Marketplace: Configure 9 AI Provider Keys (incl. Copilot)' : 'متجر الإضافات: مفاتيح الذكاء الاصطناعي (9 نماذج بينها Copilot)', keywords: 'AI Keys Copilot مفاتيح الذكاء', shortcut: '', action: () => openMarketplaceModal('ai-keys') },
      { id: 'open-plugins', category: cat.tools, label: isEn ? 'Open Plugins & AI Center' : 'فتح مركز الإضافات والذكاء الاصطناعي', keywords: 'Plugins Center مركز الإضافات', shortcut: '', action: () => openPluginModal('ai-autofixer') },
      { id: 'plugin-autofix', category: cat.tools, label: isEn ? 'Plugin: AI Auto-Fixer (BYOK)' : 'إضافة: مُصلح الأخطاء بالذكاء الاصطناعي', keywords: 'AI Auto Fixer إصلاح الأخطاء', shortcut: '', action: () => openPluginModal('ai-autofixer') },
      { id: 'plugin-cdn', category: cat.tools, label: isEn ? 'Plugin: Quick CDN Package Manager' : 'إضافة: مدير الحزم السريع (CDN)', keywords: 'CDN Package Manager', shortcut: '', action: () => openPluginModal('cdn-manager') },
      { id: 'plugin-visualizer', category: cat.tools, label: isEn ? 'Plugin: Code Visualizer & Stepper' : 'إضافة: متتبع تنفيذ الكود خطوة بخطوة', keywords: 'Visualizer Stepper Debugger متتبع التنفيذ', shortcut: '', action: () => openPluginModal('code-visualizer') },
      { id: 'plugin-translator', category: cat.tools, label: isEn ? 'Plugin: Cross-Language Code Translator' : 'إضافة: مُحول الأكواد بين اللغات', keywords: 'Code Translator محول الأكواد', shortcut: '', action: () => openPluginModal('code-translator') },
      { id: 'plugin-pomodoro', category: cat.tools, label: isEn ? 'Plugin: Pomodoro & Coding Stats' : 'إضافة: مؤقت التركيز وإحصائياتك', keywords: 'Pomodoro Timer Stats مؤقت التركيز', shortcut: '', action: () => openPluginModal('pomodoro-stats') },
      { id: 'cloud-projects', category: cat.files, label: isEn ? 'Cloud Projects' : 'المشاريع السحابية', keywords: 'Cloud Projects Firebase المشاريع السحابية', shortcut: '', action: () => setCloudProjectsOpen(true) },
      { id: 'community-chat', category: cat.tools, label: isEn ? 'Community Chat & Messages' : 'محادثة المجتمع والرسائل', keywords: 'Community Chat Messages محادثة', shortcut: '', action: () => setChatOpen(true) },
      { id: 'live-collab', category: cat.tools, label: isEn ? 'Real-Time Collaboration' : 'التعاون المباشر والبرمجة الجماعية', keywords: 'Collaboration Live Share تعاون مباشر', shortcut: '', action: () => setCollabModalOpen(true) },
      { id: 'notifications', category: cat.tools, label: isEn ? 'Notifications Center' : 'مركز الإشعارات', keywords: 'Notifications Alerts إشعارات', shortcut: '', action: () => setNotificationsOpen(true) },
      { id: 'open-guide', category: cat.tools, label: t('cmdOpenGuide'), keywords: 'Guide Help Documentation دليل المحرر', shortcut: '', action: () => setGuideOpen(true) },
      {
        id: 'open-langref',
        category: cat.tools,
        label: t('navLangRef'),
        keywords: 'Language Dictionary Reference Encyclopedia قاموس اللغات',
        shortcut: '',
        action: () => {
          setLangRefRequestedTab('encyclopedia');
          setLangRefOpen(true);
        },
      },
      {
        id: 'open-levels',
        category: cat.tools,
        label: isEn ? 'Mastery Levels & Challenges' : 'المستويات والتحديات',
        keywords: 'Levels Mastery Challenges Quizzes المستويات',
        shortcut: '',
        action: () => {
          setLangRefRequestedTab('levels');
          setLangRefOpen(true);
        },
      },
      { id: 'dep-graph', category: cat.tools, label: isEn ? 'Dependency Graph' : 'خريطة اعتماديات المشروع', keywords: 'Dependency Graph Relations خريطة الملفات', shortcut: '', action: () => setGraphOpen(true) },
      { id: 'shortcuts', category: cat.tools, label: t('cmdShortcuts'), keywords: 'Keyboard Shortcuts الاختصارات', shortcut: '', action: () => setShortcutsOpen(true) },
      { id: 'review', category: cat.tools, label: t('cmdReview'), keywords: 'Problems Code Review Diagnostics المشكلات فحص الكود', shortcut: '', action: () => setReviewOpen(true) },
    ];
  }, [t, locale, openPluginModal, openMarketplaceModal, doRun, focusMode, handleFormat, handleOpenAddCustomLang, prefs.showExplorer, prefs.showDock, prefs.showPreview, prefs.showMobileBar, prefs.wordWrap, prefs.showMinimap, prefs.theme, toggleExplorer, toggleDock, togglePreview, handleToggleLocale, handleSplitGroup, handleToggleSplitDirection, handleCloseGroup, activeGroupId, editorGroups.length, splitDirection, setReviewOpen, setQuickOpenOpen, openSourceExtractor, previewExternalUrl, setLangRefOpen]);

  const typingFullMobile = isMobile && editorFocused;
  const showHeaderFull = !typingFullMobile && !focusMode;
  const showToolbar = !typingFullMobile && !focusMode;
  const showExplorerPane = prefs.showExplorer && !focusMode && !typingFullMobile;
  const showPreviewPane = prefs.showPreview && !focusMode && !typingFullMobile;
  const showDockPane = prefs.showDock && !focusMode && !typingFullMobile;

  const activePreviewHtml = useMemo(() => {
    if (previewDoc) return previewDoc;
    if (!showPreviewPane) return '';
    const loadingText = locale === 'en' ? 'Preparing live preview…' : 'جاري تجهيز المعاينة الحية…';
    return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f172a;color:#94a3b8;font-family:system-ui,sans-serif;font-size:13px}</style></head><body><div>${loadingText}</div></body></html>`;
  }, [previewDoc, showPreviewPane, locale, dir]);

  return (
    <I18nProvider locale={locale}>
    <div
      dir={dir}
      lang={locale}
      className="h-[100dvh] flex flex-col bg-white text-[#1e1e1e] dark:bg-[#1e1e1e] dark:text-[#cccccc] overflow-hidden"
      style={viewportHeight ? { height: `${viewportHeight}px` } : undefined}
    >
      {/* Distraction-free slim writing bar (mobile typing OR desktop focus mode) */}
      {(typingFullMobile || focusMode) && (
        <div className="h-10 shrink-0 flex items-center justify-between gap-2 px-3 border-b border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f3f3f3] dark:bg-[#252526]">
          <div className="flex items-center gap-2 min-w-0">
            <LanguageIcon lang={activeLang} size={17} />
            <span className="text-xs font-mono font-medium text-[#1e1e1e] dark:text-[#cccccc] truncate" dir="ltr">
              {activeFile || projectName}
            </span>
            <span className="hidden sm:inline text-[11px] text-[#717171] dark:text-[#858585] shrink-0">· {activeMeta.label}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {focusMode ? (
              <button
                type="button"
                onClick={() => setFocusMode(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#e4e4e4] dark:bg-[#3c3c3c] text-[#1e1e1e] dark:text-[#cccccc] hover:bg-[#d4d4d4] dark:hover:bg-[#4a4a4a]"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>{t('exitFocus')}</span>
              </button>
            ) : (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => editorApiRef.current?.blur()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-medium bg-[#e4e4e4] dark:bg-[#3c3c3c] text-[#1e1e1e] dark:text-[#cccccc]"
              >
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t('done')}</span>
              </button>
            )}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => doRun(false)}
              disabled={running}
              title={t('vscodeRun')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-sm text-xs font-medium bg-[#0e639c] hover:bg-[#1177bb] border border-[#005fb8]/60 text-white disabled:opacity-60 shadow-sm"
            >
              <Play className="w-3 h-3 fill-current text-white/90" />
              <span>{running ? t('runningShort') : t('run')}</span>
            </button>
          </div>
        </div>
      )}

      {/* VS Code Title Bar */}
      {showHeaderFull && (
      <header
        style={{ WebkitOverflowScrolling: 'touch' }}
        className="h-10 shrink-0 flex items-center justify-between gap-3 sm:gap-5 px-2.5 sm:px-4 border-b border-[#d4d4d4] dark:border-[#2b2b2b] bg-[#dddddd] dark:bg-[#323233] overflow-x-auto overflow-y-hidden touch-pan-x no-scrollbar overscroll-x-contain"
      >
        <div className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0">
          <img
            src="/codelab-logo.png"
            alt={t('brandName')}
            className="w-6 h-6 rounded-md object-cover shrink-0 shadow-sm ring-1 ring-white/10"
          />
          <span className="text-sm font-bold tracking-tight text-[#1e1e1e] dark:text-[#cccccc]">
            {t('brandName')}
          </span>
          <span className="hidden xl:inline text-[11px] font-mono text-[#616161] dark:text-[#8c8c8c]" dir="ltr">
            — {projectName}
          </span>
        </div>

        <nav className="flex items-center gap-2.5 sm:gap-4 text-xs font-medium text-[#333333] dark:text-[#cccccc] shrink-0">
          <button
            type="button"
            onClick={() => editorApiRef.current?.focus()}
            className="hidden lg:inline-block hover:text-[#000000] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t('navEditor')}
          </button>
          <button
            type="button"
            onClick={() => setLanguagesOpen(true)}
            className="hidden sm:inline-block hover:text-[#000000] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t('navLanguages')}
          </button>
          <button
            type="button"
            onClick={() => setTemplatesOpen(true)}
            className="hidden lg:inline-block hover:text-[#000000] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t('navTemplates')}
          </button>
          <button
            type="button"
            data-testid="header-langref-btn"
            onClick={() => {
              setLangRefRequestedTab('encyclopedia');
              setLangRefOpen(true);
            }}
            className="inline-flex items-center gap-1 hover:text-[#000000] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 text-emerald-700 dark:text-emerald-400 font-semibold"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{t('navLangRef')}</span>
          </button>
          <button
            type="button"
            data-testid="header-levels-btn"
            onClick={() => {
              setLangRefRequestedTab('levels');
              setLangRefOpen(true);
            }}
            className="inline-flex items-center gap-1 hover:text-[#000000] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 text-amber-700 dark:text-amber-400 font-semibold"
          >
            <Award className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Levels' : 'المستويات'}</span>
          </button>
          <button
            type="button"
            data-testid="header-guide-btn"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1 hover:text-[#000000] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 text-sky-700 dark:text-sky-400 font-semibold"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('navGuide')}</span>
          </button>
          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            className="hidden xl:inline-block hover:text-[#000000] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t('navShortcuts')}
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            data-testid="header-cloud-projects-btn"
            onClick={() => setCloudProjectsOpen(true)}
            title={locale === 'en' ? 'Cloud Projects & Publish' : 'المشاريع السحابية والنشر'}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-sm text-xs font-medium bg-slate-200/80 dark:bg-[#252526] hover:bg-slate-300/80 dark:hover:bg-[#3c3c3c] text-slate-800 dark:text-slate-200 border border-slate-300/70 dark:border-[#3c3c3c] transition-colors whitespace-nowrap shrink-0"
          >
            <Cloud className="w-3.5 h-3.5 text-sky-500" />
            <span className="hidden md:inline">{locale === 'en' ? 'Publish' : 'النشر'}</span>
          </button>

          <button
            type="button"
            data-testid="header-leaderboard-btn"
            onClick={() => setLeaderboardOpen(true)}
            title={locale === 'en' ? 'Programming Leaderboard' : 'لوحة المتصدرين'}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-sm text-xs font-medium bg-slate-200/80 dark:bg-[#252526] hover:bg-slate-300/80 dark:hover:bg-[#3c3c3c] text-slate-800 dark:text-slate-200 border border-slate-300/70 dark:border-[#3c3c3c] transition-colors whitespace-nowrap shrink-0"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden lg:inline">{locale === 'en' ? 'Top' : 'المتصدرين'}</span>
          </button>

          <button
            type="button"
            data-testid="header-chat-btn"
            onClick={() => {
              setChatInitialPeer(null);
              setChatOpen(true);
            }}
            title={locale === 'en' ? 'Community Chat & Jitsi Calls' : 'الدردشة والمكالمات (Jitsi)'}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-sm text-xs font-medium bg-slate-200/80 dark:bg-[#252526] hover:bg-slate-300/80 dark:hover:bg-[#3c3c3c] text-slate-800 dark:text-slate-200 border border-slate-300/70 dark:border-[#3c3c3c] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden sm:inline">{locale === 'en' ? 'Chat' : 'الشات'}</span>
          </button>

          <button
            type="button"
            data-testid="header-collab-btn"
            onClick={() => setCollabModalOpen(true)}
            title={locale === 'en' ? 'Real-Time Team Collaboration' : 'العمل الجماعي المباشر'}
            className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-sm text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              activeCollabSession
                ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200/80 dark:bg-[#252526] hover:bg-slate-300/80 dark:hover:bg-[#3c3c3c] text-slate-800 dark:text-slate-200 border-slate-300/70 dark:border-[#3c3c3c]'
            }`}
          >
            <Users className={`w-3.5 h-3.5 ${activeCollabSession ? 'text-emerald-400 animate-pulse' : 'text-violet-500'}`} />
            <span className="hidden sm:inline">{locale === 'en' ? 'Collab' : 'تعاون'}</span>
          </button>

          <button
            type="button"
            data-testid="header-notifications-btn"
            onClick={() => setNotificationsOpen(true)}
            title={locale === 'en' ? 'Notifications Center' : 'مركز الإشعارات'}
            className="relative inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-sm text-xs font-medium bg-slate-200/80 dark:bg-[#252526] hover:bg-slate-300/80 dark:hover:bg-[#3c3c3c] text-slate-800 dark:text-slate-200 border border-slate-300/70 dark:border-[#3c3c3c] transition-colors whitespace-nowrap shrink-0"
          >
            <Bell className={`w-3.5 h-3.5 ${unreadNotifCount > 0 ? 'text-sky-500' : 'text-slate-500 dark:text-slate-400'}`} />
            <span className="hidden xl:inline">{locale === 'en' ? 'Alerts' : 'الإشعارات'}</span>
            {unreadNotifCount > 0 && (
              <span
                data-testid="header-notifications-badge"
                className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none"
              >
                {unreadNotifCount > 99 ? '99+' : unreadNotifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-testid="header-user-btn"
            onClick={() => (currentUser ? setProfileModalOpen(true) : setAuthModalOpen(true))}
            title={currentUser ? currentUser.displayName : locale === 'en' ? 'Sign In / Sign Up' : 'تسجيل الدخول'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-slate-200/90 dark:bg-[#252526] hover:bg-slate-300 dark:hover:bg-[#3c3c3c] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-[#3c3c3c] transition-colors whitespace-nowrap shrink-0"
          >
            {currentUser ? (
              <>
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName}
                    className="w-4 h-4 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-3.5 h-3.5 text-sky-500" />
                )}
                <span className="max-w-[90px] truncate">{currentUser.displayName}</span>
                {(currentUser.isVerified || currentUser.isAdmin) && (
                  <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                )}
                <span className="hidden md:inline text-[10px] px-1 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400 font-bold">
                  L{currentUser.level || 1}
                </span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5 text-sky-500" />
                <span>{locale === 'en' ? 'Sign In' : 'دخول'}</span>
              </>
            )}
          </button>

          {currentUser?.isAdmin === true && (
            <button
              type="button"
              data-testid="header-admin-btn"
              onClick={() => setAdminModalOpen(true)}
              title={locale === 'en' ? 'Admin Control Center' : 'لوحة تحكم الأدمن'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 transition-colors whitespace-nowrap shrink-0"
            >
              <Shield className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="hidden sm:inline">{locale === 'en' ? 'Admin' : 'لوحة الأدمن'}</span>
            </button>
          )}

          <PWAInstallButton />
          <button
            type="button"
            onClick={() => doRun(false)}
            disabled={running}
            title={t('vscodeRun')}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 rounded-sm text-xs font-medium bg-[#0e639c] hover:bg-[#1177bb] border border-[#005fb8]/60 text-white disabled:opacity-60 transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current text-white/90" />
            <span>{running ? t('running') : t('run')}</span>
          </button>
        </div>
      </header>
      )}

      {/* Admin Warning Alert Banner (when an admin sends an official warning) */}
      {currentUser?.lastWarning?.id && currentUser.lastWarning.id !== dismissedWarningId && (
        <div
          data-testid="admin-warning-banner"
          className="shrink-0 flex items-center justify-between gap-3 px-3 sm:px-4 py-2 bg-amber-500/15 border-b border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="font-bold shrink-0">
              {locale === 'en' ? 'Admin Warning:' : 'تحذير من الإدارة:'}
            </span>
            <span className="truncate">{currentUser.lastWarning.reason}</span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedWarningId(currentUser.lastWarning.id)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Dismiss' : 'إخفاء'}</span>
          </button>
        </div>
      )}

      {/* Consolidated IDE Workspace Toolbar */}
      {showToolbar && (
      <div
        style={{ WebkitOverflowScrolling: 'touch' }}
        className="relative h-10 shrink-0 flex items-center justify-between gap-2 px-2.5 sm:px-3.5 border-b border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#ececec] dark:bg-[#252526] overflow-x-auto overflow-y-hidden sm:overflow-visible touch-pan-x no-scrollbar overscroll-x-contain"
      >
        <div
          style={{ WebkitOverflowScrolling: 'touch' }}
          className="flex items-center gap-1.5 shrink-0 sm:flex-1 sm:min-w-0 sm:overflow-x-auto touch-pan-x no-scrollbar"
        >
          {/* Group 1: Workspace Panels */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              title={t('filesPanelTitle')}
              onClick={toggleExplorer}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                prefs.showExplorer
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('filesPanel')}</span>
            </button>

            <button
              type="button"
              title={t('terminalPanelTitle')}
              onClick={() => {
                if (prefs.showDock && dockTab !== 'terminal') {
                  setDockTab('terminal');
                  return;
                }
                if (!prefs.showDock) setDockTab('terminal');
                toggleDock();
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                prefs.showDock
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('terminalPanel')}</span>
            </button>

            <button
              type="button"
              title={t('previewPanelTitle')}
              onClick={togglePreview}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                prefs.showPreview
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('previewPanel')}</span>
            </button>

            <button
              type="button"
              title={t('focusPanelTitle')}
              onClick={() => setFocusMode(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t('focusPanel')}</span>
            </button>
          </div>

          <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-0.5 shrink-0" />

          {/* Group 2: Project Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              title={t('newLangTitle')}
              onClick={() => setLanguagesOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t('newLangBtn')}</span>
            </button>

            <button
              type="button"
              title={t('importFolderTitle')}
              data-testid="toolbar-import-folder-btn"
              onClick={() => folderInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0"
            >
              <FolderInput className="w-3.5 h-3.5 text-sky-500" />
              <span className="hidden md:inline">{t('importFolderBtn')}</span>
            </button>

            <button
              type="button"
              title={t('importZipTitle')}
              onClick={() => zipInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0"
            >
              <FolderArchive className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden md:inline">{t('importZipBtn')}</span>
            </button>

            <button
              type="button"
              title={t('exportProjectTitle')}
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0"
            >
              <FolderDown className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t('exportProjectBtn')}</span>
            </button>

            <button
              type="button"
              data-testid="toolbar-webcontainer-btn"
              title={
                locale === 'en'
                  ? 'Run TypeScript & React modes in WebContainer (Node.js + Vite)'
                  : 'تشغيل أوضاع TypeScript و React عبر WebContainer (Node.js + Vite)'
              }
              onClick={() => setWebContainerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-sky-500/15 hover:text-sky-700 dark:hover:text-sky-300 whitespace-nowrap shrink-0 transition-colors"
            >
              <Cpu className="w-3.5 h-3.5 text-sky-500" />
              <span className="hidden md:inline">
                {locale === 'en' ? 'TS / React Runtime' : 'تشغيل TS / React'}
              </span>
            </button>

            <button
              type="button"
              data-testid="toolbar-github-btn"
              title={
                githubLink
                  ? t('githubLinkedTitle', githubLink.fullName, githubLink.branch, githubChanges.totalChanges)
                  : t('githubBtnTitle')
              }
              onClick={() => setGithubOpen(true)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors ${
                githubLink
                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 font-medium'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5 text-sky-500" />
              <span className="hidden md:inline">{t('githubBtn')}</span>
              {githubLink && githubChanges.totalChanges > 0 && (
                <span
                  data-testid="toolbar-github-badge"
                  className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-mono tabular-nums font-bold"
                >
                  {githubChanges.totalChanges}
                </span>
              )}
            </button>

            <button
              type="button"
              data-testid="toolbar-vercel-btn"
              title={
                vercelLink
                  ? t('vercelLinkedTitle', vercelLink.projectName)
                  : t('vercelBtnTitle')
              }
              onClick={() => setVercelOpen(true)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors ${
                vercelLink
                  ? 'bg-slate-900/10 dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <Triangle className="w-3 h-3 fill-current text-slate-900 dark:text-white" />
              <span className="hidden md:inline">{t('vercelBtn')}</span>
              {vercelLink && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              )}
            </button>

            <button
              type="button"
              data-testid="toolbar-source-fetch-btn"
              title={t('sourceBtnTitle')}
              onClick={() => openSourceExtractor(previewExternalUrl || '')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap shrink-0 transition-colors"
            >
              <FileCode2 className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden md:inline">{t('sourceBtn')}</span>
            </button>

          </div>

          <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-0.5 shrink-0" />

          {/* Group 3: Quick Code Tools */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              title={t('findTitle')}
              onClick={() => editorApiRef.current?.openFind()}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{t('findBtn')}</span>
            </button>

            <button
              type="button"
              title={t('formatTitle')}
              onClick={handleFormat}
              disabled={activeIsMedia}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{t('formatBtn')}</span>
            </button>

            <button
              type="button"
              title={t('splitScreenTitle')}
              onClick={() => handleSplitGroup(activeGroupId)}
              disabled={Object.keys(files).length === 0 || editorGroups.length >= MAX_EDITOR_GROUPS}
              className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 ${
                editorGroups.length > 1
                  ? 'bg-[#007acc]/15 text-[#005fb8] dark:text-[#4fc1ff] font-medium'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60'
              }`}
            >
              {splitDirection === 'vertical' ? (
                <Rows2 className="w-3.5 h-3.5" />
              ) : (
                <Columns2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden lg:inline">{t('splitScreenBtn')}</span>
            </button>

            <button
              type="button"
              data-testid="toolbar-marketplace-btn"
              title={locale === 'en' ? 'VS Code Extensions & npm/CDN Marketplace' : 'متجر الإضافات والحزم والسمات (VS Code Marketplace)'}
              onClick={() => openMarketplaceModal('extensions')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-500/15 whitespace-nowrap shrink-0 transition-colors"
            >
              <Blocks className="w-3.5 h-3.5 text-violet-500" />
              <span className="hidden md:inline">{locale === 'en' ? 'Marketplace' : 'المتجر'}</span>
            </button>

            <button
              type="button"
              data-testid="toolbar-installed-btn"
              title={locale === 'en' ? 'My Installed Extensions' : 'إضافاتي المثبتة'}
              onClick={() => openMarketplaceModal('installed')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 whitespace-nowrap shrink-0 transition-colors"
            >
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden lg:inline">{locale === 'en' ? 'Installed' : 'إضافاتي'}</span>
            </button>

            {hasAiExtInstalled && (
              <button
                type="button"
                data-testid="toolbar-copilot-btn"
                title={locale === 'en' ? 'Open GitHub Copilot & AI Assistant' : 'فتح مساعد GitHub Copilot والذكاء الاصطناعي'}
                onClick={() => setCopilotOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-violet-600/15 text-violet-700 dark:text-violet-300 border border-violet-500/35 hover:bg-violet-600 hover:text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                <span>Copilot</span>
              </button>
            )}

            <button
              type="button"
              data-testid="toolbar-plugins-btn"
              title={locale === 'en' ? 'Plugins & AI Assistants (BYOK)' : 'الإضافات والذكاء الاصطناعي'}
              onClick={() => openPluginModal('ai-autofixer')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-500/15 whitespace-nowrap shrink-0 transition-colors"
            >
              <Puzzle className="w-3.5 h-3.5 text-sky-500" />
              <span className="hidden md:inline">{locale === 'en' ? 'Plugins' : 'الإضافات'}</span>
            </button>

            <button
              type="button"
              data-testid="toolbar-extlibs-btn"
              title={locale === 'en' ? '122+ External Libraries (Google Fonts, Font Awesome, Icons & CDN)' : 'أكثر من 122 مكتبة خارجية (Google Fonts، Font Awesome، أيقونات، CDN)'}
              onClick={() => openMarketplaceModal('libraries')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 whitespace-nowrap shrink-0 transition-colors"
            >
              <Library className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden md:inline">{locale === 'en' ? '120+ Libs' : 'مكتبات +122'}</span>
            </button>

            <button
              type="button"
              data-testid="toolbar-cdn-btn"
              title={locale === 'en' ? 'npm & CDN Package Store' : 'متجر حزم npm و CDN'}
              onClick={() => openMarketplaceModal('packages')}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap shrink-0 transition-colors"
            >
              <PackagePlus className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden xl:inline">npm / CDN</span>
            </button>

            <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-0.5 shrink-0" />

            <button
              type="button"
              data-testid="toolbar-langref-btn"
              title={t('langRefActivityTitle')}
              onClick={() => {
                setLangRefRequestedTab('encyclopedia');
                setLangRefOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 whitespace-nowrap shrink-0 transition-colors"
            >
              <Languages className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t('navLangRef')}</span>
            </button>

            <button
              type="button"
              data-testid="toolbar-levels-btn"
              title={locale === 'en' ? 'Interactive Mastery Levels & Quizzes' : 'المستويات والتحديات التفاعلية'}
              onClick={() => {
                setLangRefRequestedTab('levels');
                setLangRefOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 whitespace-nowrap shrink-0 transition-colors"
            >
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>{locale === 'en' ? 'Levels' : 'المستويات'}</span>
            </button>

            <button
              type="button"
              data-testid="toolbar-guide-btn"
              title={t('guideActivityTitle')}
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 whitespace-nowrap shrink-0 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-500" />
              <span>{t('navGuide')}</span>
            </button>

            {pomodoroState.running && (
              <button
                type="button"
                onClick={() => openPluginModal('pomodoro-stats')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[11px] tabular-nums whitespace-nowrap shrink-0"
                title={locale === 'en' ? 'Pomodoro Timer' : 'مؤقت التركيز'}
              >
                <Clock className="w-3 h-3" />
                <span>{formatCountdownMmSs(pomodoroState.secondsLeft)}</span>
              </button>
            )}
          </div>
        </div>

        {/* Trailing Controls: Language Switcher + Editor Settings Popover + Theme Toggle */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="locale-toggle-btn"
            title={t('langSwitchTitle')}
            onClick={handleToggleLocale}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-sky-500" />
            <span>{t('langSwitchLabel')}</span>
          </button>

          <div className="relative" ref={settingsRef}>
            <button
              type="button"
              title={t('editorSettingsTitle')}
              onClick={() => setSettingsOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 ${
                settingsOpen
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('editorSettings')}</span>
            </button>

            {settingsOpen && (
              <div className="fixed top-16 end-3 z-50 w-[min(92vw,280px)] max-h-[75dvh] rounded-xl p-3.5 overflow-y-auto sm:overflow-visible sm:h-auto sm:max-h-none sm:inset-auto sm:absolute sm:end-0 sm:top-full sm:mt-2 sm:w-64 sm:p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-xl space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{t('editorSettings')}</span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      <LanguageIcon lang={activeLang} size={14} />
                      <span>{activeMeta.label}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(false)}
                      className="sm:hidden inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-500/10 text-rose-500 border border-rose-500/30 text-xs font-semibold"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{locale === 'en' ? 'Exit' : 'خروج'}</span>
                    </button>
                  </div>
                </div>

                {/* Interface Language */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{t('interfaceLanguage')}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleSetLocale('ar')}
                      className={`px-2 py-1 rounded-md text-xs transition-colors ${
                        locale === 'ar'
                          ? 'bg-sky-600 text-white font-semibold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {t('arabicLabel')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetLocale('en')}
                      className={`px-2 py-1 rounded-md text-xs transition-colors ${
                        locale === 'en'
                          ? 'bg-sky-600 text-white font-semibold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {t('englishLabel')}
                    </button>
                  </div>
                </div>

                {/* Font size */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{t('fontSize')}</span>
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-md overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, fontSize: Math.max(11, p.fontSize - 1) }))}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2.5 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {prefs.fontSize}px
                    </span>
                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, fontSize: Math.min(22, p.fontSize + 1) }))}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Tab size */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{t('tabSize')}</span>
                  <div className="flex items-center gap-1">
                    {[2, 4].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, tabSize: sz }))}
                        className={`px-2.5 py-1 rounded-md font-mono text-xs tabular-nums transition-colors ${
                          prefs.tabSize === sz
                            ? 'bg-sky-600 text-white font-semibold'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-1 pt-1 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, wordWrap: !p.wordWrap }))}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <WrapText className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t('wordWrap')}</span>
                    </span>
                    {prefs.wordWrap && <Check className="w-3.5 h-3.5 text-sky-500" />}
                  </button>

                  {hasWebFiles && (
                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, autoRun: !p.autoRun }))}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                    >
                      <span className="flex items-center gap-2">
                        <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                        <span>{t('autoRun')}</span>
                      </span>
                      {prefs.autoRun && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, showMinimap: p.showMinimap === false }))}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t('minimapSetting')}</span>
                    </span>
                    {prefs.showMinimap !== false && <Check className="w-3.5 h-3.5 text-sky-500" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, showMobileBar: !p.showMobileBar }))}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <Keyboard className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t('mobileBarSetting')}</span>
                    </span>
                    {prefs.showMobileBar && <Check className="w-3.5 h-3.5 text-sky-500" />}
                  </button>
                </div>

                {/* Secondary actions */}
                <div className="space-y-1 pt-1 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setPaletteOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <Command className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t('commandPalette')}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">Ctrl+K</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      handleDownloadActive();
                    }}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <Download className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t('downloadCurrentFile')}</span>
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            title={prefs.theme === 'dark' ? t('lightThemeTitle') : t('darkThemeTitle')}
            onClick={() => setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/60 shrink-0"
          >
            {prefs.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
      )}

      {/* Main VS Code IDE Workspace — fixed spatial layout: Activity Bar & Files on Left, Editor in Center, Preview on Right */}
      <div dir="ltr" data-testid="ide-workspace" className="relative flex-1 min-h-0 flex overflow-hidden">
        {/* VS Code Activity Bar */}
        {!typingFullMobile && !focusMode && (
          <aside
            aria-label={t('activityBarAria')}
            className="hidden md:flex w-11 shrink-0 flex-col items-center justify-between py-1.5 overflow-y-auto sidebar-scroll bg-[#2c2c2c] dark:bg-[#333333] text-[#858585] select-none border-e border-[#e5e5e5] dark:border-[#252526]"
          >
            <div className="flex flex-col items-center w-full gap-1">
              <button
                type="button"
                title={t('filesPanelTitle')}
                onClick={toggleExplorer}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  prefs.showExplorer ? 'text-white' : 'hover:text-white'
                }`}
              >
                {prefs.showExplorer && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <Files className="w-5 h-5" />
              </button>

              <button
                type="button"
                title={t('quickOpenTitle')}
                onClick={() => setQuickOpenOpen(true)}
                className="w-full h-10 flex items-center justify-center hover:text-white transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                type="button"
                title={t('chooseLangTitle')}
                onClick={() => setLanguagesOpen(true)}
                className="w-full h-10 flex items-center justify-center hover:text-white transition-colors"
              >
                <Languages className="w-5 h-5" />
              </button>

              <button
                type="button"
                title={t('templatesTitle')}
                onClick={() => setTemplatesOpen(true)}
                className="w-full h-10 flex items-center justify-center hover:text-white transition-colors"
              >
                <Layers className="w-5 h-5" />
              </button>

              <button
                type="button"
                title={t('integratedTerminalTitle')}
                onClick={() => {
                  if (prefs.showDock && dockTab !== 'terminal') {
                    setDockTab('terminal');
                    return;
                  }
                  setDockTab('terminal');
                  toggleDock();
                }}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  prefs.showDock ? 'text-white' : 'hover:text-white'
                }`}
              >
                {prefs.showDock && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <Terminal className="w-5 h-5" />
              </button>

              <button
                type="button"
                title={t('problemsReviewTitle')}
                onClick={() => setReviewOpen(true)}
                className="relative w-full h-10 flex items-center justify-center hover:text-white transition-colors"
              >
                <AlertTriangle className="w-5 h-5" />
                {problems.length > 0 && (
                  <span className="absolute top-1.5 end-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#007acc] text-white text-[10px] font-mono leading-4 text-center">
                    {problems.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                title={t('dependencyGraphBtn')}
                onClick={() => setGraphOpen(true)}
                className="relative w-full h-10 flex items-center justify-center hover:text-white transition-colors text-slate-400"
              >
                <GitCommit className="w-5 h-5" />
              </button>

              <button
                type="button"
                data-testid="activity-source-fetch-btn"
                title={t('sourceBtnTitle')}
                onClick={() => openSourceExtractor(previewExternalUrl || '')}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  sourceModalOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {sourceModalOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <FileCode2 className="w-5 h-5" />
              </button>

              <button
                type="button"
                data-testid="activity-github-btn"
                title={t('sourceControlTitle')}
                onClick={() => setGithubOpen(true)}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  githubOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {githubOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <GitBranch className="w-5 h-5" />
                {githubLink && githubChanges.totalChanges > 0 && (
                  <span
                    data-testid="activity-github-badge"
                    className="absolute top-1.5 end-1.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] font-mono leading-4 text-center"
                  >
                    {githubChanges.totalChanges}
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="activity-marketplace-btn"
                title={locale === 'en' ? 'Extensions & Packages Marketplace' : 'متجر الإضافات والحزم والسمات'}
                onClick={() => openMarketplaceModal('extensions')}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  marketplaceOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {marketplaceOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <Blocks className="w-5 h-5" />
              </button>

              {hasAiExtInstalled && (
                <button
                  type="button"
                  data-testid="activity-copilot-btn"
                  title={locale === 'en' ? 'GitHub Copilot Assistant' : 'مساعد GitHub Copilot'}
                  onClick={() => setCopilotOpen(true)}
                  className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                    copilotOpen ? 'text-violet-400' : 'text-violet-300/90 hover:text-white'
                  }`}
                >
                  {copilotOpen && (
                    <span className="absolute start-0 inset-y-1.5 w-0.5 bg-violet-400 rounded-e" />
                  )}
                  <Sparkles className="w-5 h-5" />
                </button>
              )}

              <button
                type="button"
                data-testid="activity-plugins-btn"
                title={locale === 'en' ? 'Plugins & AI Coach' : 'مركز الإضافات والذكاء الاصطناعي'}
                onClick={() => openPluginModal('ai-autofixer')}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  pluginsOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {pluginsOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <Puzzle className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center w-full gap-1">
              <button
                type="button"
                data-testid="activity-cloud-btn"
                title={locale === 'en' ? 'Cloud Projects & Publish' : 'المشاريع السحابية والنشر'}
                onClick={() => setCloudProjectsOpen(true)}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  cloudProjectsOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {cloudProjectsOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <Cloud className="w-5 h-5" />
              </button>
              <button
                type="button"
                data-testid="activity-leaderboard-btn"
                title={locale === 'en' ? 'Programming Leaderboard' : 'لوحة المتصدرين'}
                onClick={() => setLeaderboardOpen(true)}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  leaderboardOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {leaderboardOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <Trophy className="w-5 h-5" />
              </button>
              <button
                type="button"
                data-testid="activity-chat-btn"
                title={locale === 'en' ? 'Community Chat & Jitsi Calls' : 'الدردشة الجماعية والخاصة والمكالمات'}
                onClick={() => {
                  setChatInitialPeer(null);
                  setChatOpen(true);
                }}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  chatOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {chatOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <MessageCircle className="w-5 h-5" />
              </button>
              <button
                type="button"
                data-testid="activity-collab-btn"
                title={locale === 'en' ? 'Real-Time Team Collaboration' : 'العمل الجماعي المباشر'}
                onClick={() => setCollabModalOpen(true)}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  collabModalOpen || activeCollabSession ? 'text-emerald-400' : 'hover:text-white'
                }`}
              >
                {(collabModalOpen || activeCollabSession) && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-emerald-400 rounded-e" />
                )}
                <Users className="w-5 h-5" />
                {activeCollabSession && (
                  <span className="absolute top-2 end-2 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                )}
              </button>
              <button
                type="button"
                data-testid="activity-guide-btn"
                title={t('guideActivityTitle')}
                onClick={() => setGuideOpen(true)}
                className={`relative w-full h-9 flex items-center justify-center transition-colors ${
                  guideOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {guideOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <BookOpen className="w-5 h-5" />
              </button>
              <button
                type="button"
                data-testid="activity-langref-btn"
                title={t('langRefActivityTitle')}
                onClick={() => {
                  setLangRefRequestedTab('encyclopedia');
                  setLangRefOpen(true);
                }}
                className={`relative w-full h-9 flex items-center justify-center transition-colors ${
                  langRefOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {langRefOpen && (
                  <span className="absolute start-0 inset-y-1.5 w-0.5 bg-white rounded-e" />
                )}
                <Languages className="w-5 h-5" />
              </button>
              <button
                type="button"
                data-testid="activity-levels-btn"
                title={locale === 'en' ? 'Mastery Levels & Quizzes' : 'المستويات والتحديات'}
                onClick={() => {
                  setLangRefRequestedTab('levels');
                  setLangRefOpen(true);
                }}
                className={`relative w-full h-9 flex items-center justify-center transition-colors ${
                  langRefOpen && langRefRequestedTab === 'levels' ? 'text-amber-400' : 'hover:text-amber-300'
                }`}
              >
                <Award className="w-5 h-5" />
              </button>
              <button
                type="button"
                data-testid="activity-profile-btn"
                title={currentUser ? currentUser.displayName : locale === 'en' ? 'Account & Certificates' : 'الحساب والشهادات'}
                onClick={() => (currentUser ? setProfileModalOpen(true) : setAuthModalOpen(true))}
                className={`relative w-full h-10 flex items-center justify-center transition-colors ${
                  profileModalOpen || authModalOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                {currentUser?.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName}
                    className="w-5 h-5 rounded-full object-cover ring-1 ring-white/40"
                  />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </button>
              <button
                type="button"
                title={t('commandPaletteTitle')}
                onClick={() => setPaletteOpen(true)}
                className="w-full h-10 flex items-center justify-center hover:text-white transition-colors"
              >
                <Command className="w-5 h-5" />
              </button>
              <button
                type="button"
                title={t('activitySettingsTitle')}
                onClick={() => setSettingsOpen((v) => !v)}
                className={`w-full h-10 flex items-center justify-center transition-colors ${
                  settingsOpen ? 'text-white' : 'hover:text-white'
                }`}
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </aside>
        )}

        {/* File Explorer Sidebar (VS Code side drawer on mobile, docked sidebar on desktop) */}
        {showExplorerPane && (
          <>
            <div
              onClick={() => setPrefs((p) => ({ ...p, showExplorer: false }))}
              className="fixed inset-0 z-30 bg-slate-950/45 md:hidden"
            />
            <div className="fixed inset-y-0 start-0 z-40 w-[265px] max-w-[82vw] flex md:static md:z-auto md:w-auto shadow-2xl md:shadow-none">
              <FileExplorer
                files={files}
                activeFile={activeFile}
                projectName={projectName}
                gitStatusMap={githubLink ? githubChanges.statusMap : undefined}
                onCloseMobile={() => setPrefs((p) => ({ ...p, showExplorer: false }))}
                onRenameProject={handleRenameProject}
                onSelectFile={(p) => {
                  handleSelectFile(p);
                  if (typeof window !== 'undefined' && window.innerWidth < 768) {
                    setPrefs((prev) => ({ ...prev, showExplorer: false }));
                  }
                }}
                onOpenFileToSide={(p) => {
                  handleSplitGroup(activeGroupId, p);
                  if (typeof window !== 'undefined' && window.innerWidth < 768) {
                    setPrefs((prev) => ({ ...prev, showExplorer: false }));
                  }
                }}
                onCreateFile={handleCreateFile}
                onOpenLanguagePicker={() => setLanguagesOpen(true)}
                onRenameFile={handleRenameFile}
                onDuplicateFile={handleDuplicateFile}
                onDeleteFile={handleDeleteFile}
                onRenameFolder={handleRenameFolder}
                onDeleteFolder={handleDeleteFolder}
                onImportFiles={handleImportFiles}
                onImportError={showNotice}
                onExportWorkspace={() => setExportOpen(true)}
                onOpenJsonBackup={() => setJsonBackupOpen(true)}
                onSaveLocalTemplate={() => setTemplatesOpen(true)}
                onClearAllFiles={handleClearAllFiles}
                onOpenLocalFile={handleOpenLocalFile}
                onSaveLocalFile={handleSaveLocalFile}
              />
            </div>
          </>
        )}

        {/* Split Container for Center Editor/Dock + Live Preview (bottom split on mobile, right-side split on laptop/desktop) */}
        <div dir="ltr" className="flex-1 min-w-0 min-h-0 flex flex-col md:flex-row overflow-hidden">
        {/* Center Editor Groups (Split-Screen Ready) + Bottom Output/Console + Mobile Coding Bar */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden bg-white dark:bg-[#1e1e1e]">
          {activeCollabSession && (
            <div
              dir={dir}
              data-testid="live-collab-banner"
              className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-emerald-500/10 border-b border-emerald-500/30 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse shrink-0" />
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {locale === 'en' ? 'Live Collab:' : 'عمل جماعي مباشر:'}
                </span>
                <button
                  type="button"
                  dir="ltr"
                  onClick={() => {
                    const url =
                      typeof window !== 'undefined'
                        ? `${window.location.origin}/?collab=${activeCollabSession.id}`
                        : activeCollabSession.inviteCode;
                    navigator.clipboard?.writeText(url);
                    showNotice(locale === 'en' ? 'Invite link copied!' : 'تم نسخ رابط الدعوة!');
                  }}
                  title={locale === 'en' ? 'Copy invite link' : 'نسخ رابط الدعوة'}
                  className="px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-200 transition-colors"
                >
                  {activeCollabSession.inviteCode}
                </button>
                <span className="text-slate-600 dark:text-slate-300 truncate">
                  {otherCollabParticipants.length + 1}{' '}
                  {locale === 'en' ? 'online' : 'متصل الآن'}
                  {activeCollabSession.lastEditedByName
                    ? ` · ${locale === 'en' ? 'Last edit:' : 'آخر تعديل:'} ${activeCollabSession.lastEditedByName}${
                        activeCollabSession.lastEditedFile ? ` (${activeCollabSession.lastEditedFile})` : ''
                      }`
                    : ''}
                </span>

                {otherCollabParticipants.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {otherCollabParticipants.slice(0, 4).map((p) => (
                      <button
                        key={p.uid}
                        type="button"
                        onClick={() => handleJumpToCollaborator(p)}
                        title={
                          locale === 'en'
                            ? `Jump to ${p.displayName} (${p.activeFile || 'file'} Ln ${p.cursor?.line || 1})`
                            : `الانتقال إلى ${p.displayName} (${p.activeFile || 'ملف'} سطر ${p.cursor?.line || 1})`
                        }
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-semibold transition-colors ${
                          collabFollowUid === p.uid
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-100'
                            : 'border-slate-300/70 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: p.color }}
                          className={`w-2 h-2 rounded-full shrink-0 ${p.isTyping ? 'animate-pulse' : ''}`}
                        />
                        <span className="max-w-[72px] truncate">{p.displayName}</span>
                        {p.activeFile && (
                          <span dir="ltr" className="font-mono opacity-70 max-w-[70px] truncate">
                            {p.activeFile.split('/').pop()}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setCollabModalOpen(true)}
                  className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                >
                  {locale === 'en' ? 'Room & Call' : 'إدارة الغرفة والمكالمة'}
                </button>
                <button
                  type="button"
                  onClick={handleLeaveCollabSession}
                  className="px-2 py-0.5 rounded border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-[11px] font-semibold"
                >
                  {locale === 'en' ? 'Leave' : 'مغادرة'}
                </button>
              </div>
            </div>
          )}
          {activeCapstone && (
            <div
              data-testid="active-capstone-banner"
              className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-violet-500/10 border-b border-violet-500/30 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <FolderGit2 className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                <span className="font-bold text-violet-900 dark:text-violet-200 truncate">
                  {activeCapstone.title}
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {(activeCapstone.starterFiles || []).map((fn) => (
                    <button
                      key={fn}
                      type="button"
                      dir="ltr"
                      onClick={() => setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, fn))}
                      className={`px-1.5 py-0.5 rounded font-mono text-[10px] border transition-colors ${
                        activeFile === fn
                          ? 'bg-violet-600 text-white border-violet-500'
                          : 'bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-violet-400'
                      }`}
                    >
                      {fn}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="capstone-ide-preview-expected"
                  onClick={() => {
                    setCapstonePreviewMode('expected');
                    setPreviewPaneMode('live');
                    setPreviewExternalUrl('');
                    setEmbedError('');
                    setPreviewDoc(buildCapstoneExpectedPreviewHtml(activeCapstone, locale));
                    setPreviewRev((n) => n + 1);
                    setPrefs((p) => ({ ...p, showPreview: true }));
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                    capstonePreviewMode === 'expected'
                      ? 'bg-violet-600 text-white border-violet-500'
                      : 'bg-white/80 dark:bg-slate-900/80 text-violet-700 dark:text-violet-300 border-violet-400/50 hover:border-violet-500'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>{locale === 'en' ? 'Expected Result' : 'النتيجة المطلوبة'}</span>
                </button>
                <button
                  type="button"
                  data-testid="capstone-ide-preview-mine"
                  onClick={async () => {
                    setCapstonePreviewMode('mine');
                    setPreviewPaneMode('live');
                    setPreviewExternalUrl('');
                    setEmbedError('');
                    setPrefs((p) => ({ ...p, showPreview: true }));
                    const isUiCapstone =
                      activeCapstone.family === 'markup' ||
                      activeCapstone.family === 'style' ||
                      /\.(html?|jsx|tsx|vue|svelte|svg)$/i.test(activeFile);
                    if (isUiCapstone) {
                      doRun(false);
                    } else {
                      const doc = await buildCapstoneUserPreviewHtml(activeCapstone, files, locale);
                      setPreviewDoc(doc);
                      setPreviewRev((n) => n + 1);
                    }
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                    capstonePreviewMode === 'mine'
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white/80 dark:bg-slate-900/80 text-sky-700 dark:text-sky-300 border-sky-400/50 hover:border-sky-500'
                  }`}
                >
                  <Play className="w-3 h-3" />
                  <span>{locale === 'en' ? 'My Output Preview' : 'معاينة نتيجتي'}</span>
                </button>
                <button
                  type="button"
                  data-testid="submit-active-capstone-btn"
                  onClick={() => {
                    setLangRefRequestedTab('capstones');
                    setLangRefOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                >
                  <Send className="w-3 h-3" />
                  <span>{locale === 'en' ? 'Submit IDE Files' : 'تسليم وتقييم من المحرر'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCapstone(null);
                    setCapstonePreviewMode('auto');
                  }}
                  className="p-1 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  title={locale === 'en' ? 'Dismiss' : 'إغلاق الشريط'}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
          <div
            ref={splitContainerRef}
            dir="ltr"
            className={`flex-1 min-h-0 flex ${
              splitDirection === 'vertical' ? 'flex-col' : 'flex-row'
            } overflow-hidden`}
          >
            {editorGroups.map((group, idx) => {
              const hasCustomRatio =
                editorGroups.length > 1 &&
                groupRatios &&
                groupRatios.length === editorGroups.length;
              const paneStyle = hasCustomRatio
                ? { flex: `0 0 ${groupRatios[idx]}%` }
                : undefined;

              return (
                <div
                  key={group.id}
                  className="contents"
                >
                  <div
                    style={paneStyle}
                    className={`${
                      hasCustomRatio ? '' : 'flex-1'
                    } min-w-0 min-h-0 flex overflow-hidden`}
                  >
                    <EditorGroupPane
                      group={group}
                      groupIndex={idx}
                      totalGroups={editorGroups.length}
                      isFocusedGroup={group.id === activeGroup.id}
                      splitDirection={splitDirection}
                      files={files}
                      projectName={projectName}
                      theme={prefs.theme}
                      editorThemeId={editorThemeId}
                      installedExtensions={installedExtensions}
                      fontSize={prefs.fontSize}
                      tabSize={prefs.tabSize}
                      wordWrap={prefs.wordWrap}
                      showMinimap={prefs.showMinimap !== false}
                      typingFullMobile={typingFullMobile}
                      enableFlashcards={enabledPlugins['flashcards'] !== false}
                      onSaveFlashcard={handleSaveFlashcard}
                      onFocusGroup={setActiveGroupId}
                      onSelectTab={handleSelectTab}
                      onCloseTab={handleCloseTab}
                      onSplitGroup={(gid) => handleSplitGroup(gid)}
                      onToggleSplitDirection={handleToggleSplitDirection}
                      onCloseGroup={handleCloseGroup}
                      onMoveActiveTab={handleMoveActiveTab}
                      onFileChange={handleFileContentChange}
                      onCursorChange={handleEditorGroupCursorChange}
                      onEditorFocusChange={handleEditorGroupFocusChange}
                      onRegisterEditorApi={registerEditorApi}
                      onRunShortcut={() => doRun(false)}
                      onInsertIntoHtml={handleInsertIntoHtml}
                      onOpenQuickOpen={() => setQuickOpenOpen(true)}
                      onOpenLanguages={() => setLanguagesOpen(true)}
                      onOpenTemplates={() => setTemplatesOpen(true)}
                      onOpenZip={() => zipInputRef.current?.click()}
                      onOpenFolder={() => folderInputRef.current?.click()}
                      onSelectFirstFile={(gid) => {
                        const first = Object.keys(files)[0];
                        if (first) handleSelectFile(first, gid);
                      }}
                      collabParticipants={otherCollabParticipants}
                      onJumpToCollaborator={handleJumpToCollaborator}
                    />
                  </div>
                  {idx < editorGroups.length - 1 && (
                    <div
                      role="separator"
                      aria-orientation={splitDirection === 'vertical' ? 'horizontal' : 'vertical'}
                      aria-label={t('resizeSplitAria')}
                      onPointerDown={(e) => startSplitResize(idx, e)}
                      className={`shrink-0 transition-colors select-none z-10 ${
                        splitDirection === 'vertical'
                          ? 'h-1 w-full cursor-row-resize border-y border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f3f3f3] dark:bg-[#252526] hover:bg-[#007acc]'
                          : 'w-1 h-full cursor-col-resize border-x border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f3f3f3] dark:bg-[#252526] hover:bg-[#007acc]'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Terminal, Console & Problems Dock (VS Code bottom panel) */}
          {showDockPane && (
            <div
              dir={dir}
              data-testid="bottom-dock"
              className={`${
                dockExpanded
                  ? 'h-[60%] min-h-[200px] md:h-72 lg:h-96'
                  : 'h-[38%] min-h-[160px] max-h-[50%] md:h-44 lg:h-48'
              } shrink-0 flex flex-col border-t border-[#e5e5e5] dark:border-[#2b2b2b] bg-white dark:bg-[#1e1e1e] transition-[height] duration-150`}
            >
              <div className="h-10 md:h-8 shrink-0 flex items-center justify-between px-3 border-b border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f3f3f3] dark:bg-[#252526] overflow-x-auto">
                <div className="flex items-center gap-4 text-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => setDockTab('terminal')}
                    className={`h-8 flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      dockTab === 'terminal'
                        ? 'border-[#007acc] text-[#1e1e1e] dark:text-white font-semibold'
                        : 'border-transparent text-[#616161] dark:text-[#969696] hover:text-[#1e1e1e] dark:hover:text-white'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{t('terminalTab')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDockTab('console')}
                    className={`h-8 flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      dockTab === 'console'
                        ? 'border-sky-500 text-slate-900 dark:text-slate-100 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Command className="w-3.5 h-3.5" />
                    <span>{t('consoleTab')}</span>
                    {consoleLogs.length > 0 && (
                      <span className="font-mono tabular-nums text-[11px] text-slate-400">({consoleLogs.length})</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDockTab('problems')}
                    className={`h-8 flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      dockTab === 'problems'
                        ? 'border-sky-500 text-slate-900 dark:text-slate-100 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{t('problemsTab')}</span>
                    {problems.length > 0 && (
                      <span className="font-mono tabular-nums text-[11px] text-rose-600 dark:text-rose-400">
                        ({problems.length})
                      </span>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {dockTab === 'console' && (
                    <button
                      type="button"
                      title={t('clearLogTitle')}
                      aria-label={t('clearLogTitle')}
                      onClick={() => setConsoleLogs([])}
                      className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    title={dockExpanded ? t('shrinkDockTitle') : t('expandDockTitle')}
                    aria-label={dockExpanded ? t('shrinkDockTitle') : t('expandDockTitle')}
                    onClick={() => setDockExpanded((v) => !v)}
                    className="inline-flex p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    {dockExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    title={t('closeDockTitle')}
                    aria-label={t('closeDockTitle')}
                    onClick={() => setPrefs((p) => ({ ...p, showDock: false }))}
                    className="inline-flex items-center gap-1 px-2 py-1 md:p-1 rounded-md bg-rose-500/10 md:bg-transparent text-rose-500 md:text-slate-500 hover:bg-rose-500/20 md:hover:bg-slate-200 dark:md:hover:bg-slate-800 text-xs font-semibold"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span className="md:hidden">{locale === 'en' ? 'Exit' : 'خروج'}</span>
                  </button>
                </div>
              </div>

              {dockTab === 'terminal' ? (
                <IntegratedTerminal
                  projectName={projectName}
                  files={files}
                  activeFile={activeFile}
                  onUpdateFiles={handleUpdateFilesFromTerminal}
                  onOpenFile={handleOpenFileFromTerminal}
                  onRefreshPreview={handleRefreshPreviewFromTerminal}
                  onExportZip={handleDownloadZip}
                  entries={terminalEntries}
                  onSetEntries={setTerminalEntries}
                  cwd={terminalCwd}
                  onSetCwd={setTerminalCwd}
                  virtualDirs={terminalVirtualDirs}
                  onSetVirtualDirs={setTerminalVirtualDirs}
                  envVars={terminalEnvVars}
                  onSetEnvVars={setTerminalEnvVars}
                  history={terminalHistory}
                  onSetHistory={setTerminalHistory}
                />
              ) : dockTab === 'console' ? (
                <div className="flex-1 min-h-0 flex flex-col">
                  <div className="flex-1 overflow-auto p-2.5 space-y-1 font-mono text-xs" dir="ltr">
                    {consoleLogs.length === 0 ? (
                      <div className="text-slate-400 dark:text-slate-500">
                        {t('consoleReady')}
                      </div>
                    ) : (
                      consoleLogs.map((entry) => (
                        <div
                          key={entry.id}
                          className={`flex items-start gap-2.5 leading-5 ${
                            entry.level === 'error'
                              ? 'text-rose-600 dark:text-rose-400'
                              : entry.level === 'warn'
                                ? 'text-amber-600 dark:text-amber-400'
                                : entry.level === 'info'
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : 'text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          <span className="text-[10px] text-slate-400 tabular-nums shrink-0 pt-0.5">{entry.time}</span>
                          <pre className="whitespace-pre-wrap break-words font-mono m-0">{entry.text}</pre>
                        </div>
                      ))
                    )}
                  </div>
                  <form
                    onSubmit={handleReplSubmit}
                    dir="ltr"
                    className="h-8 shrink-0 flex items-center gap-2 px-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1120]"
                  >
                    <span className="font-mono text-xs text-sky-500">&gt;</span>
                    <input
                      value={replInput}
                      onChange={(e) => setReplInput(e.target.value)}
                      placeholder={t('replPlaceholder')}
                      className="flex-1 bg-transparent font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
                    />
                  </form>
                </div>
              ) : (
                <div className="flex-1 overflow-auto divide-y divide-slate-200 dark:divide-slate-800">
                  {problems.length === 0 ? (
                    <div className="text-xs text-slate-500 dark:text-slate-400 p-4">{t('noProblemsFound')}</div>
                  ) : (
                    problems.map((p, idx) => (
                      <div
                        key={`${p.file}-${p.line}-${idx}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          handleSelectFile(p.file);
                          setTimeout(() => editorApiRef.current?.jumpToLine(p.line), 60);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectFile(p.file);
                            setTimeout(() => editorApiRef.current?.jumpToLine(p.line), 60);
                          }
                        }}
                        className="w-full text-start px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/70 flex items-start justify-between gap-3 text-xs transition-colors cursor-pointer"
                      >
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <div className="text-rose-600 dark:text-rose-400 font-medium">{p.why}</div>
                          <div className="text-slate-500 dark:text-slate-400">{p.fix}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {enabledPlugins['ai-autofixer'] !== false && (
                            <button
                              type="button"
                              data-testid="problem-ai-fix-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectFile(p.file);
                                openPluginModal('ai-autofixer', {
                                  file: p.file,
                                  line: p.line,
                                  message: `${p.why}${p.fix ? ` — ${p.fix}` : ''}`,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold whitespace-nowrap shrink-0"
                            >
                              <Wand2 className="w-3 h-3" />
                              <span>{locale === 'en' ? 'AI Fix' : 'إصلاح بالذكاء الاصطناعي'}</span>
                            </button>
                          )}
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0" dir="ltr">
                            {p.file}:{p.line}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Mobile / Touch Coding Shortcut Bar right above the phone keyboard */}
          {showCodingBar && (
            <MobileCodeBar
              lang={activeLang}
              editorApiRef={editorApiRef}
              compact={typingFullMobile}
            />
          )}
        </div>

        {/* Live Browser Preview Pane (VS Code split panel; fullscreen only when maximized) */}
        {showPreviewPane && (
          <section
            dir={dir}
            data-testid="preview-pane"
            className={`${
              previewFullscreen
                ? 'fixed inset-0 z-50 bg-[#f3f3f3] dark:bg-[#1e1e1e]'
                : `h-[46%] min-h-[200px] max-h-[58%] w-full md:h-auto md:max-h-none border-t md:border-t-0 md:border-l border-[#e5e5e5] dark:border-[#2b2b2b] ${
                    editorGroups.length > 1 && splitDirection === 'horizontal'
                      ? 'md:w-[34%] lg:w-[32%] xl:w-[33%] md:max-w-[460px]'
                      : 'md:w-[40%] lg:w-[38%] xl:w-[40%] md:max-w-[560px]'
                  } bg-[#f3f3f3] dark:bg-[#252526]`
            } flex flex-col shrink-0`}
          >
            <div className="min-h-[36px] shrink-0 flex flex-wrap items-center justify-between gap-1.5 px-2.5 sm:px-3 py-1 border-b border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#ececec] dark:bg-[#252526]">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 min-w-0">
                <span className="font-semibold shrink-0">{t('livePreview')}</span>
                <span className="text-slate-400 hidden sm:inline">·</span>
                <span className="font-mono text-[11px] text-slate-500 truncate max-w-[100px] sm:max-w-[140px]" dir="ltr">
                  {previewExternalUrl || (lastExecResult ? activeFile : previewTarget) || activeFile}
                </span>
                {hmrActive && (
                  <span
                    data-testid="hmr-live-badge"
                    title={t('hmrUpdatedTitle')}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-semibold shrink-0"
                  >
                    <Zap className="w-2.5 h-2.5" />
                    {t('hmrUpdatedBadge')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <div className="inline-flex items-center rounded border border-[#dcdcdc] dark:border-[#3c3c3c] bg-white dark:bg-[#1e1e1e] p-0.5 me-1">
                  <button
                    type="button"
                    data-testid="preview-mode-live"
                    onClick={() => {
                      setPreviewPaneMode('live');
                      setPreviewExternalUrl('');
                      setEmbedError('');
                      setPreviewAddressInput(previewRoute || '/');
                    }}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                      previewPaneMode === 'live'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>{t('previewOutputTab')}</span>
                  </button>
                  {!activeIsMedia && !activeCapstone && (
                    <button
                      type="button"
                      data-testid="preview-mode-webcode"
                      onClick={() => {
                        setPreviewPaneMode('webcode');
                        setPreviewExternalUrl('');
                        setEmbedError('');
                        if (!compiledWebCode && !activeIsMedia && activeLang !== 'text') {
                          setCompiledWebCode(
                            transpileWorkspaceFileToWeb({
                              lang: activeLang,
                              code: activeCode,
                              files,
                              activeFile,
                              locale,
                            })
                          );
                        }
                      }}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                        previewPaneMode === 'webcode'
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Code2 className="w-3 h-3" />
                      <span>{t('previewWebCodeTab')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="preview-mode-embed"
                    title={t('embedUrlTitle')}
                    onClick={() => {
                      setPreviewPaneMode('embed');
                      setEmbedError('');
                      if (!embedUrlInput && (previewExternalUrl || vercelLink?.latestUrl)) {
                        setEmbedUrlInput(previewExternalUrl || vercelLink?.latestUrl || '');
                      }
                    }}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                      previewPaneMode === 'embed'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Link2 className="w-3 h-3" />
                    <span>{t('previewEmbedTab')}</span>
                  </button>
                </div>
                <button
                  type="button"
                  title={t('desktopViewport')}
                  onClick={() => setPreviewViewport('desktop')}
                  className={`hidden sm:inline-flex p-1.5 rounded ${
                    previewViewport === 'desktop'
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title={t('tabletViewport')}
                  onClick={() => setPreviewViewport('tablet')}
                  className={`hidden sm:inline-flex p-1.5 rounded ${
                    previewViewport === 'tablet'
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title={t('mobileViewport')}
                  onClick={() => setPreviewViewport('mobile')}
                  className={`hidden sm:inline-flex p-1.5 rounded ${
                    previewViewport === 'mobile'
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title={t('refreshPreview')}
                  onClick={() => {
                    if (previewPaneMode === 'embed' && previewExternalUrl) {
                      setPreviewRev((n) => n + 1);
                    } else {
                      doRun(false);
                    }
                  }}
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title={previewFullscreen ? t('minimizeTitle') : t('fullscreenTitle')}
                  onClick={() => setPreviewFullscreen((v) => !v)}
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {previewFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  title={t('closePreviewTitle')}
                  onClick={() => {
                    setPreviewFullscreen(false);
                    setPrefs((p) => ({ ...p, showPreview: false }));
                  }}
                  className="md:hidden inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{locale === 'en' ? 'Exit' : 'خروج'}</span>
                </button>
              </div>
            </div>

            {/* Embedded Simple Browser Address & Route Navigation Bar */}
            <div
              dir="ltr"
              className="h-9 shrink-0 flex items-center gap-1 px-2 border-b border-[#e5e5e5] dark:border-[#2b2b2b] bg-[#f8f9fa] dark:bg-[#1e1e1e]"
            >
              <button
                type="button"
                onClick={handlePreviewBack}
                disabled={previewNav.idx <= 0}
                title={t('navBackTitle')}
                data-testid="simple-browser-back"
                className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handlePreviewForward}
                disabled={previewNav.idx >= previewNav.entries.length - 1}
                title={t('navForwardTitle')}
                data-testid="simple-browser-forward"
                className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none shrink-0"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigatePreviewRoute('/')}
                title={t('navHomeTitle')}
                data-testid="simple-browser-home"
                className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 shrink-0"
              >
                <Home className="w-3.5 h-3.5" />
              </button>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigatePreviewRoute(previewAddressInput);
                }}
                className="flex-1 min-w-0 flex items-center gap-1 bg-white dark:bg-[#2a2a2d] border border-[#dcdcdc] dark:border-[#3c3c3c] focus-within:border-[#007acc] rounded px-2 h-6"
              >
                <Globe className="w-3 h-3 text-emerald-500 shrink-0" />
                <input
                  type="text"
                  value={previewAddressInput}
                  onChange={(e) => setPreviewAddressInput(e.target.value)}
                  placeholder={t('previewRoutePlaceholder')}
                  data-testid="simple-browser-input"
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  className="w-full min-w-0 bg-transparent text-[11px] font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
                />
                <button
                  type="submit"
                  title={t('goRouteTitle')}
                  data-testid="simple-browser-go"
                  className="text-slate-500 hover:text-sky-500 shrink-0"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </form>

              <button
                type="button"
                onPointerDown={() => {
                  if (!previewExternalUrl) syncPreviewSnapshot();
                }}
                onClick={async () => {
                  if (!previewExternalUrl) syncPreviewSnapshot();
                  const ok = await copyTextSafely(previewExternalUrl || localPreviewUrl);
                  if (ok) showNotice(t('previewUrlCopied'));
                }}
                title={t('copyPreviewLink')}
                className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 shrink-0"
              >
                <Copy className="w-3 h-3" />
              </button>
              <button
                type="button"
                data-testid="simple-browser-source-btn"
                onClick={() => openSourceExtractor(previewExternalUrl || (/^https?:\/\//i.test(previewAddressInput) ? previewAddressInput : ''))}
                title={t('sourceBtnTitle')}
                className="p-1 rounded text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15 shrink-0"
              >
                <FileCode2 className="w-3.5 h-3.5" />
              </button>
              <a
                href={previewExternalUrl || localPreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={() => syncPreviewSnapshot()}
                title={t('openLocalUrl')}
                data-testid="open-local-preview-btn"
                className="px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-medium shrink-0 inline-flex items-center gap-1 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                <span className="hidden xl:inline">{t('openLocalUrl')}</span>
              </a>
            </div>

            <div className="flex-1 min-h-0 p-2 sm:p-3 flex items-center justify-center overflow-auto sidebar-scroll bg-slate-200/70 dark:bg-[#090d16]">
              {(() => {
                const activeWebCode =
                  previewPaneMode === 'webcode' && !activeIsMedia && !activeCapstone && activeLang !== 'text'
                    ? compiledWebCode?.sourceFile === activeFile
                      ? compiledWebCode
                      : activeCode.length <= 200_000
                        ? transpileWorkspaceFileToWeb({ lang: activeLang, code: activeCode, files, activeFile, locale })
                        : { html: '', css: '', js: '// Compiling large file…', sourceFile: activeFile, targetBadge: '' }
                    : compiledWebCode;
                if (previewPaneMode === 'webcode' && activeWebCode && !activeIsMedia && !activeCapstone) {
                  return (
                    <div
                      data-testid="compiled-webcode-panel"
                      className="w-full h-full flex flex-col rounded-lg border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100 overflow-hidden shadow-sm"
                    >
                      <div className="h-9 shrink-0 flex items-center justify-between gap-2 px-3 border-b border-slate-800 bg-[#161b22]">
                        <div className="flex items-center gap-1" dir="ltr">
                          {['html', 'css', 'js'].map((tabKey) => (
                            <button
                              key={tabKey}
                              type="button"
                              data-testid={`webcode-tab-${tabKey}`}
                              onClick={() => setWebCodeLangTab(tabKey)}
                              className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase transition-colors ${
                                webCodeLangTab === tabKey
                                  ? 'bg-sky-600 text-white font-semibold'
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                              }`}
                            >
                              {tabKey}
                            </button>
                          ))}
                          {activeWebCode.targetBadge && (
                            <span className="ms-2 text-[10px] font-mono text-sky-400 truncate max-w-[160px]">
                              {activeWebCode.targetBadge}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          data-testid="copy-webcode-btn"
                          onClick={async () => {
                            const txt = activeWebCode[webCodeLangTab] || '';
                            const ok = await copyTextSafely(txt);
                            if (ok) showNotice(t('webCodeCopied'));
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{t('copyWebCode')}</span>
                        </button>
                      </div>
                      <pre
                        dir="ltr"
                        data-testid="compiled-webcode-pre"
                        className="flex-1 min-h-0 m-0 p-3 overflow-auto font-mono text-xs leading-relaxed text-slate-200 whitespace-pre-wrap"
                      >
                        {activeWebCode[webCodeLangTab]?.trim() || t('noCompiledCodeNotice')}
                      </pre>
                    </div>
                  );
                }
                return null;
              })() || (
                (() => {
                  const safeExternalUrl = previewExternalUrl ? sanitizeEmbedUrl(previewExternalUrl) : '';
                  const safeVercelUrl = vercelLink?.latestUrl ? sanitizeEmbedUrl(vercelLink.latestUrl) : '';
                  let isSameOriginEmbed = true;
                  if (safeExternalUrl && previewOrigin) {
                    try {
                      isSameOriginEmbed = new URL(safeExternalUrl).origin === previewOrigin;
                    } catch {
                      isSameOriginEmbed = true;
                    }
                  }
                  const externalSandbox = isSameOriginEmbed
                    ? 'allow-scripts allow-forms allow-popups'
                    : 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation';

                  if (previewPaneMode === 'embed') {
                    return (
                      <div className="w-full h-full flex flex-col gap-2 min-h-0">
                        <div className="shrink-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161b22] p-2 space-y-1.5 shadow-sm">
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              embedUrlInPreview(embedUrlInput);
                            }}
                            className="flex flex-wrap items-center gap-1.5"
                          >
                            <div className="flex-1 min-w-[180px] flex items-center gap-1.5 px-2.5 h-8 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d1117] focus-within:border-emerald-500">
                              <Link2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <input
                                type="text"
                                dir="ltr"
                                value={embedUrlInput}
                                onChange={(e) => {
                                  setEmbedUrlInput(e.target.value);
                                  if (embedError) setEmbedError('');
                                }}
                                placeholder={t('embedUrlPlaceholder')}
                                data-testid="embed-url-input"
                                className="w-full min-w-0 bg-transparent text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none"
                              />
                            </div>
                            <button
                              type="submit"
                              data-testid="embed-url-submit"
                              className="px-3 h-8 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0 transition-colors"
                            >
                              {t('embedUrlBtn')}
                            </button>
                            <button
                              type="button"
                              data-testid="embed-get-source-btn"
                              onClick={() => openSourceExtractor(embedUrlInput || safeExternalUrl || '')}
                              title={t('sourceBtnTitle')}
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shrink-0 transition-colors"
                            >
                              <FileCode2 className="w-3.5 h-3.5" />
                              <span>{t('sourceGetFromEmbedBtn')}</span>
                            </button>
                            {safeVercelUrl && (
                              <button
                                type="button"
                                onClick={() => embedUrlInPreview(safeVercelUrl)}
                                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-[11px] font-semibold shrink-0"
                              >
                                <Triangle className="w-3 h-3 fill-current" />
                                <span>{t('embedUseVercelUrl')}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setPreviewPaneMode('live');
                                setPreviewExternalUrl('');
                                setEmbedError('');
                                setPreviewAddressInput(previewRoute || '/');
                              }}
                              className="px-2.5 h-8 rounded-md border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                            >
                              {t('embedBackToCodeBtn')}
                            </button>
                          </form>
                          {embedError ? (
                            <p className="text-[11px] text-rose-600 dark:text-rose-400">{embedError}</p>
                          ) : (
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">{t('embedOpenTabHint')}</span>
                              {safeExternalUrl && (
                                <a
                                  href={safeExternalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline shrink-0 font-medium"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>{t('vercelOpenLiveSite')}</span>
                                </a>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-h-0 flex items-center justify-center">
                          {safeExternalUrl ? (
                            <iframe
                              ref={previewIframeRef}
                              key={`embed-${previewRev}-${safeExternalUrl}`}
                              title={t('previewEmbedTab')}
                              referrerPolicy="no-referrer"
                              sandbox={externalSandbox}
                              src={safeExternalUrl}
                              className="h-full bg-white rounded-lg border border-slate-300 dark:border-slate-700 shadow-sm transition-all"
                              style={{
                                width:
                                  previewViewport === 'mobile'
                                    ? '375px'
                                    : previewViewport === 'tablet'
                                      ? '768px'
                                      : '100%',
                                maxWidth: '100%',
                              }}
                            />
                          ) : (
                            <div className="w-full h-full rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-[#0f172a]/70 flex flex-col items-center justify-center p-6 text-center gap-2.5">
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                <Link2 className="w-5 h-5" />
                              </div>
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                                {t('embedUrlTitle')}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm">
                                {t('embedUrlPlaceholder')}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <iframe
                      ref={previewIframeRef}
                      key={safeExternalUrl ? `ext-${previewRev}-${safeExternalUrl}` : previewRev}
                      title={t('livePreview')}
                      referrerPolicy="no-referrer"
                      sandbox={safeExternalUrl ? externalSandbox : 'allow-scripts allow-modals allow-forms allow-popups'}
                      {...(safeExternalUrl ? { src: safeExternalUrl } : { srcDoc: activePreviewHtml })}
                      className="h-full bg-white rounded-lg border border-slate-300 dark:border-slate-700 shadow-sm transition-all"
                      style={{
                        width:
                          previewViewport === 'mobile'
                            ? '375px'
                            : previewViewport === 'tablet'
                              ? '768px'
                              : '100%',
                        maxWidth: '100%',
                      }}
                    />
                  );
                })()
              )}
            </div>
          </section>
        )}
        </div>
      </div>

      {/* Authentic VS Code Blue Status Bar */}
      {!typingFullMobile && !focusMode && (
        <footer
          dir="ltr"
          className="h-6 shrink-0 flex items-center justify-between px-3 bg-[#007acc] text-[11px] font-mono tabular-nums text-white select-none"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              data-testid="statusbar-github-btn"
              title={t('githubStatusTitle')}
              onClick={() => setGithubOpen(true)}
              className="inline-flex items-center gap-1 hover:bg-white/15 px-1.5 py-0.5 rounded-sm transition-colors max-w-[320px] truncate shrink-0"
            >
              <GitBranch className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {githubLink ? `${githubLink.fullName} (${githubLink.branch})` : t('githubBtn')}
              </span>
              {githubLink && githubChanges.totalChanges > 0 && (
                <span
                  dir={dir}
                  data-testid="statusbar-github-changes"
                  className="px-1 rounded bg-white/20 text-[10px] font-semibold shrink-0"
                >
                  {t('changesBadge', githubChanges.totalChanges)}
                </span>
              )}
            </button>
            <span className="opacity-60">|</span>
            <span className="truncate">
              Ln {cursor.line}, Col {cursor.col}
              {cursor.selected > 0 ? t('selectedSuffix', cursor.selected) : ''}
            </span>
            <span className="hidden sm:inline opacity-60">|</span>
            <span className="hidden sm:inline">{t('spacesLabel', prefs.tabSize)}</span>
            <span className="hidden md:inline opacity-60">|</span>
            <span className="hidden md:inline">UTF-8</span>
            <span className="opacity-60">|</span>
            <span className="truncate font-semibold">{activeMeta.label}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-[11px] font-sans opacity-95" dir={dir}>
              {t('designedBy')}{' '}
              <a
                href="https://mahmoud-smoky.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-2 hover:text-white/80"
              >
                {t('devName')}
              </a>
            </span>
            <span className="hidden sm:inline opacity-60">|</span>
            {hasAiExtInstalled && (
              <>
                <button
                  type="button"
                  data-testid="statusbar-copilot-btn"
                  onClick={() => setCopilotOpen(true)}
                  title={locale === 'en' ? 'Open GitHub Copilot Assistant' : 'فتح مساعد GitHub Copilot'}
                  className="inline-flex items-center gap-1 hover:bg-white/15 px-1.5 py-0.5 rounded-sm transition-colors font-semibold"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Copilot</span>
                </button>
                <span className="opacity-60">|</span>
              </>
            )}
            <button
              type="button"
              onClick={() => openMarketplaceModal('extensions')}
              title={locale === 'en' ? 'Change Editor Color Theme' : 'تغيير ثيم ألوان المحرر'}
              className="hidden md:inline-flex items-center gap-1 hover:bg-white/15 px-1.5 py-0.5 rounded-sm transition-colors"
            >
              <Palette className="w-3 h-3" />
              <span>{EDITOR_THEMES[editorThemeId]?.name || 'Default+'}</span>
            </button>
            <span className="hidden md:inline opacity-60">|</span>
            <span className="hidden sm:inline opacity-90">IndexedDB</span>
            <span className="hidden sm:inline opacity-60">|</span>
            <button
              type="button"
              title={t('problemsStatusTitle')}
              dir={dir}
              onClick={() => {
                setReviewOpen(true);
              }}
              className="hover:bg-white/15 px-1.5 py-0.5 rounded-sm transition-colors"
            >
              {problems.length > 0 ? t('problemsCount', problems.length) : t('noProblemsStatus')}
            </button>
          </div>
        </footer>
      )}

      <OfflineIndicator />

      {/* Non-intrusive floating toast notification */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-10 end-4 z-50 px-3.5 py-2 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium pointer-events-none"
        >
          {notice}
        </div>
      )}

      {/* Modals & Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => {
          setPaletteOpen(false);
          setPaletteInitialQuery('');
        }}
        files={files}
        onSelectFile={handleSelectFile}
        commands={paletteCommands}
        initialQuery={paletteInitialQuery}
      />
      <LanguagesModal
        open={languagesOpen}
        onClose={() => setLanguagesOpen(false)}
        onCreateLanguageFile={handleCreateLanguageFile}
        customLanguages={customLanguages}
        currentUser={currentUser}
        onOpenAddCustomLang={handleOpenAddCustomLang}
        onEditCustomLang={handleEditCustomLang}
        onDeleteCustomLang={handleDeleteCustomLang}
      />
      <ExportProjectModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        projectName={projectName}
        onRenameProject={handleRenameProject}
        fileCount={Object.keys(files).length}
        onDownloadZip={handleDownloadZip}
        onDownloadJson={handleDownloadJson}
        onSaveLocalProject={(name) => handleSaveLocalProjectTemplate({ name })}
      />
      <TemplatesModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onLoadTemplate={handleLoadTemplate}
        savedProjects={mergedSavedProjects}
        currentProjectName={projectName}
        currentFiles={files}
        activeFile={activeFile}
        onSaveProjectTemplate={handleSaveLocalProjectTemplate}
        onDeleteSavedProject={handleDeleteLocalProjectTemplate}
      />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <CodeReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        files={files}
        onSelectFile={(path, line) => {
          handleSelectFile(path);
          if (line) setTimeout(() => editorApiRef.current?.jumpToLine(line), 60);
        }}
      />
      <DependencyGraphModal
        open={graphOpen}
        onClose={() => setGraphOpen(false)}
        files={files}
        onSelectFile={handleSelectFile}
      />
      <QuickOpenModal open={quickOpenOpen} onClose={() => setQuickOpenOpen(false)} files={files} onSelectFile={handleSelectFile} />
      <GuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        langCount={getAllLanguageOptions().length}
        onTriggerAction={(actionId) => {
          switch (actionId) {
            case 'toggle-explorer':
              toggleExplorer();
              break;
            case 'toggle-preview':
              togglePreview();
              break;
            case 'open-quick-open':
              setQuickOpenOpen(true);
              break;
            case 'open-templates':
              setTemplatesOpen(true);
              break;
            case 'split-editor':
              handleSplitGroup(activeGroupId);
              break;
            case 'open-palette':
              setPaletteOpen(true);
              break;
            case 'open-languages':
              setLanguagesOpen(true);
              break;
            case 'open-embed':
              setPreviewPaneMode('embed');
              setPrefs((p) => (p.showPreview ? p : { ...p, showPreview: true }));
              break;
            case 'open-source-fetch':
              openSourceExtractor(previewExternalUrl || '');
              break;
            case 'open-terminal':
              setFocusMode(false);
              setDockTab('terminal');
              setPrefs((p) => ({ ...p, showDock: true }));
              break;
            case 'open-review':
              setReviewOpen(true);
              break;
            case 'open-graph':
              setGraphOpen(true);
              break;
            case 'open-github':
              setGithubOpen(true);
              break;
            case 'open-vercel':
              setVercelOpen(true);
              break;
            case 'open-shortcuts':
              setShortcutsOpen(true);
              break;
            case 'open-export':
              setExportOpen(true);
              break;
            case 'open-marketplace':
              openMarketplaceModal('extensions');
              break;
            case 'open-marketplace-libraries':
              openMarketplaceModal('libraries');
              break;
            case 'open-marketplace-packages':
              openMarketplaceModal('packages');
              break;
            case 'open-marketplace-ai':
              openMarketplaceModal('ai-keys');
              break;
            case 'open-plugins':
              openPluginModal('ai-autofixer');
              break;
            case 'open-levels':
              setLangRefRequestedTab('levels');
              setLangRefOpen(true);
              break;
            case 'open-projects':
              setLangRefRequestedTab('capstones');
              setLangRefOpen(true);
              break;
            case 'open-w3book':
              setLangRefRequestedTab('book');
              setLangRefOpen(true);
              break;
            default:
              break;
          }
        }}
      />
      <LanguageReferenceModal
        open={langRefOpen}
        onClose={() => {
          setLangRefOpen(false);
          setLangRefRequestedTab(null);
        }}
        initialLangId={activeCapstone?.langId || activeLang}
        workspaceFiles={files}
        requestedTab={langRefRequestedTab}
        currentUser={currentUser}
        customLanguages={customLanguages}
        onOpenAddCustomLang={handleOpenAddCustomLang}
        onEditCustomLang={handleEditCustomLang}
        onOpenLeaderboard={() => setLeaderboardOpen(true)}
        onCertificateIssued={(cert) => setActiveCertificate(cert)}
        onInsertCodeIntoEditor={(code) => {
          if (!activeFile) return;
          setFiles((prev) => ({ ...prev, [activeFile]: code }));
          showNotice(t('insertedIntoHtmlNotice', activeFile));
        }}
        onStartCapstoneProject={handleStartCapstoneProject}
      />
      <AddCustomLanguageModal
        open={addLangModalOpen}
        onClose={() => {
          setAddLangModalOpen(false);
          setEditingCustomLang(null);
        }}
        initialLang={editingCustomLang}
        currentUser={currentUser}
        onSaved={(saved) => {
          const reg = setCustomLanguagesRegistry(loadCachedCustomLanguages());
          setCustomLanguages([...reg]);
          showNotice(
            locale === 'en'
              ? `Published "${saved?.label}" to the Languages list for everyone!`
              : `تم حفظ ونشر لغة "${saved?.label}" في قائمة اللغات للجميع بنجاح!`
          );
        }}
        onDeleted={() => {
          const reg = setCustomLanguagesRegistry(loadCachedCustomLanguages());
          setCustomLanguages([...reg]);
          showNotice(
            locale === 'en' ? 'Custom language removed.' : 'تم حذف اللغة المخصصة بنجاح.'
          );
        }}
      />
      <JsonBackupModal
        open={jsonBackupOpen}
        onClose={() => setJsonBackupOpen(false)}
        projectName={projectName}
        files={files}
        onImportJsonProject={(importedFiles, importedName) => {
          if (importedFiles && typeof importedFiles === 'object') {
            setFiles(importedFiles);
            if (importedName) {
              setProjectName(importedName);
              saveProjectName(importedName);
            }
            const firstKey = Object.keys(importedFiles)[0];
            if (firstKey) {
              setEditorGroups(createInitialGroups([firstKey], firstKey).groups);
              setActiveGroupId('group-1');
            }
            showNotice(t('jsonImportedNotice'));
          }
        }}
        onShowNotice={showNotice}
      />
      <SourceCodeModal
        open={sourceModalOpen}
        onClose={() => setSourceModalOpen(false)}
        initialUrl={sourcePrefillUrl}
        onImportFilesToEditor={handleImportExtractedSource}
        onEmbedUrl={(url) => embedUrlInPreview(url)}
      />
      <GitHubPushModal
        open={githubOpen}
        onClose={() => setGithubOpen(false)}
        projectName={projectName}
        files={files}
        githubUser={githubUser}
        githubSessionToken={githubSessionToken}
        githubLink={githubLink}
        changes={githubChanges}
        onConnectGitHub={handleConnectGitHub}
        onDisconnectGitHub={handleDisconnectGitHub}
        onSessionExpired={() => {
          setGithubSessionToken(null);
          setGithubUser(null);
        }}
        onConnectSuccess={(token, user) => {
          setGithubSessionToken(token);
          setGithubUser(user);
          showNotice(t('tokenConnectedNotice', user?.login));
        }}
        onLinkRepository={handleLinkRepository}
        onPullRepository={handlePullRepository}
        onUnlinkRepository={handleUnlinkRepository}
        onChangeLinkedBranch={handleChangeLinkedBranch}
        onPushSuccess={handleGitHubPushSuccess}
      />
      <VercelDeployModal
        open={vercelOpen}
        onClose={() => setVercelOpen(false)}
        projectName={projectName}
        files={files}
        vercelUser={vercelUser}
        vercelTeams={vercelTeams}
        vercelSessionToken={vercelSessionToken}
        vercelLink={vercelLink}
        onDisconnectVercel={handleDisconnectVercel}
        onSessionExpired={() => {
          setVercelSessionToken(null);
          setVercelUser(null);
          setVercelTeams([]);
        }}
        onConnectSuccess={(token, user, teams) => {
          setVercelSessionToken(token);
          setVercelUser(user);
          setVercelTeams(Array.isArray(teams) ? teams : []);
          showNotice(t('vercelConnectedNotice', user?.username || 'vercel'));
        }}
        onLinkProject={handleLinkVercelProject}
        onUnlinkProject={handleUnlinkVercelProject}
        onDeploySuccess={handleVercelDeploySuccess}
        onPrepareStaticHtml={handlePrepareStaticHtml}
        onEmbedUrl={(url) => {
          if (embedUrlInPreview(url)) {
            setVercelOpen(false);
          }
        }}
      />
      <PluginsHubModal
        open={pluginsOpen}
        onClose={() => setPluginsOpen(false)}
        initialPluginId={activePluginTab}
        initialErrorContext={pluginErrorCtx}
        locale={locale}
        files={files}
        activeFile={activeFile}
        activeLang={activeLang}
        activeCode={activeCode}
        problems={problems}
        enabledPlugins={enabledPlugins}
        onTogglePlugin={handleTogglePlugin}
        onApplyFileCode={handleApplyPluginFileCode}
        onInsertBelowLine={handleInsertBelowLineFromPlugin}
        onCreateOrOpenFile={handleCreateOrOpenFileFromPlugin}
        onInjectCdnResult={handleInjectCdnResult}
        onUninstallCdnPackage={handleUninstallCdnPackage}
        onOpenExternalLibs={() => {
          setPluginsOpen(false);
          openMarketplaceModal('libraries');
        }}
        savedFlashcards={savedFlashcards}
        onSaveFlashcard={handleSaveFlashcard}
        onRemoveFlashcard={handleRemoveFlashcard}
        codingStats={codingStats}
        pomodoroState={pomodoroState}
        onPomodoroAction={handlePomodoroAction}
      />
      <MarketplaceModal
        open={marketplaceOpen}
        onClose={() => setMarketplaceOpen(false)}
        initialTab={marketplaceTab}
        locale={locale}
        files={files}
        activeFile={activeFile}
        installedExtensions={installedExtensions}
        onToggleExtension={handleToggleExtension}
        editorThemeId={editorThemeId}
        onSelectEditorTheme={handleSelectEditorTheme}
        onRunExtensionAction={handleRunExtensionAction}
        onOpenToolPlugin={(pluginId) => {
          setMarketplaceOpen(false);
          openPluginModal(pluginId);
        }}
        onInjectCdnResult={handleInjectCdnResult}
        onUninstallCdnPackage={handleUninstallCdnPackage}
        onInsertCodeSnippet={handleInsertCodeSnippet}
        onResetAllInstalled={handleResetAllExtensions}
      />
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleAuthSuccess}
        isEn={locale === 'en'}
      />
      <ProfileSettingsModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        user={currentUser}
        certificates={userCertificates}
        onUserUpdated={(updated) => {
          setCurrentUser(updated);
          showNotice(locale === 'en' ? 'Profile updated successfully' : 'تم تحديث بيانات الحساب');
        }}
        onLoggedOut={() => {
          setCurrentUser(null);
          setActiveCollabSession(null);
          setActiveCloudProjectId('');
          setCloudMyProjects([]);
          showNotice(locale === 'en' ? 'Signed out' : 'تم تسجيل الخروج');
        }}
        onOpenCertificate={(cert) => setActiveCertificate(cert)}
        isEn={locale === 'en'}
      />
      <CertificateModal
        open={!!activeCertificate}
        onClose={() => setActiveCertificate(null)}
        certificate={activeCertificate}
        isEn={locale === 'en'}
      />
      <LeaderboardModal
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        currentUser={currentUser}
        onStartDirectChat={(peer) => {
          setLeaderboardOpen(false);
          setChatInitialPeer(peer);
          setChatOpen(true);
        }}
        isEn={locale === 'en'}
      />
      <CloudProjectsModal
        open={cloudProjectsOpen}
        onClose={() => setCloudProjectsOpen(false)}
        currentUser={currentUser}
        currentProjectName={projectName}
        currentFiles={files}
        currentActiveFile={activeFile}
        activeCloudProjectId={activeCloudProjectId}
        onOpenAuth={() => {
          setCloudProjectsOpen(false);
          setAuthModalOpen(true);
        }}
        onLoadProjectIntoEditor={handleLoadCloudProjectIntoEditor}
        onPreviewCloudProject={handlePreviewCloudProject}
        onNotice={showNotice}
        isEn={locale === 'en'}
      />
      <CommunityChatModal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        currentUser={currentUser}
        initialPeerUser={chatInitialPeer}
        onOpenAuth={() => {
          setChatOpen(false);
          setAuthModalOpen(true);
        }}
        isEn={locale === 'en'}
      />
      <CollaborationModal
        open={collabModalOpen}
        onClose={() => setCollabModalOpen(false)}
        currentUser={currentUser}
        currentProjectName={projectName}
        currentFiles={files}
        currentActiveFile={activeFile}
        activeCollabSession={activeCollabSession}
        onJoinedCollabSession={handleJoinedCollabSession}
        onLeaveCollabSession={handleLeaveCollabSession}
        onJumpToCollaborator={handleJumpToCollaborator}
        collabFollowUid={collabFollowUid}
        onToggleFollowCollaborator={handleToggleFollowCollaborator}
        onOpenAuth={() => {
          setCollabModalOpen(false);
          setAuthModalOpen(true);
        }}
        onNotice={showNotice}
        isEn={locale === 'en'}
      />
      <AdminDashboardModal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        currentUser={currentUser}
        onLoadProjectIntoEditor={handleLoadCloudProjectIntoEditor}
        onPreviewCloudProject={handlePreviewCloudProject}
        onNotice={showNotice}
        isEn={locale === 'en'}
      />
      <NotificationsModal
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notificationsFeed}
        unreadCount={unreadNotifCount}
        onMarkRead={handleMarkNotifRead}
        onMarkAllRead={handleMarkAllNotifsRead}
        onClearAll={handleClearAllNotifs}
        onTriggerAction={handleTriggerNotifAction}
        browserNotifEnabled={browserNotifEnabled}
        onToggleBrowserNotif={handleToggleBrowserNotifs}
        isEn={locale === 'en'}
      />
      <CopilotAssistantModal
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        activeFile={activeFile}
        activeCode={activeCode}
        installedExtensions={installedExtensions}
        allExtensions={MARKETPLACE_EXTENSIONS}
        onApplyCode={(newCode) => handleApplyPluginFileCode(activeFile, newCode)}
        onInsertCode={(snippetText) => {
          if (!activeFile) return;
          setFiles((prev) => ({
            ...prev,
            [activeFile]: (prev[activeFile] ? prev[activeFile] + '\n\n' : '') + snippetText,
          }));
          showNotice(
            locale === 'en'
              ? 'Inserted Copilot code into file!'
              : 'تم إدراج كود Copilot في الملف بنجاح!'
          );
        }}
        onOpenAiKeys={() => openMarketplaceModal('ai-keys')}
        isEn={locale === 'en'}
      />
      <WebContainerModal
        isOpen={webContainerOpen}
        onClose={() => setWebContainerOpen(false)}
        workspaceFiles={files}
        workspaceName={projectName}
        isEn={locale === 'en'}
      />
      <input
        ref={(el) => {
          folderInputRef.current = el;
          if (el) {
            el.webkitdirectory = true;
            el.directory = true;
          }
        }}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFolderUpload(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={zipInputRef}
        type="file"
        multiple
        accept=".zip,application/zip,application/x-zip-compressed"
        className="hidden"
        onChange={(e) => {
          handleZipUpload(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        id="codelab-local-file-input"
        type="file"
        accept=".js,.ts,.jsx,.tsx,.html,.htm,.css,.scss,.py,.json,.sql,.php,.md,.txt,.sh,.yaml,.yml,.xml,.svg,.c,.cpp,.java,.go,.rs,.rb,.dart,.kt,.swift,.cs"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            try {
              const content = await f.text();
              const fileName = f.name || 'imported.txt';
              setFiles((prev) => ({ ...prev, [fileName]: content }));
              setEditorGroups((prev) => openFileInGroup(prev, activeGroupId, fileName));
              showNotice(t('openedLocalFileNotice', fileName));
            } catch {}
          }
          e.target.value = '';
        }}
      />
    </div>
    </I18nProvider>
  );
}
