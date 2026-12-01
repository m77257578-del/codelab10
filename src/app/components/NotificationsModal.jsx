'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BellOff,
  BellRing,
  CheckCheck,
  Cloud,
  Info,
  MessageSquare,
  Package,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  NOTIFICATION_CATEGORIES,
  formatNotificationTime,
} from '../lib/notificationsEngine';

const CATEGORY_ICON_MAP = {
  system: Info,
  library: Package,
  cloud: Cloud,
  achievement: Award,
  admin: Shield,
  social: MessageSquare,
};

const CATEGORY_BADGE_COLORS = {
  sky: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  violet: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  rose: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
};

export default function NotificationsModal({
  open,
  onClose,
  notifications = [],
  unreadCount = 0,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onTriggerAction,
  browserNotifEnabled = false,
  onToggleBrowserNotif,
  isEn = false,
}) {
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'unread' | 'cloud' | 'local'

  const filtered = useMemo(() => {
    return (notifications || []).filter((n) => {
      if (filterTab === 'unread') return !n.read;
      if (filterTab === 'cloud') return n.source === 'cloud';
      if (filterTab === 'local') return n.source !== 'cloud';
      return true;
    });
  }, [notifications, filterTab]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/65 backdrop-blur-sm p-2 sm:p-4"
      dir={isEn ? 'ltr' : 'rtl'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700/80 bg-[#18191e] text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-800 bg-[#1f2128] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
              <BellRing className="w-4.5 h-4.5 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold truncate">
                  {isEn ? 'Notifications Center' : 'مركز الإشعارات'}
                </h2>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                {isEn
                  ? 'IDE milestones, cloud updates, certificates & admin announcements'
                  : 'إشعارات المحرر، المشاريع السحابية، الشهادات، وتنبيهات الإدارة'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="notifications-close-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={isEn ? 'Close' : 'إغلاق'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar & Filters */}
        <div className="px-4 py-2.5 border-b border-slate-800/80 bg-[#1b1d23] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'all', ar: 'الكل', en: 'All', count: notifications.length },
              { id: 'unread', ar: 'غير مقروء', en: 'Unread', count: unreadCount },
              {
                id: 'cloud',
                ar: 'السحابة والإدارة',
                en: 'Cloud & Admin',
                count: notifications.filter((n) => n.source === 'cloud').length,
              },
              {
                id: 'local',
                ar: 'نشاط المحرر',
                en: 'IDE Activity',
                count: notifications.filter((n) => n.source !== 'cloud').length,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1.5 ${
                  filterTab === tab.id
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>{isEn ? tab.en : tab.ar}</span>
                <span className="opacity-75 font-mono text-[10px]">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {onToggleBrowserNotif && (
              <button
                type="button"
                onClick={onToggleBrowserNotif}
                title={
                  browserNotifEnabled
                    ? isEn
                      ? 'Browser alerts active'
                      : 'إشعارات المتصفح مفعّلة'
                    : isEn
                      ? 'Enable browser alerts'
                      : 'تفعيل إشعارات المتصفح'
                }
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  browserNotifEnabled
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {browserNotifEnabled ? (
                  <Bell className="w-3.5 h-3.5" />
                ) : (
                  <BellOff className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">
                  {browserNotifEnabled
                    ? isEn
                      ? 'Alerts On'
                      : 'تنبيهات المتصفح مفعّلة'
                    : isEn
                      ? 'Enable Alerts'
                      : 'تفعيل إشعارات المتصفح'}
                </span>
              </button>
            )}

            {unreadCount > 0 && (
              <button
                type="button"
                data-testid="notifications-mark-all-btn"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{isEn ? 'Mark all read' : 'تحديد الكل كمقروء'}</span>
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                data-testid="notifications-clear-all-btn"
                onClick={onClearAll}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Clear' : 'مسح الكل'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 min-h-[260px] overflow-y-auto p-3 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-center text-slate-500 space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-slate-800/70 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-slate-400 opacity-70" />
              </div>
              <div className="text-sm font-semibold text-slate-300">
                {isEn ? 'No notifications here yet' : 'لا توجد إشعارات حالياً'}
              </div>
              <p className="text-xs max-w-sm text-slate-500">
                {isEn
                  ? 'You will receive alerts here when you link libraries, publish projects, earn certificates, or get admin messages.'
                  : 'ستظهر هنا كل التنبيهات عند ربط المكتبات أو حفظ المشاريع السحابية أو الحصول على الشهادات أو تلقي رسائل الإدارة.'}
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const catMeta = NOTIFICATION_CATEGORIES[item.category] || NOTIFICATION_CATEGORIES.system;
              const Icon = CATEGORY_ICON_MAP[item.category] || Info;
              const badgeCls = CATEGORY_BADGE_COLORS[catMeta.color] || CATEGORY_BADGE_COLORS.sky;
              return (
                <div
                  key={item.id}
                  data-testid={`notification-item-${item.id}`}
                  onClick={() => {
                    if (!item.read) onMarkRead?.(item.id);
                  }}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    item.read
                      ? 'bg-[#1f2128]/70 border-slate-800 hover:border-slate-700'
                      : 'bg-sky-950/25 border-sky-500/40 hover:border-sky-400/60 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${badgeCls}`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          {!item.read && (
                            <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
                          )}
                          <h3 className="text-xs sm:text-sm font-bold text-slate-100 break-words">
                            {item.title}
                          </h3>
                        </div>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                          {formatNotificationTime(item.createdAt, isEn)}
                        </span>
                      </div>

                      {item.message && (
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                          {item.message}
                        </p>
                      )}

                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${badgeCls}`}>
                            {isEn ? catMeta.labelEn : catMeta.labelAr}
                          </span>
                          {item.senderName && item.source === 'cloud' && (
                            <span className="text-[10px] text-slate-400">
                              {isEn ? `From: ${item.senderName}` : `من: ${item.senderName}`}
                            </span>
                          )}
                        </div>

                        {item.actionType && onTriggerAction && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!item.read) onMarkRead?.(item.id);
                              onTriggerAction(item);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-sky-600/20 hover:bg-sky-600/35 text-sky-300 border border-sky-500/40 text-[11px] font-semibold transition-colors"
                          >
                            {isEn
                              ? item.actionLabelEn || 'Open'
                              : item.actionLabelAr || 'فتح القسم'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
