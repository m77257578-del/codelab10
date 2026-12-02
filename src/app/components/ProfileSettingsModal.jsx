'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Save,
  Shield,
  SlidersHorizontal,
  Trash2,
  Trophy,
  User,
  X,
} from 'lucide-react';
import {
  compressAvatarImage,
  logoutUserAccount,
  updateUserProfileAndCredentials,
} from '../lib/firebaseService';

export default function ProfileSettingsModal({
  open,
  onClose,
  user,
  certificates = [],
  onUserUpdated,
  onLoggedOut,
  onOpenCertificate,
  isEn = false,
}) {
  const [tab, setTab] = useState('profile'); // 'profile' | 'certs'
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [photoURL, setPhotoURL] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (open && user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
      setPhotoURL(user.photoURL || '');
      setNewPassword('');
      setShowNewPassword(false);
      setMsg('');
      setErr('');
    }
  }, [open, user]);

  if (!open || !user) return null;

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarImage(file);
      setPhotoURL(compressed);
      setErr('');
    } catch {
      setErr(isEn ? 'Failed to process image' : 'تعذر معالجة الصورة');
    }
    e.target.value = '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const updated = await updateUserProfileAndCredentials({
        currentUser: user,
        displayName,
        email,
        newPassword,
        photoURL,
      });
      onUserUpdated?.(updated);
      setNewPassword('');
      setMsg(isEn ? 'Profile & credentials updated successfully' : 'تم حفظ تعديلات الحساب بنجاح');
    } catch (e) {
      setErr(e?.message || (isEn ? 'Failed to save changes' : 'فشل حفظ التعديلات'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logoutUserAccount();
    onLoggedOut?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full min-w-0 max-w-full sm:max-w-lg max-h-[85dvh] sm:h-auto sm:max-h-[90vh] rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-sky-500 bg-slate-800 flex items-center justify-center shrink-0">
              {photoURL ? (
                <img src={photoURL} alt={user.displayName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-sky-400" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm font-bold truncate">{user.displayName}</h2>
                {(user.isVerified || user.isAdmin) && (
                  <BadgeCheck
                    className="w-4 h-4 text-sky-500 shrink-0"
                    title={isEn ? 'Verified Account' : 'حساب موثّق'}
                  />
                )}
                {user.isAdmin && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                    <Shield className="w-3 h-3" />
                    {isEn ? 'Admin' : 'المدير'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="profile-close-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-3 gap-2 px-5 py-3 bg-slate-100/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-center">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Level' : 'المستوى'}</div>
            <div className="text-sm font-bold text-sky-500">{user.level || 1}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Total XP' : 'نقاط الخبرة'}</div>
            <div className="text-sm font-bold text-amber-500 flex items-center justify-center gap-1">
              <Trophy className="w-3.5 h-3.5" />
              {user.xp || 0}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Certificates' : 'الشهادات'}</div>
            <div className="text-sm font-bold text-emerald-500 flex items-center justify-center gap-1">
              <Award className="w-3.5 h-3.5" />
              {certificates.length}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-5 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
              tab === 'profile'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {isEn ? 'Account & Settings' : 'تعديل الحساب والبيانات'}
          </button>
          <button
            type="button"
            onClick={() => setTab('certs')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              tab === 'certs'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{isEn ? `My Certificates (${certificates.length})` : `شهاداتي (${certificates.length})`}</span>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {Array.isArray(user.warnings) && user.warnings.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-500">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? `Admin Warnings (${user.warnings.length})`
                    : `تحذيرات الإدارة (${user.warnings.length})`}
                </span>
              </div>
              <ul className="space-y-1 text-[11px] text-amber-700 dark:text-amber-200">
                {user.warnings.slice(-3).reverse().map((w, idx) => (
                  <li key={w.id || idx} className="flex items-start justify-between gap-2">
                    <span>• {w.reason}</span>
                    {w.createdAt && (
                      <span className="text-[10px] opacity-70 shrink-0">
                        {new Date(w.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {user.permissions?.customEnabled && !user.isAdmin && (
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-500">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{isEn ? 'Custom Account Permissions Active' : 'صلاحيات مخصصة مفعّلة على حسابك'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                <span className={`px-2 py-0.5 rounded ${user.permissions.canChatGroup !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                  {isEn ? 'Group Chat' : 'الشات الجماعي'}: {user.permissions.canChatGroup !== false ? '✓' : '✕'}
                </span>
                <span className={`px-2 py-0.5 rounded ${user.permissions.canChatDirect !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                  {isEn ? 'Direct Chat' : 'الشات الخاص'}: {user.permissions.canChatDirect !== false ? '✓' : '✕'}
                </span>
                <span className={`px-2 py-0.5 rounded ${user.permissions.canPublishProjects !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                  {isEn ? 'Publish Projects' : 'نشر المشاريع'}: {user.permissions.canPublishProjects !== false ? '✓' : '✕'}
                </span>
                <span className={`px-2 py-0.5 rounded ${user.permissions.canCreateCollab !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                  {isEn ? 'Live Collab' : 'العمل الجماعي'}: {user.permissions.canCreateCollab !== false ? '✓' : '✕'}
                </span>
                {user.permissions.canModerateChats && (
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                    {isEn ? 'Chat Moderator ✓' : 'مشرف دردشة ✓'}
                  </span>
                )}
              </div>
            </div>
          )}

          {tab === 'profile' ? (
            <form onSubmit={handleSave} className="space-y-4">
              {msg && (
                <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{msg}</span>
                </div>
              )}
              {err && (
                <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
                  {err}
                </div>
              )}

              {/* Avatar Editor */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    {photoURL ? (
                      <img src={photoURL} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Change Photo' : 'تغيير الصورة الشخصية'}</span>
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                  {photoURL && (
                    <button
                      type="button"
                      onClick={() => setPhotoURL('')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Remove' : 'حذف'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {isEn ? 'Display Name' : 'الاسم'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute end-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 pe-9 text-sm outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {isEn ? 'Email Address' : 'البريد الإلكتروني'}
                </label>
                <div className="relative" dir="ltr">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-10 pr-3.5 py-2 text-sm outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {isEn ? 'New Password (optional)' : 'كلمة المرور الجديدة (اتركها فارغة للإبقاء على الحالية)'}
                </label>
                <div className="relative" dir="ltr">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    dir="ltr"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-10 pr-10 py-2 text-sm outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={showNewPassword ? (isEn ? 'Hide password' : 'إخفاء كلمة المرور') : isEn ? 'Show password' : 'إظهار كلمة المرور'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isEn ? 'Sign Out' : 'تسجيل الخروج'}</span>
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? (isEn ? 'Saving...' : 'جاري الحفظ...') : isEn ? 'Save Changes' : 'حفظ التغييرات'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {certificates.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <Award className="w-10 h-10 text-slate-400 mx-auto opacity-60" />
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn
                      ? 'Complete all levels of any programming language to automatically earn your official certificate!'
                      : 'أكمل جميع مستويات أي لغة برمجة ليتم توليد شهادتك الرسمية تلقائياً!'}
                  </p>
                </div>
              ) : (
                certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate" dir="ltr">
                          {cert.langLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {cert.verificationCode} · {new Date(cert.issuedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenCertificate?.(cert)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0"
                    >
                      {isEn ? 'View' : 'عرض الشهادة'}
                    </button>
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
