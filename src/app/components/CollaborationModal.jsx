'use client';

import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  Link2,
  LogOut,
  PlusCircle,
  Radio,
  User,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  createCollabSession,
  joinCollabSessionByIdOrCode,
} from '../lib/firebaseService';
import { getCollaboratorColor, isParticipantActive } from '../lib/collabMerge';

export default function CollaborationModal({
  open,
  onClose,
  currentUser,
  currentProjectName,
  currentFiles,
  currentActiveFile,
  activeCollabSession,
  onJoinedCollabSession,
  onLeaveCollabSession,
  onJumpToCollaborator,
  collabFollowUid = '',
  onToggleFollowCollaborator,
  onOpenAuth,
  onNotice,
  isEn = false,
}) {
  const [joinInput, setJoinInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [showJitsi, setShowJitsi] = useState(false);

  if (!open) return null;

  const getCollabLink = (id) => {
    if (typeof window === 'undefined') return `/?collab=${id}`;
    return `${window.location.origin}/?collab=${id}`;
  };

  const handleCreateSession = async () => {
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    setLoading(true);
    setError('');
    try {
      const session = await createCollabSession({
        owner: currentUser,
        projectName: currentProjectName,
        files: currentFiles,
        activeFile: currentActiveFile,
      });
      onJoinedCollabSession?.(session);
      onNotice?.(
        isEn
          ? `Live collaboration room created (${session.inviteCode})`
          : `تم إنشاء غرفة العمل الجماعي الفوري (${session.inviteCode})`
      );
    } catch (err) {
      const code = String(err?.message || '');
      setError(
        code === 'QUOTA_EXCEEDED' || code.includes('resource-exhausted') || code.toLowerCase().includes('quota')
          ? isEn
            ? 'Daily database write quota exceeded. Live rooms will work again after daily quota reset (midnight Pacific).'
            : 'تم تجاوز الحد اليومي للكتابة في قاعدة البيانات المجانية. ستعمل غرف التعاون مجدداً بعد تجديد الحصة اليومية.'
          : code === 'NO_COLLAB_PERMISSION'
            ? isEn
              ? 'Your account does not currently have permission for live team collaboration.'
              : 'ليس لديك صلاحية العمل الجماعي حالياً بقرار من الإدارة.'
            : code === 'USER_BANNED'
              ? isEn
                ? 'This account has been suspended by an administrator.'
                : 'تم إيقاف هذا الحساب من قِبل الإدارة.'
              : err?.message || 'Failed to create room'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth?.();
      return;
    }
    if (!joinInput.trim()) return;
    setLoading(true);
    setError('');
    try {
      const session = await joinCollabSessionByIdOrCode(joinInput.trim(), currentUser);
      onJoinedCollabSession?.(session);
      setJoinInput('');
      onNotice?.(
        isEn
          ? 'Joined live collaboration session! Code & cursors sync in real time.'
          : 'انضممت لغرفة العمل الجماعي! الكود والمؤشرات تتزامن في نفس اللحظة.'
      );
    } catch (err) {
      const code = String(err?.message || '');
      setError(
        code === 'QUOTA_EXCEEDED' || code.includes('resource-exhausted') || code.toLowerCase().includes('quota')
          ? isEn
            ? 'Daily database write quota exceeded. Live rooms will work again after daily quota reset (midnight Pacific).'
            : 'تم تجاوز الحد اليومي للكتابة في قاعدة البيانات المجانية. ستعمل غرف التعاون مجدداً بعد تجديد الحصة اليومية.'
          : code === 'ROOM_NOT_FOUND'
            ? isEn
              ? 'Collaboration room not found'
              : 'لم يتم العثور على غرفة بهذا الرمز'
            : code === 'NO_COLLAB_PERMISSION'
              ? isEn
                ? 'Your account does not currently have permission for live team collaboration.'
                : 'ليس لديك صلاحية العمل الجماعي حالياً بقرار من الإدارة.'
              : code === 'USER_BANNED'
                ? isEn
                  ? 'This account has been suspended by an administrator.'
                  : 'تم إيقاف هذا الحساب من قِبل الإدارة.'
                : err?.message || 'Join failed'
      );
    } finally {
      setLoading(false);
    }
  };

  const now = Date.now();
  const participants = Object.values(activeCollabSession?.participants || {})
    .filter((p) => p && p.uid && (p.uid === currentUser?.uid || isParticipantActive(p, now, 180000)))
    .sort((a, b) => (a.uid === currentUser?.uid ? -1 : b.uid === currentUser?.uid ? 1 : 0));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full min-w-0 max-w-full sm:max-w-2xl max-h-[85dvh] sm:h-auto sm:max-h-[90vh] rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                {isEn ? 'Real-Time Collaborative Coding' : 'العمل الجماعي المباشر (نفس اللحظة)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {isEn
                  ? 'Simultaneous multi-user editing with 3-way merge, live cursors & Jitsi Meet'
                  : 'تحرير متزامن لنفس الملف مع دمج تلقائي للتعديلات ومؤشرات حية ومكالمة Jitsi'}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="collab-close-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {activeCollabSession ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-emerald-500 dark:text-emerald-400 font-bold text-sm">
                    <Radio className="w-4 h-4 animate-pulse" />
                    <span>{isEn ? 'Live Session Active' : 'جلسة العمل الجماعي نشطة الآن'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activeCollabSession.inviteCode || '');
                      setCopied('code');
                      setTimeout(() => setCopied(''), 1600);
                    }}
                    title={isEn ? 'Copy Room Code' : 'نسخ رمز الغرفة'}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-300 font-mono text-xs font-bold hover:bg-slate-800"
                  >
                    <span>{activeCollabSession.inviteCode}</span>
                    {copied === 'code' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 opacity-80" />}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    readOnly
                    dir="ltr"
                    value={getCollabLink(activeCollabSession.id)}
                    className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(getCollabLink(activeCollabSession.id));
                      setCopied('link');
                      setTimeout(() => setCopied(''), 1600);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                  >
                    {copied === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isEn ? 'Copy Invite Link' : 'نسخ رابط الدعوة'}</span>
                  </button>
                </div>
              </div>

              {/* Active Participants with File, Cursor Position, Jump & Follow */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-500 uppercase">
                  {isEn ? `Connected Collaborators (${participants.length})` : `المتواجدون في الجلسة (${participants.length})`}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {participants.map((p) => {
                    const isSelf = p.uid === currentUser?.uid;
                    const color = p.color || getCollaboratorColor(p.uid);
                    const isFollowing = collabFollowUid === p.uid;
                    return (
                      <div
                        key={p.uid}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="relative shrink-0">
                            <div
                              className="w-7 h-7 rounded-full overflow-hidden bg-slate-800 flex items-center justify-center ring-2"
                              style={{ ['--tw-ring-color']: color }}
                            >
                              {p.photoURL ? (
                                <img src={p.photoURL} alt={p.displayName} className="w-full h-full object-cover" />
                              ) : (
                                <User className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </div>
                            <span
                              style={{ backgroundColor: color }}
                              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                                p.isTyping ? 'animate-pulse' : ''
                              }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold truncate flex items-center gap-1.5">
                              <span className="truncate">{p.displayName}</span>
                              {isSelf && (
                                <span className="text-[10px] px-1 py-0.2 rounded bg-sky-500/15 text-sky-500 font-bold">
                                  {isEn ? 'You' : 'أنت'}
                                </span>
                              )}
                              {p.isTyping && !isSelf && (
                                <span className="text-[10px] text-emerald-500 font-medium">
                                  {isEn ? 'typing...' : 'يكتب...'}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                              {p.activeFile || 'index.html'} · Ln {p.cursor?.line || 1}, Col {p.cursor?.col || 1}
                            </div>
                          </div>
                        </div>

                        {!isSelf && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToCollaborator?.(p);
                                onClose();
                              }}
                              title={isEn ? 'Jump to collaborator cursor' : 'الانتقال لموقع الزميل'}
                              className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleFollowCollaborator?.(p.uid)}
                              title={isEn ? 'Follow collaborator file' : 'متابعة ملف الزميل تلقائياً'}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors ${
                                isFollowing
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Eye className="w-3 h-3" />
                              <span>{isFollowing ? (isEn ? 'Following' : 'متابع') : isEn ? 'Follow' : 'متابعة'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Jitsi Call inside Collaboration */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowJitsi((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    <Video className="w-4 h-4" />
                    <span>
                      {showJitsi
                        ? isEn
                          ? 'Hide Jitsi Call'
                          : 'إخفاء المكالمة'
                        : isEn
                          ? 'Open Jitsi Meet Team Call'
                          : 'فتح مكالمة فريق Jitsi Meet'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLeaveCollabSession?.();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{isEn ? 'Leave Session' : 'مغادرة الجلسة'}</span>
                  </button>
                </div>

                {showJitsi && (
                  <div className="h-64 rounded-xl overflow-hidden border border-slate-700 bg-black">
                    <iframe
                      src={`https://meet.jit.si/${activeCollabSession.jitsiRoom}#config.prejoinPageEnabled=false&userInfo.displayName="${encodeURIComponent(
                        currentUser?.displayName || 'Collaborator'
                      )}"`}
                      title="Jitsi Collab Call"
                      allow="camera; microphone; fullscreen; display-capture; autoplay"
                      className="w-full h-full border-0"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-sky-400">
                  <PlusCircle className="w-4 h-4" />
                  <span>{isEn ? 'Start Live Session' : 'إنشاء غرفة عمل جماعي'}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'Share your current project live so partners can edit the same file together simultaneously.'
                    : 'أنشئ غرفة لمشروعك الحالي وشارك الرمز أو الرابط للعمل معاً على نفس الملف في نفس اللحظة.'}
                </p>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleCreateSession}
                  className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold disabled:opacity-50"
                >
                  {loading
                    ? isEn
                      ? 'Creating...'
                      : 'جاري الإنشاء...'
                    : isEn
                      ? 'Create Live Room'
                      : 'إنشاء غرفة الآن'}
                </button>
              </div>

              <form
                onSubmit={handleJoinSession}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-3"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
                  <Link2 className="w-4 h-4" />
                  <span>{isEn ? 'Join Existing Room' : 'الانضمام لغرفة قائمة'}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'Paste the room code (e.g. CL-AB12) or full invite URL.'
                    : 'أدخل رمز الغرفة (مثال: CL-AB12) أو الصق رابط الدعوة كاملاً.'}
                </p>
                <input
                  type="text"
                  dir="ltr"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value)}
                  placeholder="CL-XXXX or https://.../?collab=..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={loading || !joinInput.trim()}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50"
                >
                  {isEn ? 'Join & Sync Live' : 'انضمام ومزامنة فورية'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
