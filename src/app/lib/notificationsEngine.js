// Local + Cloud Notification helpers for CodeLab IDE

export const NOTIF_LS_KEY = 'codelab_notifications_v1';
export const NOTIF_READ_LS_KEY = 'codelab_notifications_read_ids_v1';
export const NOTIF_CLEARED_LS_KEY = 'codelab_notifications_cleared_ids_v1';
export const NOTIF_BROWSER_OPTIN_KEY = 'codelab_browser_notifs_enabled_v1';

export const NOTIFICATION_CATEGORIES = {
  system: { id: 'system', labelAr: 'النظام', labelEn: 'System', color: 'sky' },
  library: { id: 'library', labelAr: 'المكتبات', labelEn: 'Libraries', color: 'violet' },
  cloud: { id: 'cloud', labelAr: 'السحابة والنشر', labelEn: 'Cloud & Deploy', color: 'emerald' },
  achievement: { id: 'achievement', labelAr: 'الإنجازات', labelEn: 'Achievements', color: 'amber' },
  admin: { id: 'admin', labelAr: 'الإدارة', labelEn: 'Admin', color: 'rose' },
  social: { id: 'social', labelAr: 'المجتمع', labelEn: 'Community', color: 'cyan' },
};

export function createLocalNotification({
  title,
  message = '',
  category = 'system',
  actionType = '',
  actionLabelAr = '',
  actionLabelEn = '',
  source = 'local',
} = {}) {
  return {
    id: `loc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: String(title || '').slice(0, 140),
    message: String(message || '').slice(0, 500),
    category: NOTIFICATION_CATEGORIES[category] ? category : 'system',
    actionType: String(actionType || ''),
    actionLabelAr: String(actionLabelAr || ''),
    actionLabelEn: String(actionLabelEn || ''),
    source,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

export function loadLocalNotifications() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(NOTIF_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 80) : [];
  } catch {
    return [];
  }
}

export function saveLocalNotifications(list = []) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(NOTIF_LS_KEY, JSON.stringify((list || []).slice(0, 80)));
  } catch {}
}

export function loadIdSet(storageKey) {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveIdSet(storageKey, setObj) {
  if (typeof window === 'undefined') return;
  try {
    const arr = Array.from(setObj || []).slice(-300);
    localStorage.setItem(storageKey, JSON.stringify(arr));
  } catch {}
}

export function mergeNotificationsFeed(localList = [], cloudList = [], readIdSet = new Set(), clearedIdSet = new Set()) {
  const byId = new Map();
  for (const item of [...(cloudList || []), ...(localList || [])]) {
    if (!item?.id) continue;
    if (clearedIdSet.has(item.id)) continue;
    const isRead = Boolean(item.read || readIdSet.has(item.id));
    byId.set(item.id, {
      ...item,
      category: NOTIFICATION_CATEGORIES[item.category] ? item.category : 'system',
      read: isRead,
    });
  }
  return Array.from(byId.values()).sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  );
}

export function countUnreadNotifications(list = []) {
  return (list || []).reduce((sum, item) => sum + (item && !item.read ? 1 : 0), 0);
}

export function formatNotificationTime(isoString, isEn = false) {
  if (!isoString) return '';
  const ts = Date.parse(isoString);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return isEn ? 'Just now' : 'الآن';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isEn ? `${diffMin}m ago` : `منذ ${diffMin} د`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isEn ? `${diffHr}h ago` : `منذ ${diffHr} س`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return isEn ? `${diffDays}d ago` : `منذ ${diffDays} ي`;
  try {
    return new Date(ts).toLocaleDateString(isEn ? 'en-US' : 'ar-EG');
  } catch {
    return '';
  }
}

export function loadBrowserNotifEnabled() {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(NOTIF_BROWSER_OPTIN_KEY) === '1';
  } catch {
    return false;
  }
}

export async function requestBrowserNotificationsPermission() {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return { supported: false, permission: 'denied' };
  }
  try {
    let permission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }
    const granted = permission === 'granted';
    localStorage.setItem(NOTIF_BROWSER_OPTIN_KEY, granted ? '1' : '0');
    return { supported: true, permission, granted };
  } catch {
    return { supported: false, permission: 'denied', granted: false };
  }
}

export function triggerBrowserNotification(title, body) {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
  if (!loadBrowserNotifEnabled() || Notification.permission !== 'granted') return;
  try {
    new Notification(String(title || 'CodeLab IDE'), {
      body: String(body || ''),
      icon: '/pwa-192x192.png',
    });
  } catch {}
}
