'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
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
  onOpenAuth,
  onNotice,
  isEn = false,
}) {
  const [joinInput, setJoinInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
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
      const code = err?.message;
      setError(
        code === 'NO_COLLAB_PERMISSION'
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
          ? 'Joined live collaboration session! Code syncs in real time.'
          : 'انضممت لغرفة العمل الجماعي! التغييرات تظهر لديكما في نفس اللحظة.'
      );
    } catch (err) {
      const code = err?.message;
      setError(
        code === 'ROOM_NOT_FOUND'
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

  const participants = Object.values(activeCollabSession?.participants || {});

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
                  ? 'Work together on the same project with instant live sync & Jitsi Meet call'
                  : 'تعاون على نفس المشروع مع ظهور التعديلات عندكما في نفس اللحظة + مكالمة Jitsi Meet'}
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
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <Radio className="w-4 h-4 animate-pulse" />
                    <span>{isEn ? 'Live Session Active' : 'جلسة العمل الجماعي نشطة الآن'}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-300 font-mono text-xs font-bold">
                    {activeCollabSession.inviteCode}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    readOnly
                    dir="ltr"
                    value={getCollabLink(activeCollabSession.id)}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-mono text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(getCollabLink(activeCollabSession.id));
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1600);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isEn ? 'Copy Invite Link' : 'نسخ رابط الدعوة'}</span>
                  </button>
                </div>
              </div>

              {/* Active Participants */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-500 uppercase">
                  {isEn ? `Connected Collaborators (${participants.length})` : `المتواجدون في الجلسة (${participants.length})`}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {participants.map((p) => (
                    <div
                      key={p.uid}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900/60 text-xs"
                    >
                      <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-800 flex items-center justify-center">
                        {p.photoURL ? (
                          <img src={p.photoURL} alt={p.displayName} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-3 h-3 text-slate-400" />
                        )}
                      </div>
                      <span className="font-semibold">{p.displayName}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Jitsi Call inside Collaboration */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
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
                    ? 'Share your current project live so a partner can edit with you at the same moment.'
                    : 'أنشئ غرفة لمشروعك الحالي وشارك الرمز أو الرابط مع زميلك للعمل معاً في نفس اللحظة.'}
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
                    ? 'Enter the room code (e.g. CL-AB12) or session ID.'
                    : 'أدخل رمز الغرفة (مثال: CL-AB12) للانضمام لمشروع زميلك.'}
                </p>
                <input
                  type="text"
                  dir="ltr"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value)}
                  placeholder="CL-XXXX"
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
