'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Ban,
  Bell,
  CheckCircle2,
  Cloud,
  Eye,
  FolderGit2,
  Globe,
  Lock,
  Maximize2,
  MessageCircle,
  Minimize2,
  Search,
  Send,
  Settings2,
  Shield,
  ShieldAlert,
  Sliders,
  Trash2,
  Unlock,
  User,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import {
  adminBroadcastNotification,
  adminClearUserWarnings,
  adminDeleteAllNonAdminUsers,
  adminDeleteUserAccount,
  adminFetchUserActivityDetails,
  adminSetUserBanned,
  adminSetUserVerified,
  adminUpdateChatSettings,
  adminUpdateUserPermissions,
  adminWarnUser,
  deleteCloudProject,
  deleteGroupChatMessage,
  subscribeAllProjectsAdmin,
  subscribeAllUsersAdmin,
  subscribeChatSettings,
  subscribeGroupChatMessages,
  updateCloudProjectSettings,
} from '../lib/firebaseService';
import { DEFAULT_USER_PERMISSIONS, normalizeUserPermissions } from '../lib/adminPermissions';

const PERMISSION_OPTIONS = [
  { key: 'canChat', ar: 'المراسلة في الشات العام والخاص', en: 'Send chat & direct messages' },
  { key: 'canSendAudio', ar: 'إرسال تسجيلات صوتية في الشات', en: 'Send voice notes' },
  { key: 'canPublishProjects', ar: 'حفظ ونشر مشاريع سحابية', en: 'Save & publish cloud projects' },
  { key: 'canCollaborate', ar: 'المشاركة في العمل الجماعي المباشر', en: 'Join & create live collab rooms' },
  { key: 'canModerateChat', ar: 'إشراف الشات (حذف الرسائل وقفل الغرف)', en: 'Moderate chat (delete msgs & lock)' },
  { key: 'canManageProjects', ar: 'صلاحية إدارية إضافية للمشاريع', en: 'Extended project management' },
];

export default function AdminDashboardModal({
  open,
  onClose,
  currentUser,
  onLoadProjectIntoEditor,
  onPreviewCloudProject,
  onNotice,
  isEn = false,
}) {
  const [tab, setTab] = useState('users'); // 'users' | 'chat-locks' | 'projects' | 'overview'
  const [mobilePane, setMobilePane] = useState('list'); // 'list' | 'detail'
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [users, setUsers] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [groupMessages, setGroupMessages] = useState([]);
  const [chatSettings, setChatSettings] = useState({
    groupChatLocked: false,
    directChatLocked: false,
    lockNotice: '',
  });
  const [lockNoticeInput, setLockNoticeInput] = useState('');

  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all'); // 'all' | 'verified' | 'banned' | 'warned' | 'custom_perms'
  const [selectedUserId, setSelectedUserId] = useState('');
  const [userDetails, setUserDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Action states on selected user
  const [warnInput, setWarnInput] = useState('');
  const [banReasonInput, setBanReasonInput] = useState('');
  const [permsDraft, setPermsDraft] = useState({ ...DEFAULT_USER_PERMISSIONS });
  const [confirmDeleteUid, setConfirmDeleteUid] = useState('');
  const [confirmDeleteAllOpen, setConfirmDeleteAllOpen] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [notifRecipient, setNotifRecipient] = useState('all');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifCategory, setNotifCategory] = useState('admin');
  const [notifSending, setNotifSending] = useState(false);

  useEffect(() => {
    if (!open || !currentUser?.isAdmin) return;
    const unsubUsers = subscribeAllUsersAdmin(setUsers);
    const unsubProjects = subscribeAllProjectsAdmin(setAllProjects);
    const unsubMsgs = subscribeGroupChatMessages(setGroupMessages);
    const unsubSettings = subscribeChatSettings((cfg) => {
      setChatSettings(cfg);
      setLockNoticeInput(cfg.lockNotice || '');
    });
    return () => {
      unsubUsers?.();
      unsubProjects?.();
      unsubMsgs?.();
      unsubSettings?.();
    };
  }, [open, currentUser?.isAdmin]);

  useEffect(() => {
    if (!open || !selectedUserId) {
      setUserDetails(null);
      return;
    }
    let cancelled = false;
    setLoadingDetails(true);
    adminFetchUserActivityDetails(selectedUserId)
      .then((res) => {
        if (!cancelled) setUserDetails(res);
      })
      .catch(() => {
        if (!cancelled) setUserDetails(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetails(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, selectedUserId]);

  const selectedUser = useMemo(
    () => users.find((u) => u.uid === selectedUserId) || null,
    [users, selectedUserId]
  );

  useEffect(() => {
    if (selectedUser) {
      setPermsDraft(normalizeUserPermissions(selectedUser.permissions));
      setBanReasonInput(selectedUser.banReason || '');
      setWarnInput('');
      setConfirmDeleteUid('');
    }
  }, [selectedUser?.uid, selectedUser?.updatedAt]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (userFilter === 'verified' && !u.isVerified) return false;
      if (userFilter === 'banned' && !u.isBanned) return false;
      if (userFilter === 'warned' && !(u.warningsCount > 0)) return false;
      if (userFilter === 'custom_perms' && !u.permissions?.customEnabled) return false;
      if (!q) return true;
      return (
        String(u.displayName || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.uid || '').toLowerCase().includes(q)
      );
    });
  }, [users, search, userFilter]);

  const stats = useMemo(() => {
    return {
      totalUsers: users.length,
      verifiedCount: users.filter((u) => u.isVerified).length,
      bannedCount: users.filter((u) => u.isBanned).length,
      warnedCount: users.filter((u) => (u.warningsCount || 0) > 0).length,
      totalProjects: allProjects.length,
      privateProjects: allProjects.filter((p) => p.visibility === 'private').length,
      activeMessages: groupMessages.filter((m) => !m.deleted).length,
    };
  }, [users, allProjects, groupMessages]);

  if (!open || !currentUser?.isAdmin) return null;

  const refreshSelectedDetails = async (uid) => {
    if (!uid) return;
    try {
      const res = await adminFetchUserActivityDetails(uid);
      setUserDetails(res);
    } catch {}
  };

  const handleToggleVerified = async (target) => {
    setBusyAction(`verify_${target.uid}`);
    try {
      const next = !target.isVerified;
      await adminSetUserVerified(currentUser, target.uid, next);
      onNotice?.(
        next
          ? isEn
            ? `Verified badge granted to ${target.displayName}`
            : `تم توثيق حساب ${target.displayName} ومنحه علامة التوثيق ✓`
          : isEn
            ? `Verified badge removed from ${target.displayName}`
            : `تمت إزالة علامة التوثيق من ${target.displayName}`
      );
      if (selectedUserId === target.uid) refreshSelectedDetails(target.uid);
    } catch (err) {
      onNotice?.(err?.message || 'Action failed');
    } finally {
      setBusyAction('');
    }
  };

  const handleSendWarning = async (target, customReason) => {
    const reason = (customReason ?? warnInput).trim();
    if (!reason) {
      onNotice?.(isEn ? 'Please enter a warning message' : 'يرجى كتابة سبب التحذير أولاً');
      return;
    }
    setBusyAction(`warn_${target.uid}`);
    try {
      await adminWarnUser(currentUser, target.uid, reason);
      setWarnInput('');
      onNotice?.(
        isEn
          ? `Warning sent to ${target.displayName}`
          : `تم إرسال التحذير إلى ${target.displayName} بنجاح`
      );
      await refreshSelectedDetails(target.uid);
    } catch (err) {
      onNotice?.(err?.message || 'Warning failed');
    } finally {
      setBusyAction('');
    }
  };

  const handleClearWarnings = async (target) => {
    setBusyAction(`clearwarn_${target.uid}`);
    try {
      await adminClearUserWarnings(currentUser, target.uid);
      onNotice?.(isEn ? 'Warnings cleared' : 'تم مسح تحذيرات المستخدم');
      await refreshSelectedDetails(target.uid);
    } finally {
      setBusyAction('');
    }
  };

  const handleToggleBan = async (target) => {
    if (target.isAdmin) {
      onNotice?.(isEn ? 'Cannot ban primary admin account' : 'لا يمكن حظر حساب الأدمن الرئيسي');
      return;
    }
    setBusyAction(`ban_${target.uid}`);
    try {
      const nextBan = !target.isBanned;
      await adminSetUserBanned(currentUser, target.uid, nextBan, banReasonInput);
      onNotice?.(
        nextBan
          ? isEn
            ? `${target.displayName} has been banned`
            : `تم حظر ${target.displayName} ومنعه من الدخول والمراسلة`
          : isEn
            ? `${target.displayName} has been unbanned`
            : `تم فك الحظر عن ${target.displayName}`
      );
      await refreshSelectedDetails(target.uid);
    } catch (err) {
      onNotice?.(err?.message || 'Ban action failed');
    } finally {
      setBusyAction('');
    }
  };

  const handleSavePermissions = async (target, overrideDraft) => {
    setBusyAction(`perms_${target.uid}`);
    try {
      const draftToSave = overrideDraft || permsDraft;
      await adminUpdateUserPermissions(currentUser, target.uid, draftToSave);
      onNotice?.(
        draftToSave.customEnabled
          ? isEn
            ? `Custom permissions updated for ${target.displayName}`
            : `تم حفظ الصلاحيات المخصصة للمستخدم ${target.displayName}`
          : isEn
            ? `Reset ${target.displayName} to standard default permissions`
            : `تمت إعادة ${target.displayName} للصلاحيات القياسية الافتراضية`
      );
    } catch (err) {
      onNotice?.(err?.message || 'Permission update failed');
    } finally {
      setBusyAction('');
    }
  };

  const handleDeleteUser = async (target) => {
    if (target.isAdmin) {
      onNotice?.(isEn ? 'Cannot delete primary admin account' : 'لا يمكن حذف حساب الأدمن الرئيسي');
      return;
    }
    setBusyAction(`delete_${target.uid}`);
    try {
      await adminDeleteUserAccount(currentUser, target.uid);
      if (selectedUserId === target.uid) {
        setSelectedUserId('');
        setUserDetails(null);
      }
      setConfirmDeleteUid('');
      onNotice?.(
        isEn
          ? `Deleted user ${target.displayName}`
          : `تم حذف حساب ${target.displayName} من الموقع نهائياً`
      );
    } catch (err) {
      onNotice?.(err?.message || 'Delete failed');
    } finally {
      setBusyAction('');
    }
  };

  const handleDeleteAllNonAdminUsers = async () => {
    setBusyAction('delete_all_users');
    try {
      const res = await adminDeleteAllNonAdminUsers(currentUser);
      setSelectedUserId('');
      setUserDetails(null);
      setConfirmDeleteAllOpen(false);
      onNotice?.(
        isEn
          ? `Deleted ${res.deletedCount} non-admin user(s)`
          : `تم حذف ${res.deletedCount} حساب مستخدم والاحتفاظ بحساب المدير فقط`
      );
    } catch (err) {
      onNotice?.(err?.message || 'Bulk delete failed');
    } finally {
      setBusyAction('');
    }
  };

  const handleToggleChatLock = async (field) => {
    setBusyAction(`chatlock_${field}`);
    try {
      const nextVal = !chatSettings[field];
      await adminUpdateChatSettings(currentUser, {
        [field]: nextVal,
        lockNotice: lockNoticeInput.trim(),
      });
      if (field === 'groupChatLocked') {
        onNotice?.(
          nextVal
            ? isEn
              ? 'Group chat locked — ONLY Verified users & Admins can send messages'
              : 'تم قفل الشات الجماعي — المراسلة الآن للموثّقين ✓ والأدمن فقط!'
            : isEn
              ? 'Group chat unlocked for everyone'
              : 'تم فتح الشات الجماعي للجميع'
        );
      } else {
        onNotice?.(
          nextVal
            ? isEn
              ? 'Direct chats locked — ONLY Verified users & Admins can send messages'
              : 'تم قفل الشات الخاص — المراسلة الآن للموثّقين ✓ والأدمن فقط!'
            : isEn
              ? 'Direct chats unlocked for everyone'
              : 'تم فتح الشات الخاص للجميع'
        );
      }
    } catch (err) {
      onNotice?.(err?.message || 'Failed to update chat lock');
    } finally {
      setBusyAction('');
    }
  };

  const handleSaveLockNotice = async () => {
    setBusyAction('lock_notice');
    try {
      await adminUpdateChatSettings(currentUser, {
        lockNotice: lockNoticeInput.trim(),
      });
      onNotice?.(isEn ? 'Lock banner notice saved' : 'تم حفظ رسالة إشعار القفل');
    } finally {
      setBusyAction('');
    }
  };

  const handleSendAdminNotification = async (e) => {
    e?.preventDefault?.();
    if (!notifTitle.trim() || !notifMessage.trim()) {
      onNotice?.(isEn ? 'Enter notification title and message' : 'يرجى إدخال عنوان ونص الإشعار');
      return;
    }
    setNotifSending(true);
    try {
      await adminBroadcastNotification(currentUser, {
        recipientId: notifRecipient || 'all',
        title: notifTitle.trim(),
        message: notifMessage.trim(),
        category: notifCategory,
      });
      setNotifTitle('');
      setNotifMessage('');
      onNotice?.(
        notifRecipient === 'all'
          ? isEn
            ? 'Notification broadcast to all users!'
            : 'تم إرسال الإشعار لجميع المستخدمين!'
          : isEn
            ? 'Notification sent to user!'
            : 'تم إرسال الإشعار للمستخدم بنجاح!'
      );
    } catch (err) {
      onNotice?.(err?.message || 'Failed to send notification');
    } finally {
      setNotifSending(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm ${
        isFullscreen ? 'p-0' : 'p-2.5 sm:p-3'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Admin Control Center' : 'لوحة تحكم الأدمن'}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-testid="admin-dashboard-modal"
        className={`w-full min-w-0 flex flex-col bg-white dark:bg-[#0b1220] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden ${
          isFullscreen
            ? 'h-[100dvh] rounded-none border-0'
            : 'max-h-[88dvh] sm:h-[94vh] sm:max-w-6xl rounded-xl sm:rounded-2xl border border-amber-500/35'
        }`}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-l from-amber-500/10 via-slate-50 to-slate-50 dark:from-amber-500/15 dark:via-[#11192b] dark:to-[#11192b]">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 text-amber-500 border border-amber-500/35 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold flex items-center gap-2 truncate">
                <span className="truncate">{isEn ? 'Admin Control Center' : 'لوحة تحكم الأدمن الكاملة'}</span>
                <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 text-[10px] font-bold shrink-0">
                  {currentUser.displayName}
                </span>
              </h2>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isEn
                  ? 'Full user inspection, warnings, bans, deletion, verification badges, optional permissions & verified-only chat locks'
                  : 'معرفة كل التفاصيل وإدارة المستخدمين والتحذير والحذف ومنح التوثيق ✓ وتحديد الصلاحيات وقفل الشاتات للموثقين فقط'}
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
              data-testid="admin-close-btn"
              onClick={onClose}
              aria-label={isEn ? 'Close' : 'إغلاق'}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-500 hover:text-white text-xs font-bold transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
              <span>{isEn ? 'Exit' : 'خروج'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs + Quick Chat Lock Status */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a]">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'users', icon: Users, ar: `المستخدمون (${users.length})`, en: `Users (${users.length})` },
              { id: 'chat-locks', icon: Lock, ar: 'أقفال الشاتات والمراقبة', en: 'Chat Locks & Feed' },
              { id: 'projects', icon: FolderGit2, ar: `كل المشاريع (${allProjects.length})`, en: `All Projects (${allProjects.length})` },
              { id: 'notifications', icon: Bell, ar: 'إرسال إشعار', en: 'Send Alert' },
              { id: 'overview', icon: Sliders, ar: 'الإحصائيات الشاملة', en: 'Site Overview' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`admin-tab-${item.id}`}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    tab === item.id
                      ? 'bg-amber-600 text-white shadow'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-amber-500/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{isEn ? item.en : item.ar}</span>
                </button>
              );
            })}
          </div>

          {/* 1-Click Group Chat Lock Pill */}
          <button
            type="button"
            data-testid="admin-quick-lock-group"
            disabled={busyAction === 'chatlock_groupChatLocked'}
            onClick={() => handleToggleChatLock('groupChatLocked')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border ${
              chatSettings.groupChatLocked
                ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500'
                : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
            }`}
          >
            {chatSettings.groupChatLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span>
              {chatSettings.groupChatLocked
                ? isEn
                  ? 'Group Chat: Verified Only ✓'
                  : 'الشات العام مقفول (للموثقين فقط ✓)'
                : isEn
                  ? 'Lock Group Chat (Verified Only)'
                  : 'قفل الشات العام للموثقين فقط'}
            </span>
          </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {/* TAB 1: USERS + FULL INSPECTOR */}
          {tab === 'users' && (
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
              {/* Left Users List */}
              <div
                className={`${
                  mobilePane === 'list' ? 'flex flex-1 lg:flex-none' : 'hidden lg:flex'
                } lg:w-[42%] shrink-0 lg:border-e border-slate-200 dark:border-slate-800 flex-col min-h-0`}
              >
                <div className="p-3 space-y-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={isEn ? 'Search users by name, email, or UID...' : 'ابحث بالاسم أو البريد أو المعرّف...'}
                      className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {[
                      { id: 'all', ar: 'الكل', en: 'All' },
                      { id: 'verified', ar: `موثّقين (${stats.verifiedCount})`, en: `Verified (${stats.verifiedCount})` },
                      { id: 'warned', ar: `محذّرين (${stats.warnedCount})`, en: `Warned (${stats.warnedCount})` },
                      { id: 'banned', ar: `محظورين (${stats.bannedCount})`, en: `Banned (${stats.bannedCount})` },
                      { id: 'custom_perms', ar: 'صلاحيات مخصصة', en: 'Custom Perms' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setUserFilter(f.id)}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                          userFilter === f.id
                            ? 'bg-amber-600 text-white'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isEn ? f.en : f.ar}
                      </button>
                    ))}
                  </div>
                  {users.some((u) => !u.isAdmin) && (
                    <div className="pt-1">
                      {confirmDeleteAllOpen ? (
                        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-[11px]">
                          <span className="font-bold text-rose-500">
                            {isEn ? 'Delete ALL non-admin users?' : 'تأكيد حذف كل الأعضاء ماعدا المدير؟'}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={busyAction === 'delete_all_users'}
                              onClick={handleDeleteAllNonAdminUsers}
                              className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
                            >
                              {isEn ? 'Confirm' : 'تأكيد'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAllOpen(false)}
                              className="px-2 py-1 rounded-lg border border-slate-400/40"
                            >
                              {isEn ? 'Cancel' : 'إلغاء'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteAllOpen(true)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-[11px] font-bold transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>
                            {isEn ? 'Delete All Users Except Admin' : 'حذف جميع المستخدمين ماعدا المدير'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredUsers.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      {isEn ? 'No matching users found.' : 'لا يوجد مستخدمون مطابقون للبحث.'}
                    </div>
                  ) : (
                    filteredUsers.map((u) => {
                      const isSel = selectedUserId === u.uid;
                      return (
                        <div
                          key={u.uid}
                          data-testid={`admin-user-row-${u.uid}`}
                          onClick={() => {
                            setSelectedUserId(u.uid);
                            setMobilePane('detail');
                          }}
                          className={`p-3 cursor-pointer transition-colors flex items-center justify-between gap-2.5 ${
                            isSel
                              ? 'bg-amber-500/15 border-s-4 border-amber-500'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-900/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-800 flex items-center justify-center shrink-0">
                              {u.photoURL ? (
                                <img src={u.photoURL} alt={u.displayName} className="w-full h-full object-cover" />
                              ) : (
                                <User className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-bold truncate">{u.displayName}</span>
                                {(u.isVerified || u.isAdmin) && (
                                  <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" title={isEn ? 'Verified' : 'موثّق'} />
                                )}
                                {u.isAdmin && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 text-[9px] font-bold">
                                    Admin
                                  </span>
                                )}
                                {u.isBanned && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-500 text-[9px] font-bold">
                                    {isEn ? 'Banned' : 'محظور'}
                                  </span>
                                )}
                                {(u.warningsCount || 0) > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 text-[9px] font-bold">
                                    ⚠ {u.warningsCount}
                                  </span>
                                )}
                                {u.permissions?.customEnabled && (
                                  <span className="px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-400 text-[9px] font-bold">
                                    {isEn ? 'Custom' : 'صلاحيات'}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                                {u.email}
                              </div>
                            </div>
                          </div>

                          <div className="text-end shrink-0 text-[10px] font-mono text-slate-500">
                            <div className="text-amber-500 font-bold">{u.xp || 0} XP</div>
                            <div>L{u.level || 1}</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Full Inspector & Controls */}
              <div
                className={`${
                  mobilePane === 'detail' ? 'block' : 'hidden lg:block'
                } flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5 bg-white dark:bg-[#0b1220]`}
              >
                <div className="lg:hidden pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setMobilePane('list')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-500 text-xs font-bold"
                  >
                    {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    <span>{isEn ? 'Back to Users' : 'رجوع لقائمة الأعضاء'}</span>
                  </button>
                </div>
                {!selectedUser ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3 text-slate-500">
                    <Users className="w-12 h-12 opacity-40 text-amber-500" />
                    <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {isEn ? 'Select any user to inspect & manage' : 'اختر أي مستخدم من القائمة لمعرفة كل شيء عنه وإدارته'}
                    </div>
                    <p className="text-xs max-w-md">
                      {isEn
                        ? 'View all projects (public & private), certificates, chat messages, grant verified badge ✓, issue warnings, assign optional permissions, ban, or delete.'
                        : 'يمكنك رؤية مشاريعه العامة والخاصة وشهاداته ورسائله وتوجيه تحذير له أو حظره أو حذفه أو منحه علامة التوثيق ✓ أو تحديد صلاحيات مخصصة أو تركها افتراضية.'}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* User Identity Card & Quick Top Actions */}
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-amber-500/60 bg-slate-800 flex items-center justify-center shrink-0">
                          {selectedUser.photoURL ? (
                            <img src={selectedUser.photoURL} alt={selectedUser.displayName} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-6 h-6 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-base font-bold truncate">{selectedUser.displayName}</h3>
                            {(selectedUser.isVerified || selectedUser.isAdmin) && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-500 text-[10px] font-bold">
                                <BadgeCheck className="w-3.5 h-3.5" />
                                {isEn ? 'Verified' : 'موثّق'}
                              </span>
                            )}
                            {selectedUser.isBanned && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 text-[10px] font-bold">
                                <Ban className="w-3 h-3" />
                                {isEn ? 'Banned' : 'محظور'}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate" dir="ltr">
                            {selectedUser.email}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono truncate" dir="ltr">
                            UID: {selectedUser.uid} · Joined: {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : '-'}
                          </div>
                        </div>
                      </div>

                      {/* Quick Verify & Delete Buttons */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          data-testid="admin-toggle-verify-btn"
                          disabled={busyAction === `verify_${selectedUser.uid}`}
                          onClick={() => handleToggleVerified(selectedUser)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                            selectedUser.isVerified
                              ? 'bg-sky-600 hover:bg-sky-500 text-white'
                              : 'border border-sky-500/45 text-sky-600 dark:text-sky-400 hover:bg-sky-500/15'
                          }`}
                        >
                          <BadgeCheck className="w-4 h-4" />
                          <span>
                            {selectedUser.isVerified
                              ? isEn
                                ? 'Verified ✓ (Revoke)'
                                : 'موثّق ✓ (إلغاء التوثيق)'
                              : isEn
                                ? 'Grant Verified Badge ✓'
                                : 'منح علامة التوثيق ✓'}
                          </span>
                        </button>

                        {!selectedUser.isAdmin && (
                          confirmDeleteUid === selectedUser.uid ? (
                            <div className="flex items-center gap-1.5 bg-rose-500/15 border border-rose-500/40 rounded-xl px-2.5 py-1.5">
                              <span className="text-[11px] font-bold text-rose-500">
                                {isEn ? 'Confirm delete?' : 'تأكيد الحذف؟'}
                              </span>
                              <button
                                type="button"
                                data-testid="admin-confirm-delete-user-btn"
                                onClick={() => handleDeleteUser(selectedUser)}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold"
                              >
                                {isEn ? 'Yes, Delete' : 'نعم، احذف'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUid('')}
                                className="px-2 py-1 rounded-lg text-[11px] border border-slate-500/40"
                              >
                                {isEn ? 'Cancel' : 'إلغاء'}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              data-testid="admin-delete-user-btn"
                              onClick={() => setConfirmDeleteUid(selectedUser.uid)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/45 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 text-xs font-bold"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>{isEn ? 'Delete User' : 'حذف المستخدم'}</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {/* Metrics Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                      <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
                        <div className="text-[10px] text-slate-500">{isEn ? 'XP & Level' : 'النقاط والمستوى'}</div>
                        <div className="text-sm font-bold text-amber-500 font-mono">{selectedUser.xp || 0} XP · L{selectedUser.level || 1}</div>
                      </div>
                      <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
                        <div className="text-[10px] text-slate-500">{isEn ? 'Lessons / Certs' : 'الدروس / الشهادات'}</div>
                        <div className="text-sm font-bold text-emerald-500 font-mono">
                          {selectedUser.levelsCompletedCount || 0} · {userDetails?.certificates?.length ?? selectedUser.certificatesCount ?? 0}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
                        <div className="text-[10px] text-slate-500">{isEn ? 'Cloud Projects' : 'المشاريع السحابية'}</div>
                        <div className="text-sm font-bold text-sky-500 font-mono">
                          {loadingDetails ? '...' : userDetails?.projects?.length ?? 0}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
                        <div className="text-[10px] text-slate-500">{isEn ? 'Sent Messages' : 'الرسائل المرسلة'}</div>
                        <div className="text-sm font-bold text-violet-500 font-mono">
                          {loadingDetails
                            ? '...'
                            : (userDetails?.groupMessages?.length || 0) + (userDetails?.directMessages?.length || 0)}
                        </div>
                      </div>
                    </div>

                    {/* Warnings & Ban Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Issue Warning */}
                      <div className="p-4 rounded-2xl border border-orange-500/30 bg-orange-500/5 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs font-bold text-orange-500">
                            <AlertTriangle className="w-4 h-4" />
                            <span>
                              {isEn
                                ? `Warnings (${selectedUser.warningsCount || 0})`
                                : `تحذيرات المستخدم (${selectedUser.warningsCount || 0})`}
                            </span>
                          </div>
                          {(selectedUser.warningsCount || 0) > 0 && (
                            <button
                              type="button"
                              onClick={() => handleClearWarnings(selectedUser)}
                              className="text-[11px] text-slate-400 hover:text-white underline"
                            >
                              {isEn ? 'Clear all' : 'مسح الكل'}
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {[
                            isEn ? 'Follow community chat rules' : 'الالتزام بقوانين الشات العام',
                            isEn ? 'Avoid spam messages' : 'تجنب تكرار الرسائل المزعجة',
                            isEn ? 'Final warning before ban' : 'تحذير أخير قبل حظر الحساب',
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setWarnInput(preset)}
                              className="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] hover:border-orange-500"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            data-testid="admin-warn-input"
                            value={warnInput}
                            onChange={(e) => setWarnInput(e.target.value)}
                            placeholder={isEn ? 'Write warning message...' : 'اكتب نص التحذير الذي سيظهر للمستخدم...'}
                            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs outline-none focus:border-orange-500"
                          />
                          <button
                            type="button"
                            data-testid="admin-send-warn-btn"
                            disabled={busyAction === `warn_${selectedUser.uid}`}
                            onClick={() => handleSendWarning(selectedUser)}
                            className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shrink-0"
                          >
                            {isEn ? 'Warn' : 'إرسال تحذير'}
                          </button>
                        </div>

                        {Array.isArray(selectedUser.warnings) && selectedUser.warnings.length > 0 && (
                          <div className="max-h-28 overflow-y-auto space-y-1.5 pt-1">
                            {selectedUser.warnings.map((w) => (
                              <div key={w.id} className="p-2 rounded-lg bg-black/15 text-[11px] flex items-center justify-between gap-2">
                                <span className="text-orange-300">{w.reason}</span>
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  {w.createdAt ? new Date(w.createdAt).toLocaleDateString() : ''}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Ban / Unban */}
                      <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-500/5 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-rose-500">
                          <Ban className="w-4 h-4" />
                          <span>{isEn ? 'Account Suspension / Ban' : 'حظر ومنع الحساب'}</span>
                        </div>
                        <input
                          type="text"
                          value={banReasonInput}
                          onChange={(e) => setBanReasonInput(e.target.value)}
                          disabled={selectedUser.isAdmin}
                          placeholder={isEn ? 'Ban reason (optional)...' : 'سبب الحظر (اختياري)...'}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs outline-none focus:border-rose-500"
                        />
                        <button
                          type="button"
                          data-testid="admin-ban-toggle-btn"
                          disabled={selectedUser.isAdmin || busyAction === `ban_${selectedUser.uid}`}
                          onClick={() => handleToggleBan(selectedUser)}
                          className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 ${
                            selectedUser.isBanned
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'bg-rose-600 hover:bg-rose-500 text-white'
                          }`}
                        >
                          {selectedUser.isBanned ? (
                            <>
                              <UserCheck className="w-4 h-4" />
                              <span>{isEn ? 'Unban Account' : 'فك الحظر عن الحساب'}</span>
                            </>
                          ) : (
                            <>
                              <UserX className="w-4 h-4" />
                              <span>{isEn ? 'Ban & Block Account' : 'حظر الحساب فوراً'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Optional Custom Permissions ("وممكن أحددله صلاحيات وممكن لأ") */}
                    <div className="p-4 rounded-2xl border border-violet-500/30 bg-violet-500/5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-violet-500">
                          <Settings2 className="w-4 h-4" />
                          <span>
                            {isEn
                              ? 'User Permissions (Optional Custom Override)'
                              : 'تحديد الصلاحيات للمستخدم (اختياري: مخصصة أو افتراضية)'}
                          </span>
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                          <input
                            type="checkbox"
                            data-testid="admin-custom-perms-toggle"
                            checked={Boolean(permsDraft.customEnabled)}
                            disabled={selectedUser.isAdmin}
                            onChange={(e) => {
                              const next = { ...permsDraft, customEnabled: e.target.checked };
                              setPermsDraft(next);
                              handleSavePermissions(selectedUser, next);
                            }}
                            className="accent-violet-500 w-4 h-4 rounded"
                          />
                          <span>
                            {permsDraft.customEnabled
                              ? isEn
                                ? 'Custom Permissions Active'
                                : 'تفعيل صلاحيات مخصصة ✓'
                              : isEn
                                ? 'Standard Default Permissions'
                                : 'صلاحيات قياسية افتراضية (بدون تخصيص)'}
                          </span>
                        </label>
                      </div>

                      {permsDraft.customEnabled && (
                        <div className="space-y-3 pt-1">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {PERMISSION_OPTIONS.map((opt) => (
                              <label
                                key={opt.key}
                                className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 text-xs cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(permsDraft[opt.key])}
                                  onChange={(e) =>
                                    setPermsDraft((prev) => ({
                                      ...prev,
                                      [opt.key]: e.target.checked,
                                    }))
                                  }
                                  className="accent-violet-500 w-4 h-4"
                                />
                                <span>{isEn ? opt.en : opt.ar}</span>
                              </label>
                            ))}
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              data-testid="admin-save-perms-btn"
                              disabled={busyAction === `perms_${selectedUser.uid}`}
                              onClick={() => handleSavePermissions(selectedUser)}
                              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                            >
                              {isEn ? 'Save User Permissions' : 'حفظ صلاحيات المستخدم'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Full Activity Inspection: Projects (Public & Private), Certificates, Recent Messages */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                        <Eye className="w-4 h-4 text-sky-500" />
                        <span>
                          {isEn
                            ? 'Complete User Data & Activity (Projects, Certificates, Messages)'
                            : 'كشف كامل لنشاط المستخدم (كل المشاريع العامة والخاصة + الشهادات + الرسائل)'}
                        </span>
                      </h4>

                      {/* User Cloud Projects */}
                      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 space-y-2.5">
                        <div className="text-xs font-bold flex items-center justify-between">
                          <span>
                            {isEn
                              ? `Cloud Projects (${userDetails?.projects?.length || 0})`
                              : `مشاريع المستخدم السحابية (${userDetails?.projects?.length || 0})`}
                          </span>
                        </div>
                        {loadingDetails ? (
                          <div className="text-xs text-slate-500">{isEn ? 'Loading...' : 'جاري التحميل...'}</div>
                        ) : !userDetails?.projects?.length ? (
                          <div className="text-xs text-slate-500">{isEn ? 'No saved projects.' : 'لا توجد مشاريع محفوظة لهذا المستخدم.'}</div>
                        ) : (
                          <div className="space-y-2 max-h-52 overflow-y-auto">
                            {userDetails.projects.map((p) => (
                              <div
                                key={p.id}
                                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold flex items-center gap-1.5">
                                    {p.visibility === 'private' ? (
                                      <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                    ) : (
                                      <Globe className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                    )}
                                    <span className="truncate">{p.name}</span>
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">
                                      {p.fileCount || Object.keys(p.files || {}).length} files
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 font-mono" dir="ltr">
                                    ID: {p.id} · {p.visibility}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {onPreviewCloudProject && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onPreviewCloudProject(p);
                                        onClose();
                                      }}
                                      className="px-2 py-1 rounded-lg bg-sky-600 text-white text-[11px] font-semibold"
                                    >
                                      {isEn ? 'Preview' : 'معاينة'}
                                    </button>
                                  )}
                                  {onLoadProjectIntoEditor && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onLoadProjectIntoEditor(p);
                                        onClose();
                                      }}
                                      className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold"
                                    >
                                      {isEn ? 'Open Code' : 'فتح الكود'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await deleteCloudProject(p.id);
                                      await refreshSelectedDetails(selectedUser.uid);
                                      onNotice?.(isEn ? 'Project deleted by admin' : 'تم حذف المشروع من السحابة');
                                    }}
                                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15"
                                    title={isEn ? 'Delete project' : 'حذف المشروع'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Certificates & Completed Languages */}
                      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 space-y-2">
                        <div className="text-xs font-bold flex items-center gap-2">
                          <Award className="w-4 h-4 text-emerald-500" />
                          <span>
                            {isEn
                              ? `Earned Certificates (${userDetails?.certificates?.length || 0})`
                              : `الشهادات المكتسبة (${userDetails?.certificates?.length || 0})`}
                          </span>
                        </div>
                        {!userDetails?.certificates?.length ? (
                          <div className="text-xs text-slate-500">{isEn ? 'No certificates earned yet.' : 'لا توجد شهادات بعد.'}</div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {userDetails.certificates.map((c) => (
                              <span
                                key={c.id}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-[11px] font-mono"
                              >
                                {c.langLabel} ({c.verificationCode})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CHAT LOCKS & MODERATION */}
          {tab === 'chat-locks' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-sky-500" />
                      <div>
                        <div className="text-sm font-bold">{isEn ? 'Global Group Chat Lock' : 'قفل الشات الجماعي العام'}</div>
                        <div className="text-[11px] text-slate-500">
                          {isEn
                            ? 'When locked, only Verified users ✓ & Admins can chat'
                            : 'عند القفل: المراسلة متاحة فقط لمن عليهم علامة التوثيق ✓ والأدمن'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="admin-lock-group-btn"
                      onClick={() => handleToggleChatLock('groupChatLocked')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 ${
                        chatSettings.groupChatLocked
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {chatSettings.groupChatLocked
                        ? isEn
                          ? 'Locked (Verified Only) — Unlock'
                          : 'مقفول للموثقين ✓ — اضغط للفتح'
                        : isEn
                          ? 'Open — Click to Lock'
                          : 'مفتوح للجميع — اضغط للقفل'}
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-emerald-500" />
                      <div>
                        <div className="text-sm font-bold">{isEn ? 'Private Direct Messages Lock' : 'قفل الشات الخاص (الرسائل المباشرة)'}</div>
                        <div className="text-[11px] text-slate-500">
                          {isEn
                            ? 'Restrict private DMs to Verified users ✓ & Admins only'
                            : 'عند القفل: يمنع إرسال رسائل خاصة إلا للحسابات الموثقة ✓ والأدمن'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="admin-lock-dm-btn"
                      onClick={() => handleToggleChatLock('directChatLocked')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 ${
                        chatSettings.directChatLocked
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {chatSettings.directChatLocked
                        ? isEn
                          ? 'Locked (Verified Only) — Unlock'
                          : 'مقفول للموثقين ✓ — اضغط للفتح'
                        : isEn
                          ? 'Open — Click to Lock'
                          : 'مفتوح للجميع — اضغط للقفل'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Custom Lock Notice */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-2">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {isEn ? 'Optional Notice Shown When Chat Is Locked' : 'رسالة توضيحية اختيارية تظهر للأعضاء عند قفل الشات'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={lockNoticeInput}
                    onChange={(e) => setLockNoticeInput(e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g. Chat is currently restricted to verified members only.'
                        : 'مثال: الشات مقفول حالياً بأمر الإدارة والمراسلة متاحة للموثّقين فقط ✓'
                    }
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleSaveLockNotice}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
                  >
                    {isEn ? 'Save Notice' : 'حفظ الرسالة'}
                  </button>
                </div>
              </div>

              {/* Global Chat Moderation Feed */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isEn ? 'Recent Global Chat Messages (Delete Any Message)' : 'أحدث رسائل الشات العام (مراقبة وحذف أي رسالة)'}
                </h3>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 max-h-80 overflow-y-auto">
                  {groupMessages.filter((m) => !m.deleted).length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      {isEn ? 'No active messages in global chat.' : 'لا توجد رسائل حالية في الشات العام.'}
                    </div>
                  ) : (
                    groupMessages
                      .filter((m) => !m.deleted)
                      .slice()
                      .reverse()
                      .map((m) => (
                        <div key={m.id} className="p-3 flex items-center justify-between gap-3 text-xs">
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-bold flex items-center gap-1.5">
                              <span>{m.senderName}</span>
                              {m.senderVerified && <BadgeCheck className="w-3.5 h-3.5 text-sky-500" />}
                              <span className="text-[10px] font-normal text-slate-400">
                                {m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}
                              </span>
                            </div>
                            <div className="text-slate-600 dark:text-slate-300 truncate">
                              {m.type === 'audio' ? (isEn ? '[Voice Message]' : '[تسجيل صوتي]') : m.text}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteGroupChatMessage(m.id)}
                            className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/15 shrink-0"
                            title={isEn ? 'Delete message' : 'حذف الرسالة'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ALL PROJECTS (PUBLIC & PRIVATE) */}
          {tab === 'projects' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isEn
                  ? 'Full visibility over all public and private projects stored on Firebase.'
                  : 'رؤية شاملة لجميع المشاريع المحفوظة على الموقع (العامة والخاصة) مع صلاحية المعاينة والتعديل والحذف.'}
              </div>
              {allProjects.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">
                  {isEn ? 'No cloud projects saved yet.' : 'لا توجد مشاريع سحابية بعد.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {allProjects.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-sm flex items-center gap-1.5">
                            {p.visibility === 'private' ? (
                              <Lock className="w-4 h-4 text-amber-500 shrink-0" />
                            ) : (
                              <Globe className="w-4 h-4 text-emerald-500 shrink-0" />
                            )}
                            <span className="truncate">{p.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {isEn ? 'Owner:' : 'المالك:'} {p.ownerName} · {p.fileCount || 0} {isEn ? 'files' : 'ملف'}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            p.visibility === 'private'
                              ? 'bg-amber-500/20 text-amber-500'
                              : 'bg-emerald-500/20 text-emerald-500'
                          }`}
                        >
                          {p.visibility === 'private' ? (isEn ? 'Private' : 'خاص') : isEn ? 'Public' : 'عام'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {onPreviewCloudProject && (
                          <button
                            type="button"
                            onClick={() => {
                              onPreviewCloudProject(p);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
                          >
                            {isEn ? 'Preview' : 'معاينة'}
                          </button>
                        )}
                        {onLoadProjectIntoEditor && (
                          <button
                            type="button"
                            onClick={() => {
                              onLoadProjectIntoEditor(p);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                          >
                            {isEn ? 'Open Code' : 'فتح الكود'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            updateCloudProjectSettings(p.id, {
                              visibility: p.visibility === 'private' ? 'public' : 'private',
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-amber-500/40 text-amber-600 dark:text-amber-400 text-xs font-semibold"
                        >
                          {p.visibility === 'private'
                            ? isEn
                              ? 'Make Public'
                              : 'جعله عام'
                            : isEn
                              ? 'Make Private'
                              : 'جعله خاص'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCloudProject(p.id);
                            onNotice?.(isEn ? 'Project deleted' : 'تم حذف المشروع');
                          }}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15 ms-auto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: OVERVIEW STATS */}
          {tab === 'overview' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {[
                  { labelAr: 'إجمالي الأعضاء', labelEn: 'Total Users', val: stats.totalUsers, color: 'text-sky-500', icon: Users },
                  { labelAr: 'الحسابات الموثّقة ✓', labelEn: 'Verified Users', val: stats.verifiedCount, color: 'text-emerald-500', icon: BadgeCheck },
                  { labelAr: 'الحسابات المحظورة', labelEn: 'Banned Users', val: stats.bannedCount, color: 'text-rose-500', icon: Ban },
                  { labelAr: 'أعضاء لديهم تحذيرات', labelEn: 'Warned Users', val: stats.warnedCount, color: 'text-orange-500', icon: AlertTriangle },
                  { labelAr: 'كل المشاريع السحابية', labelEn: 'All Cloud Projects', val: stats.totalProjects, color: 'text-violet-500', icon: Cloud },
                  { labelAr: 'المشاريع الخاصة', labelEn: 'Private Projects', val: stats.privateProjects, color: 'text-amber-500', icon: Lock },
                  { labelAr: 'رسائل الشات النشطة', labelEn: 'Active Chat Messages', val: stats.activeMessages, color: 'text-cyan-500', icon: MessageCircle },
                  {
                    labelAr: 'حالة الشات العام',
                    labelEn: 'Group Chat Status',
                    val: chatSettings.groupChatLocked ? (isEn ? 'Verified Only' : 'للموثقين فقط') : isEn ? 'Open' : 'مفتوح',
                    color: chatSettings.groupChatLocked ? 'text-rose-500' : 'text-emerald-500',
                    icon: Shield,
                  },
                ].map((c, idx) => {
                  const Icon = c.icon;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{isEn ? c.labelEn : c.labelAr}</span>
                        <Icon className={`w-4 h-4 ${c.color}`} />
                      </div>
                      <div className={`text-xl font-bold font-mono ${c.color}`}>{c.val}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: SEND ADMIN NOTIFICATION */}
          {tab === 'notifications' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-5">
              <form
                onSubmit={handleSendAdminNotification}
                className="max-w-2xl mx-auto p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-500">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">
                      {isEn ? 'Broadcast or Targeted Notification' : 'إرسال إشعار فوري للمستخدمين'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isEn
                        ? 'Appears in the top notification bell for all members or a selected user.'
                        : 'يظهر فوراً في جرس الإشعارات أعلى المحرر للجميع أو لمستخدم محدد.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {isEn ? 'Recipient' : 'المستلم'}
                    </label>
                    <select
                      value={notifRecipient}
                      onChange={(e) => setNotifRecipient(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs outline-none focus:border-amber-500"
                    >
                      <option value="all">{isEn ? 'All Users (Global Broadcast)' : 'جميع المستخدمين (إشعار عام)'}</option>
                      {users.map((u) => (
                        <option key={u.uid} value={u.uid}>
                          {u.displayName} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {isEn ? 'Category' : 'التصنيف'}
                    </label>
                    <select
                      value={notifCategory}
                      onChange={(e) => setNotifCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs outline-none focus:border-amber-500"
                    >
                      <option value="admin">{isEn ? 'Admin Announcement' : 'إعلان إداري'}</option>
                      <option value="system">{isEn ? 'System Update' : 'تحديث النظام'}</option>
                      <option value="achievement">{isEn ? 'Achievement / Event' : 'إنجاز / مسابقة'}</option>
                      <option value="social">{isEn ? 'Community' : 'المجتمع'}</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isEn ? 'Title' : 'عنوان الإشعار'}
                  </label>
                  <input
                    type="text"
                    value={notifTitle}
                    onChange={(e) => setNotifTitle(e.target.value)}
                    maxLength={140}
                    placeholder={isEn ? 'e.g. New libraries & dark themes released!' : 'مثال: تم إضافة مكتبات وخطوط جديدة في المحرر!'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isEn ? 'Message' : 'نص الإشعار'}
                  </label>
                  <textarea
                    rows={4}
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    maxLength={800}
                    placeholder={isEn ? 'Write your notification message...' : 'اكتب تفاصيل الإشعار للمستخدمين...'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs outline-none focus:border-amber-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={notifSending}
                  data-testid="admin-send-notification-btn"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold disabled:opacity-50 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {notifSending
                      ? isEn
                        ? 'Sending...'
                        : 'جاري الإرسال...'
                      : isEn
                        ? 'Send Notification Now'
                        : 'إرسال الإشعار الآن'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
