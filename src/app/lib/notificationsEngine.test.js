import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countUnreadNotifications,
  createLocalNotification,
  formatNotificationTime,
  mergeNotificationsFeed,
} from './notificationsEngine.js';

test('createLocalNotification builds normalized unread entry', () => {
  const n = createLocalNotification({
    title: 'Library Linked',
    message: 'Added Cairo font',
    category: 'library',
    actionType: 'open_libs',
  });
  assert.ok(n.id.startsWith('loc_'));
  assert.equal(n.category, 'library');
  assert.equal(n.read, false);
  assert.equal(n.actionType, 'open_libs');
});

test('mergeNotificationsFeed deduplicates, respects cleared/read sets, and sorts newest first', () => {
  const local = [
    { id: 'loc_1', title: 'Older', category: 'system', createdAt: '2026-12-01T10:00:00.000Z' },
    { id: 'loc_2', title: 'Cleared', category: 'cloud', createdAt: '2026-12-01T12:00:00.000Z' },
  ];
  const cloud = [
    { id: 'cld_1', title: 'Admin Alert', category: 'admin', source: 'cloud', createdAt: '2026-12-01T11:30:00.000Z' },
  ];
  const merged = mergeNotificationsFeed(local, cloud, new Set(['loc_1']), new Set(['loc_2']));
  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, 'cld_1');
  assert.equal(merged[0].read, false);
  assert.equal(merged[1].id, 'loc_1');
  assert.equal(merged[1].read, true);
  assert.equal(countUnreadNotifications(merged), 1);
});

test('formatNotificationTime returns localized relative string', () => {
  const nowIso = new Date().toISOString();
  assert.equal(formatNotificationTime(nowIso, true), 'Just now');
  assert.equal(formatNotificationTime(nowIso, false), 'الآن');
});
