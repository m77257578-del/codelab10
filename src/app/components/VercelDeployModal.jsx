'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  X,
  Triangle,
  ExternalLink,
  Copy,
  Check,
  LogOut,
  Rocket,
  Link2,
  Unlink,
  RefreshCw,
  Search,
  FolderKanban,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Globe,
  Eye,
  EyeOff,
  Zap,
} from 'lucide-react';
import {
  detectVercelFramework,
  normalizeVercelProjectName,
  sanitizeHttpsUrl,
  suggestVercelProjectName,
  validateVercelProjectName,
  workspaceNeedsStaticEntry,
} from '../lib/vercelSync';
import { useI18n } from '../lib/LocaleContext';

async function readJsonSafe(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

export default function VercelDeployModal({
  open,
  onClose,
  projectName,
  files,
  vercelUser,
  vercelTeams,
  vercelSessionToken,
  vercelLink,
  onConnectSuccess,
  onDisconnectVercel,
  onSessionExpired,
  onLinkProject,
  onUnlinkProject,
  onDeploySuccess,
  onPrepareStaticHtml,
  onEmbedUrl,
}) {
  const { t, locale } = useI18n();
  const [modeTab, setModeTab] = useState('link'); // 'link' | 'create'
  const [choosingProject, setChoosingProject] = useState(false);

  // Auth form state
  const [tokenInput, setTokenInput] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Team & project listing state
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectQuery, setProjectQuery] = useState('');

  // Create & deploy options
  const [newProjectName, setNewProjectName] = useState(suggestVercelProjectName(projectName));
  const [deployTarget, setDeployTarget] = useState('production'); // 'production' | 'preview'
  const [autoPackageStatic, setAutoPackageStatic] = useState(true);

  // Deploy & live status polling state
  const [deploying, setDeploying] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [deploymentState, setDeploymentState] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const isLinkedView = Boolean(vercelLink && !choosingProject);
  const needsStaticEntry = useMemo(() => workspaceNeedsStaticEntry(files), [files]);
  const detectedFramework = useMemo(() => detectVercelFramework(files), [files]);
  const fileCount = useMemo(() => Object.keys(files || {}).length, [files]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setAuthError(null);
    setChoosingProject(false);
    setNewProjectName(suggestVercelProjectName(projectName));
    setSelectedTeamId(vercelLink?.teamId || '');
  }, [open, projectName, vercelLink?.teamId]);

  const fetchProjects = useCallback(
    async (teamOverride) => {
      if (!vercelSessionToken) return;
      const scopeTeamId = teamOverride !== undefined ? teamOverride : selectedTeamId;
      setLoadingProjects(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams({ locale });
        if (scopeTeamId) params.set('teamId', scopeTeamId);
        const res = await fetch(`/api/vercel/projects?${params.toString()}`, {
          headers: { Authorization: `Bearer ${vercelSessionToken}` },
        });
        const data = await readJsonSafe(res);
        if (res.status === 401) {
          setAuthError(data?.error || t('vercelSessionExpired'));
          onSessionExpired?.();
          return;
        }
        if (!res.ok) {
          setErrorMsg(data?.error || t('vercelProjectsLoadError'));
        } else {
          setProjects(Array.isArray(data.projects) ? data.projects : []);
        }
      } catch {
        setErrorMsg(t('vercelProjectsLoadError'));
      } finally {
        setLoadingProjects(false);
      }
    },
    [vercelSessionToken, selectedTeamId, locale, onSessionExpired, t]
  );

  useEffect(() => {
    if (open && vercelSessionToken && (!vercelLink || choosingProject)) {
      fetchProjects(selectedTeamId);
    }
  }, [open, vercelSessionToken, vercelLink, choosingProject, selectedTeamId, fetchProjects]);

  // Fast adaptive status polling while QUEUED / INITIALIZING / BUILDING (900ms -> 1400ms -> 2200ms)
  useEffect(() => {
    if (!open || !vercelSessionToken || !deploymentState?.deploymentId) return;
    const state = String(deploymentState.readyState || '').toUpperCase();
    if (state === 'READY' || state === 'ERROR' || state === 'CANCELED') return;

    let cancelled = false;
    let timerId = null;
    let attempt = 0;

    const pollOnce = async () => {
      if (cancelled) return;
      attempt += 1;
      try {
        const params = new URLSearchParams({
          id: deploymentState.deploymentId,
          locale,
        });
        const pollTeamId = deploymentState.teamId || vercelLink?.teamId || selectedTeamId || '';
        if (pollTeamId) params.set('teamId', pollTeamId);

        const res = await fetch(`/api/vercel/deploy?${params.toString()}`, {
          headers: { Authorization: `Bearer ${vercelSessionToken}` },
        });
        if (!res.ok || cancelled) return;
        const data = await readJsonSafe(res);
        if (cancelled || !data?.ok) return;

        setDeploymentState((prev) => {
          if (!prev || prev.deploymentId !== data.deploymentId) return prev;
          return {
            ...prev,
            readyState: data.readyState || prev.readyState,
            url: data.url || prev.url,
            inspectorUrl: data.inspectorUrl || prev.inspectorUrl,
            errorMessage: data.errorMessage || '',
          };
        });

        const nextUpper = String(data.readyState || '').toUpperCase();
        if (nextUpper === 'READY' && data.url) {
          onDeploySuccess?.({
            projectId: data.projectId || deploymentState.projectId,
            projectName: data.projectName || deploymentState.projectName,
            teamId: pollTeamId,
            url: data.url,
            inspectorUrl: data.inspectorUrl || deploymentState.inspectorUrl,
          });
          return;
        }
        if (nextUpper === 'ERROR' || nextUpper === 'CANCELED') return;
      } catch {}

      if (!cancelled) {
        const delay = attempt < 4 ? 900 : attempt < 9 ? 1400 : 2200;
        timerId = setTimeout(pollOnce, delay);
      }
    };

    timerId = setTimeout(pollOnce, 900);

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [
    open,
    vercelSessionToken,
    deploymentState?.deploymentId,
    deploymentState?.readyState,
    deploymentState?.teamId,
    deploymentState?.projectId,
    deploymentState?.projectName,
    deploymentState?.inspectorUrl,
    vercelLink?.teamId,
    selectedTeamId,
    locale,
    onDeploySuccess,
  ]);

  const filteredProjects = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.framework || '').toLowerCase().includes(q)
    );
  }, [projects, projectQuery]);

  if (!open) return null;

  const handleTokenLogin = async (e) => {
    e.preventDefault();
    const token = tokenInput.trim();
    if (!token || authLoading) return;
    setAuthLoading(true);
    setAuthError(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/vercel/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, locale }),
      });
      const data = await readJsonSafe(res);
      if (!res.ok || !data?.sessionToken) {
        setAuthError(data?.error || t('vercelTokenInvalid'));
      } else {
        onConnectSuccess?.(data.sessionToken, data.user, data.teams || []);
        setTokenInput('');
      }
    } catch {
      setAuthError(t('vercelTokenInvalid'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSelectAndLinkProject = (proj) => {
    const activeTeam = (vercelTeams || []).find((tm) => tm.id === selectedTeamId);
    onLinkProject?.({
      projectId: proj.id,
      projectName: proj.name,
      teamId: selectedTeamId || '',
      teamName: activeTeam?.name || '',
      latestUrl: sanitizeHttpsUrl(proj.productionUrl || ''),
      inspectorUrl: '',
      lastDeployedAt: vercelLink?.projectName === proj.name ? vercelLink.lastDeployedAt : null,
    });
    setChoosingProject(false);
    setDeploymentState(null);
    setErrorMsg(null);
  };

  const handleCopyUrl = async (urlToCopy) => {
    if (!urlToCopy) return;
    try {
      await navigator.clipboard?.writeText(urlToCopy);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {}
  };

  const handleDeploy = async (e) => {
    e.preventDefault();
    if (!vercelSessionToken || deploying) return;

    const creatingNew = !isLinkedView && modeTab === 'create';
    const targetProjectName = creatingNew
      ? validateVercelProjectName(newProjectName)
      : validateVercelProjectName(vercelLink?.projectName);

    if (!targetProjectName) {
      setErrorMsg(t('vercelProjectNameInvalid'));
      return;
    }

    const effectiveTeamId = creatingNew ? selectedTeamId : vercelLink?.teamId || selectedTeamId || '';
    const activeTeam = (vercelTeams || []).find((tm) => tm.id === effectiveTeamId);

    setDeploying(true);
    setErrorMsg(null);
    setDeploymentState(null);

    try {
      // Single-shot deployment: v13/deployments auto-creates new projects cleanly, saving a full round-trip
      const staticHtmlPromise =
        needsStaticEntry && autoPackageStatic && typeof onPrepareStaticHtml === 'function'
          ? onPrepareStaticHtml()
          : Promise.resolve('');

      const staticIndexHtml = (await staticHtmlPromise) || '';

      const res = await fetch('/api/vercel/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${vercelSessionToken}`,
        },
        body: JSON.stringify({
          projectName: targetProjectName,
          teamId: effectiveTeamId || undefined,
          target: deployTarget,
          framework: detectedFramework || undefined,
          files,
          staticIndexHtml,
          locale,
        }),
      });

      const data = await readJsonSafe(res);
      if (res.status === 401) {
        setAuthError(data?.error || t('vercelSessionExpired'));
        onSessionExpired?.();
        return;
      }

      if (!res.ok) {
        setErrorMsg(data?.error || t('vercelDeployError'));
        return;
      }

      setDeploymentState({
        deploymentId: data.deploymentId,
        projectId: data.projectId,
        projectName: data.projectName || targetProjectName,
        teamId: effectiveTeamId,
        readyState: data.readyState || 'QUEUED',
        url: sanitizeHttpsUrl(data.url || ''),
        inspectorUrl: sanitizeHttpsUrl(data.inspectorUrl || ''),
        uploadedCount: typeof data.uploadedCount === 'number' ? data.uploadedCount : fileCount,
        cachedCount: typeof data.cachedCount === 'number' ? data.cachedCount : 0,
        durationMs: typeof data.durationMs === 'number' ? data.durationMs : 0,
        errorMessage: '',
      });

      onLinkProject?.({
        projectId: data.projectId || vercelLink?.projectId || '',
        projectName: data.projectName || targetProjectName,
        teamId: effectiveTeamId,
        teamName: activeTeam?.name || vercelLink?.teamName || '',
        latestUrl: sanitizeHttpsUrl(data.url || '') || vercelLink?.latestUrl || '',
        inspectorUrl: sanitizeHttpsUrl(data.inspectorUrl || '') || vercelLink?.inspectorUrl || '',
        lastDeployedAt: new Date().toISOString(),
      });
      setChoosingProject(false);

      if (data.url) {
        onDeploySuccess?.({
          projectId: data.projectId,
          projectName: data.projectName || targetProjectName,
          teamId: effectiveTeamId,
          teamName: activeTeam?.name || '',
          url: sanitizeHttpsUrl(data.url),
          inspectorUrl: sanitizeHttpsUrl(data.inspectorUrl || ''),
        });
      }
    } catch {
      setErrorMsg(t('vercelDeployError'));
    } finally {
      setDeploying(false);
    }
  };

  const renderStatusBadge = (readyState) => {
    const upper = String(readyState || 'QUEUED').toUpperCase();
    if (upper === 'READY') {
      return (
        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-semibold text-xs">
          <CheckCircle2 className="w-4 h-4" />
          {t('vercelStatusReady')}
        </span>
      );
    }
    if (upper === 'ERROR') {
      return (
        <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300 font-semibold text-xs">
          <AlertCircle className="w-4 h-4" />
          {t('vercelStatusError')}
        </span>
      );
    }
    if (upper === 'CANCELED') {
      return (
        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-semibold text-xs">
          <AlertCircle className="w-4 h-4" />
          {t('vercelStatusCanceled')}
        </span>
      );
    }
    const label = upper === 'BUILDING' ? t('vercelStatusBuilding') : t('vercelStatusQueued');
    return (
      <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300 font-semibold text-xs">
        <Loader2 className="w-4 h-4 animate-spin" />
        {label}
      </span>
    );
  };

  const normalizedNewName = normalizeVercelProjectName(newProjectName);
  const safeLinkedUrl = sanitizeHttpsUrl(vercelLink?.latestUrl || '');
  const safeDeployUrl = sanitizeHttpsUrl(deploymentState?.url || '');
  const safeInspectorUrl = sanitizeHttpsUrl(deploymentState?.inspectorUrl || vercelLink?.inspectorUrl || '');

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full min-w-0 max-w-full sm:max-w-2xl max-h-[85dvh] sm:h-auto sm:max-h-[90vh] flex flex-col bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 shrink-0">
              <Triangle className="w-3.5 h-3.5 fill-current" />
            </span>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm sm:text-base truncate">
              {t('vercelModalTitle')}
            </h3>
            {vercelUser && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shrink-0">
                @{vercelUser.username}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('closeAria')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{locale === 'en' ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 flex-1 min-h-0 overflow-y-auto">
          {!vercelUser || !vercelSessionToken ? (
            <div className="space-y-4 py-1">
              {vercelLink && (
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70">
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('vercelLinkedProjectLabel')}
                    </div>
                    <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {vercelLink.projectName}
                    </div>
                    {safeLinkedUrl && (
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={safeLinkedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-sky-600 dark:text-sky-400 hover:underline truncate"
                        >
                          {safeLinkedUrl}
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                        {typeof onEmbedUrl === 'function' && (
                          <button
                            type="button"
                            onClick={() => onEmbedUrl(safeLinkedUrl)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-semibold"
                          >
                            <Eye className="w-3 h-3" />
                            {t('vercelEmbedInPreview')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onUnlinkProject}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                    {t('vercelUnlinkProjectBtn')}
                  </button>
                </div>
              )}

              <div className="text-center space-y-2 pt-2">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shadow-md">
                  <Triangle className="w-6 h-6 fill-current" />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                  {t('vercelIntro')}
                </p>
              </div>

              <form onSubmit={handleTokenLogin} className="max-w-md mx-auto space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t('vercelTokenLabel')}
                  </label>
                  <a
                    href="https://vercel.com/account/tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    {t('vercelCreateTokenLink')}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showToken ? 'text' : 'password'}
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder={t('vercelTokenPlaceholder')}
                    dir="ltr"
                    autoComplete="off"
                    className="w-full ps-3 pe-9 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((v) => !v)}
                    aria-label={showToken ? 'Hide token' : 'Show token'}
                    className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t('vercelTokenHint')}
                </p>

                {authError && (
                  <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!tokenInput.trim() || authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-semibold disabled:opacity-50 transition-colors shadow"
                >
                  <Triangle className="w-3.5 h-3.5 fill-current" />
                  {authLoading ? '...' : t('vercelTokenConnectBtn')}
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleDeploy} className="space-y-4">
              {/* Connected User & Scope Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  {vercelUser.avatar ? (
                    <img
                      src={vercelUser.avatar}
                      alt={vercelUser.username}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shrink-0">
                      <Triangle className="w-3.5 h-3.5 fill-current" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {vercelUser.name || vercelUser.username}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      @{vercelUser.username}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {Array.isArray(vercelTeams) && vercelTeams.length > 0 && !isLinkedView && (
                    <select
                      aria-label={t('vercelScopeLabel')}
                      value={selectedTeamId}
                      onChange={(e) => setSelectedTeamId(e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] text-slate-800 dark:text-slate-100 outline-none"
                    >
                      <option value="">{t('vercelPersonalAccount')}</option>
                      {vercelTeams.map((tm) => (
                        <option key={tm.id} value={tm.id}>
                          {tm.name}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={onDisconnectVercel}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t('disconnect')}
                  </button>
                </div>
              </div>

              {isLinkedView ? (
                <div className="space-y-3">
                  {/* Linked Project Card */}
                  <div className="p-3.5 rounded-xl border border-slate-300/70 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t('vercelLinkedProjectLabel')}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                            {vercelLink.projectName}
                          </span>
                          {vercelLink.teamName && (
                            <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                              {vercelLink.teamName}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setChoosingProject(true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <FolderKanban className="w-3.5 h-3.5" />
                          {t('vercelSwitchProjectBtn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeploymentState(null);
                            onUnlinkProject?.();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                        >
                          <Unlink className="w-3.5 h-3.5" />
                          {t('vercelUnlinkProjectBtn')}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {safeLinkedUrl && (
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <a
                            href={safeLinkedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-sky-600 dark:text-sky-400 hover:underline truncate"
                          >
                            <Globe className="w-3.5 h-3.5 shrink-0" />
                            {safeLinkedUrl}
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                          {typeof onEmbedUrl === 'function' && (
                            <button
                              type="button"
                              onClick={() => onEmbedUrl(safeLinkedUrl)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-semibold shrink-0"
                            >
                              <Eye className="w-3 h-3" />
                              {t('vercelEmbedInPreview')}
                            </button>
                          )}
                        </div>
                      )}
                      {vercelLink.lastDeployedAt && (
                        <span>
                          {t('vercelLastDeployedLabel', new Date(vercelLink.lastDeployedAt).toLocaleString())}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Link Existing vs Create New Tabs */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setModeTab('link');
                        setErrorMsg(null);
                      }}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        modeTab === 'link'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      {t('vercelLinkExistingTab')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setModeTab('create');
                        setErrorMsg(null);
                      }}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        modeTab === 'create'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      {t('vercelDeployNewTab')}
                    </button>
                  </div>

                  {modeTab === 'link' ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={projectQuery}
                            onChange={(e) => setProjectQuery(e.target.value)}
                            placeholder={t('vercelSearchProjectsPlaceholder')}
                            className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => fetchProjects(selectedTeamId)}
                          title={t('vercelRefreshProjectsTitle')}
                          className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${loadingProjects ? 'animate-spin' : ''}`} />
                        </button>
                      </div>

                      <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                        {loadingProjects ? (
                          <div className="p-6 text-center text-xs text-slate-500">
                            {t('vercelLoadingProjects')}
                          </div>
                        ) : filteredProjects.length === 0 ? (
                          <div className="p-6 text-center text-xs text-slate-500">
                            {t('vercelNoProjectsFound')}
                          </div>
                        ) : (
                          filteredProjects.map((proj) => (
                            <div
                              key={proj.id || proj.name}
                              className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-900/60"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                    {proj.name}
                                  </span>
                                  {proj.framework && (
                                    <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300">
                                      {proj.framework}
                                    </span>
                                  )}
                                </div>
                                {proj.productionUrl && (
                                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                                    {proj.productionUrl}
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleSelectAndLinkProject(proj)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-[11px] font-semibold shrink-0"
                              >
                                <Link2 className="w-3 h-3" />
                                {t('vercelLinkProjectBtn')}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t('vercelProjectNameLabel')}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newProjectName}
                            onChange={(e) => setNewProjectName(e.target.value)}
                            placeholder="my-codelab-app"
                            dir="ltr"
                            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono outline-none focus:ring-2 focus:ring-sky-500"
                          />
                          {detectedFramework && (
                            <span className="px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-mono text-slate-700 dark:text-slate-200 shrink-0">
                              {detectedFramework}
                            </span>
                          )}
                        </div>
                        {normalizedNewName && normalizedNewName !== newProjectName.trim().toLowerCase() && (
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {normalizedNewName}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Deployment options shown when linked OR creating new project */}
              {(isLinkedView || modeTab === 'create') && (
                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t('vercelFilesToDeployCount', fileCount)}
                    </span>

                    <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setDeployTarget('production')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                          deployTarget === 'production'
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {t('vercelTargetProd')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeployTarget('preview')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                          deployTarget === 'preview'
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {t('vercelTargetPreview')}
                      </button>
                    </div>
                  </div>

                  {needsStaticEntry && (
                    <label className="flex items-start gap-2 p-2.5 rounded-lg bg-sky-500/5 border border-sky-500/20 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoPackageStatic}
                        onChange={(e) => setAutoPackageStatic(e.target.checked)}
                        className="mt-0.5 rounded border-slate-400"
                      />
                      <span>{t('vercelAutoPackageLabel')}</span>
                    </label>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}

              {deploymentState && (
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {renderStatusBadge(deploymentState.readyState)}
                      {deploymentState.durationMs > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono">
                          <Zap className="w-3 h-3" />
                          {t(
                            'vercelUploadStats',
                            deploymentState.uploadedCount ?? 0,
                            deploymentState.cachedCount ?? 0,
                            deploymentState.durationMs
                          )}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {safeDeployUrl && (
                        <>
                          {typeof onEmbedUrl === 'function' && (
                            <button
                              type="button"
                              onClick={() => onEmbedUrl(safeDeployUrl)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {t('vercelEmbedInPreview')}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(safeDeployUrl)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            {copiedUrl ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            {copiedUrl ? t('vercelUrlCopied') : t('vercelCopyLiveUrl')}
                          </button>
                          <a
                            href={safeDeployUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                          >
                            {t('vercelOpenLiveSite')}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </>
                      )}
                      {safeInspectorUrl && (
                        <a
                          href={safeInspectorUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {t('vercelOpenDashboard')}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                  {safeDeployUrl && (
                    <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate" dir="ltr">
                      {safeDeployUrl}
                    </div>
                  )}
                  {deploymentState.errorMessage && (
                    <div className="text-xs text-rose-600 dark:text-rose-300">
                      {deploymentState.errorMessage}
                    </div>
                  )}
                </div>
              )}

              {(isLinkedView || modeTab === 'create') && (
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {t('cancelBtn')}
                  </button>
                  <button
                    type="submit"
                    disabled={deploying || fileCount === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-semibold disabled:opacity-50 shadow"
                  >
                    {deploying ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Rocket className="w-3.5 h-3.5" />
                    )}
                    {deploying
                      ? t('vercelDeployingBtn')
                      : isLinkedView
                        ? t('vercelDeployNowBtn')
                        : t('vercelCreateAndDeployBtn')}
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
