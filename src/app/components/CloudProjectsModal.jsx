'use client';

import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  Eye,
  FolderGit2,
  Globe,
  Inbox,
  Link2,
  Lock,
  Send,
  ShieldCheck,
  Trash2,
  Unlock,
  User,
  X,
  XCircle,
} from 'lucide-react';
import {
  deleteCloudProject,
  incrementCloudProjectForks,
  requestProjectImport,
  resolveCloudProjectFiles,
  respondToImportRequest,
  saveCloudProject,
  subscribeMyProjects,
  subscribeOwnerImportRequests,
  subscribePublicProjects,
  subscribeRequesterImportRequests,
  updateCloudProjectSettings,
} from '../lib/firebaseService';

export default function CloudProjectsModal({
  open,
  onClose,
  currentUser,
  currentProjectName,
  currentFiles,
  currentActiveFile,
  activeCloudProjectId,
  onOpenAuth,
  onLoadProjectIntoEditor,
  onPreviewCloudProject,
  onNotice,
  isEn = false,
}) {
  const [tab, setTab] = useState('public'); // 'publish' | 'public' | 'mine' | 'requests'
  const [projName, setProjName] = useState(currentProjectName || 'my-codelab-project');
  const [projDesc, setProjDesc] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [allowImport, setAllowImport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedUrl, setLastSavedUrl] = useState('');

  const [publicProjects, setPublicProjects] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [ownerRequests, setOwnerRequests] = useState([]);
  const [myRequestsMap, setMyRequestsMap] = useState({});
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    if (!open) return;
    setProjName(currentProjectName || 'my-codelab-project');
    const unsubPublic = subscribePublicProjects(setPublicProjects);
    let unsubMine = () => {};
    let unsubOwnerReq = () => {};
    let unsubMyReq = () => {};
    if (currentUser?.uid) {
      unsubMine = subscribeMyProjects(currentUser.uid, setMyProjects);
      unsubOwnerReq = subscribeOwnerImportRequests(currentUser.uid, setOwnerRequests);
      unsubMyReq = subscribeRequesterImportRequests(currentUser.uid, setMyRequestsMap);
    }
    return () => {
      unsubPublic?.();
      unsubMine?.();
      unsubOwnerReq?.();
      unsubMyReq?.();
    };
  }, [open, currentUser?.uid, currentProjectName]);

  if (!open) return null;

  const pendingRequestsCount = ownerRequests.filter((r) => r.status === 'pending').length;

  const getPublishUrl = (id) => {
    if (typeof window === 'undefined') return `/?project=${id}`;
    return `${window.location.origin}/?project=${id}`;
  };

  const handleCopyUrl = async (id) => {
    const url = getPublishUrl(id);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
      onNotice?.(isEn ? 'Publish link copied!' : 'تم نسخ رابط النشر!');
    } catch {}
  };

  const handleSavePublish = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    setSaving(true);
    try {
      const saved = await saveCloudProject({
        id: activeCloudProjectId || undefined,
        owner: currentUser,
        name: projName,
        description: projDesc,
        entryFile: currentActiveFile,
        files: currentFiles,
        visibility,
        allowImport,
      });
      const url = getPublishUrl(saved.id);
      setLastSavedUrl(url);
      onNotice?.(
        visibility === 'public'
          ? isEn
            ? 'Project published to Firebase!'
            : 'تم حفظ ونشر المشروع على Firebase!'
          : isEn
            ? 'Private project saved to Firebase!'
            : 'تم حفظ المشروع كـ خاص على Firebase!'
      );
      setTab('mine');
    } catch (err) {
      const code = String(err?.message || '');
      onNotice?.(
        code === 'QUOTA_EXCEEDED' || code.includes('resource-exhausted') || code.toLowerCase().includes('quota')
          ? isEn
            ? 'Daily database write quota exceeded. Project saved locally; cloud sync resumes after daily quota reset.'
            : 'تم تجاوز الحد اليومي للكتابة في قاعدة البيانات المجانية. سيتم استئناف النشر السحابي بعد تجديد الحصة اليومية.'
          : code === 'NO_PUBLISH_PERMISSION'
            ? isEn
              ? 'Your account does not currently have permission to publish cloud projects.'
              : 'ليس لديك صلاحية نشر المشاريع حالياً بقرار من الإدارة.'
            : code === 'USER_BANNED'
              ? isEn
                ? 'This account has been suspended by an administrator.'
                : 'تم إيقاف هذا الحساب من قِبل الإدارة.'
              : err?.message || (isEn ? 'Save failed' : 'فشل حفظ المشروع')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRequestImport = async (project) => {
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    try {
      await requestProjectImport({
        project,
        requester: currentUser,
        message: isEn ? 'Requesting permission to import this project' : 'أطلب إذن استيراد هذا المشروع إلى محرري',
      });
      onNotice?.(
        isEn
          ? 'Import permission request sent to the project owner'
          : 'تم إرسال طلب إذن الاستيراد لصاحب المشروع'
      );
    } catch (err) {
      onNotice?.(err?.message || 'Request failed');
    }
  };

  const [loadingProjId, setLoadingProjId] = useState('');

  const handleImportProject = async (project) => {
    const isOwner = currentUser?.uid === project.ownerId;
    const approved = myRequestsMap[project.id]?.status === 'approved';
    if (!isOwner && !project.allowImport && !approved) {
      onNotice?.(
        isEn
          ? 'Owner permission is required before importing this project'
          : 'لا يمكن استيراد المشروع بدون إذن صاحبه'
      );
      return;
    }
    setLoadingProjId(project.id);
    try {
      const resolvedFiles = project.hasChunks ? await resolveCloudProjectFiles(project) : (project.files || {});
      await incrementCloudProjectForks(project.id);
      onLoadProjectIntoEditor?.({ ...project, files: resolvedFiles });
      onClose();
    } finally {
      setLoadingProjId('');
    }
  };

  const handlePreviewProject = async (project) => {
    setLoadingProjId(project.id);
    try {
      const resolvedFiles = project.hasChunks ? await resolveCloudProjectFiles(project) : (project.files || {});
      onPreviewCloudProject?.({ ...project, files: resolvedFiles });
      onClose();
    } finally {
      setLoadingProjId('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-0"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full min-w-0 h-[100dvh] rounded-none border-0 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                {isEn ? 'Cloud Projects & Publish Hub' : 'المشاريع السحابية وروابط النشر'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {isEn
                  ? 'Publish public links, keep projects private, and control import permissions'
                  : 'احفظ مشاريعك وانشرها بروابط عامة أو اجعلها خاصة وتحكم في أذونات الاستيراد'}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="cloud-projects-close-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="shrink-0 flex flex-wrap items-center gap-1.5 px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={() => setTab('publish')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'publish'
                ? 'bg-sky-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isEn ? 'Save & Publish Current' : 'حفظ ونشر مشروعي'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('public')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'public'
                ? 'bg-emerald-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isEn ? `Public Gallery (${publicProjects.length})` : `المشاريع المنشورة (${publicProjects.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('mine')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'mine'
                ? 'bg-violet-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>{isEn ? `My Cloud Projects (${myProjects.length})` : `مشاريعي (${myProjects.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('requests')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'requests'
                ? 'bg-amber-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>{isEn ? 'Import Requests' : 'طلبات الاستيراد'}</span>
            {pendingRequestsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-mono">
                {pendingRequestsCount}
              </span>
            )}
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          {tab === 'publish' && (
            <form onSubmit={handleSavePublish} className="max-w-xl mx-auto space-y-4">
              {!currentUser && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 text-xs text-amber-300">
                  <span>{isEn ? 'Please sign in to save and publish projects to Firebase.' : 'يرجى تسجيل الدخول أولاً لحفظ ونشر مشاريعك.'}</span>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold shrink-0"
                  >
                    {isEn ? 'Sign In' : 'تسجيل الدخول'}
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">{isEn ? 'Project Name' : 'اسم المشروع'}</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">{isEn ? 'Description' : 'وصف قصير للمشروع'}</label>
                <textarea
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder={isEn ? 'What does this project do?' : 'اكتب وصفاً مختصراً لمشروعك...'}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVisibility('public')}
                  className={`p-3.5 rounded-xl border text-start transition-colors ${
                    visibility === 'public'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                    <Globe className="w-4 h-4" />
                    <span>{isEn ? 'Public (Publish Link)' : 'عام (منشور للناس)'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {isEn
                      ? 'Anyone with the publish link or in the gallery can view and run it.'
                      : 'يظهر في معرض المشاريع ويمكن للناس مشاهدته عبر رابط النشر.'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setVisibility('private')}
                  className={`p-3.5 rounded-xl border text-start transition-colors ${
                    visibility === 'private'
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-500">
                    <Lock className="w-4 h-4" />
                    <span>{isEn ? 'Private (Only Me)' : 'خاص (لك وحدك)'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {isEn
                      ? 'Hidden from public gallery; only you can open it.'
                      : 'مخفي عن الجميع، لا يظهر إلا في حسابك فقط.'}
                  </p>
                </button>
              </div>

              {/* Import Permission Setting */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-sky-500" />
                    <span>{isEn ? 'Import Permission Control' : 'حماية الاستيراد (إذن المالك)'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {allowImport
                      ? isEn
                        ? 'Anyone can import a copy directly.'
                        : 'مسموح للجميع باستيراد نسخة مباشرة.'
                      : isEn
                        ? 'Locked: others MUST request your approval before importing.'
                        : 'مقفل: لا يمكن لأي شخص استيراد مشروعك إلا بعد موافقتك على طلبه.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAllowImport((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
                    allowImport
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  }`}
                >
                  {allowImport
                    ? isEn
                      ? 'Open Import'
                      : 'استيراد مفتوح'
                    : isEn
                      ? 'Owner Approval Required'
                      : 'بإذن المالك فقط'}
                </button>
              </div>

              {lastSavedUrl && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-mono text-emerald-400" dir="ltr">
                    {lastSavedUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(lastSavedUrl);
                      onNotice?.(isEn ? 'Copied!' : 'تم النسخ!');
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold shrink-0"
                  >
                    {isEn ? 'Copy Link' : 'نسخ الرابط'}
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold shadow disabled:opacity-50"
              >
                {saving
                  ? isEn
                    ? 'Saving to Firebase...'
                    : 'جاري الحفظ في Firebase...'
                  : isEn
                    ? 'Save & Generate Publish Link'
                    : 'حفظ المشروع في Firebase وإنشاء الرابط'}
              </button>
            </form>
          )}

          {tab === 'public' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {publicProjects.length === 0 ? (
                <div className="col-span-full text-center py-12 text-xs text-slate-500">
                  {isEn ? 'No public projects published yet. Be the first!' : 'لا توجد مشاريع منشورة بعد. كن أول من ينشر مشروعه!'}
                </div>
              ) : (
                publicProjects.map((proj) => {
                  const isOwner = currentUser?.uid === proj.ownerId;
                  const reqStatus = myRequestsMap[proj.id]?.status;
                  const canImport = isOwner || proj.allowImport || reqStatus === 'approved';
                  return (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                              {proj.ownerPhoto ? (
                                <img src={proj.ownerPhoto} alt={proj.ownerName} className="w-full h-full object-cover" />
                              ) : (
                                <User className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-sm font-bold truncate" dir="ltr">
                                {proj.name}
                              </h3>
                              <div className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                                <span className="truncate">{proj.ownerName}</span>
                                {(proj.ownerVerified || (isOwner && (currentUser?.isVerified || currentUser?.isAdmin))) && (
                                  <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                                )}
                                <span>· {proj.fileCount || Object.keys(proj.files || {}).length} {isEn ? 'files' : 'ملف'}</span>
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                              proj.allowImport
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {proj.allowImport
                              ? isEn
                                ? 'Open Import'
                                : 'مفتوح الاستيراد'
                              : isEn
                                ? 'Protected'
                                : 'محمي بإذن'}
                          </span>
                        </div>
                        {proj.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                            {proj.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <button
                          type="button"
                          disabled={loadingProjId === proj.id}
                          onClick={() => handlePreviewProject(proj)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-60"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isEn ? 'View Live' : 'معاينة'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyUrl(proj.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:border-sky-500"
                        >
                          {copiedId === proj.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Link2 className="w-3.5 h-3.5" />}
                          <span>{isEn ? 'Link' : 'الرابط'}</span>
                        </button>

                        {canImport ? (
                          <button
                            type="button"
                            onClick={() => handleImportProject(proj)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold ms-auto"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Import' : 'استيراد'}</span>
                          </button>
                        ) : reqStatus === 'pending' ? (
                          <span className="text-[11px] font-semibold text-amber-400 ms-auto px-2 py-1 rounded bg-amber-500/10">
                            {isEn ? 'Pending Approval...' : 'بانتظار موافقة المالك...'}
                          </span>
                        ) : reqStatus === 'rejected' ? (
                          <span className="text-[11px] font-semibold text-rose-400 ms-auto px-2 py-1 rounded bg-rose-500/10">
                            {isEn ? 'Import Declined' : 'تم رفض الطلب'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRequestImport(proj)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs font-semibold ms-auto"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Request Import' : 'طلب إذن الاستيراد'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'mine' && (
            <div className="space-y-3">
              {!currentUser ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  {isEn ? 'Sign in to view your saved cloud projects.' : 'سجّل دخولك لعرض مشاريعك المحفوظة.'}
                </div>
              ) : myProjects.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  {isEn ? 'No saved projects yet.' : 'لم تحفظ أي مشاريع على السحابة بعد.'}
                </div>
              ) : (
                myProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold truncate" dir="ltr">
                          {proj.name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            proj.visibility === 'public'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-slate-500/20 text-slate-400'
                          }`}
                        >
                          {proj.visibility === 'public' ? (isEn ? 'Public' : 'عام') : isEn ? 'Private' : 'خاص'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-mono" dir="ltr">
                        {getPublishUrl(proj.id)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateCloudProjectSettings(proj.id, {
                            visibility: proj.visibility === 'public' ? 'private' : 'public',
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium flex items-center gap-1"
                      >
                        {proj.visibility === 'public' ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                        <span>{proj.visibility === 'public' ? (isEn ? 'Make Private' : 'جعله خاص') : isEn ? 'Make Public' : 'نشر للعامة'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateCloudProjectSettings(proj.id, {
                            allowImport: !proj.allowImport,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium flex items-center gap-1"
                      >
                        {proj.allowImport ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5 text-emerald-400" />}
                        <span>{proj.allowImport ? (isEn ? 'Require Permission' : 'تقييد الاستيراد') : isEn ? 'Allow Import' : 'السماح بالاستيراد'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyUrl(proj.id)}
                        className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sky-400"
                        title={isEn ? 'Copy publish link' : 'نسخ رابط النشر'}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={loadingProjId === proj.id}
                        onClick={() => handleImportProject(proj)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-60"
                      >
                        {loadingProjId === proj.id
                          ? (isEn ? 'Loading...' : 'جاري الفتح...')
                          : (isEn ? 'Open in Editor' : 'فتح بالمحرر')}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteCloudProject(proj.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                        title={isEn ? 'Delete project' : 'حذف المشروع'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-3">
              {!currentUser ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  {isEn ? 'Sign in to manage import permission requests.' : 'سجّل دخولك لإدارة طلبات استيراد مشاريعك.'}
                </div>
              ) : ownerRequests.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  {isEn ? 'No import permission requests yet.' : 'لا توجد طلبات استيراد واردة حالياً.'}
                </div>
              ) : (
                ownerRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-800 flex items-center justify-center shrink-0">
                        {req.requesterPhoto ? (
                          <img src={req.requesterPhoto} alt={req.requesterName} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold">
                          {req.requesterName}{' '}
                          <span className="font-normal text-slate-500">
                            {isEn ? 'requests import of' : 'يطلب إذن استيراد مشروع'}
                          </span>{' '}
                          <span className="text-sky-400 font-mono" dir="ltr">
                            {req.projectName}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">{req.requesterEmail}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {req.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => respondToImportRequest(req.id, 'approved')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Approve' : 'موافقة'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => respondToImportRequest(req.id, 'rejected')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Reject' : 'رفض'}</span>
                          </button>
                        </>
                      ) : (
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            req.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          {req.status === 'approved'
                            ? isEn
                              ? 'Approved'
                              : 'تمت الموافقة'
                            : isEn
                              ? 'Rejected'
                              : 'مرفوض'}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
