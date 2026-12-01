import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_USER_PERMISSIONS,
  canModerateChatMessage,
  evaluateChatSendAccess,
  hasUserPermission,
  normalizeChatSettings,
  normalizeUserPermissions,
} from './adminPermissions.js';

test('default permissions apply when customEnabled is false', () => {
  const user = {
    uid: 'u1',
    isAdmin: false,
    isBanned: false,
    permissions: {
      customEnabled: false,
      canChat: false, // should be ignored because customEnabled is false
      canModerateChat: true,
    },
  };
  assert.equal(hasUserPermission(user, 'canChat'), true);
  assert.equal(hasUserPermission(user, 'canModerateChat'), false);
});

test('custom permissions apply when customEnabled is true', () => {
  const user = {
    uid: 'u2',
    isAdmin: false,
    isBanned: false,
    permissions: {
      customEnabled: true,
      canChat: false,
      canSendAudio: false,
      canPublishProjects: true,
      canModerateChat: true,
    },
  };
  assert.equal(hasUserPermission(user, 'canChat'), false);
  assert.equal(hasUserPermission(user, 'canSendAudio'), false);
  assert.equal(hasUserPermission(user, 'canPublishProjects'), true);
  assert.equal(hasUserPermission(user, 'canModerateChat'), true);
});

test('chat lock restricts unverified users but allows verified users and admins', () => {
  const settings = normalizeChatSettings({ groupChatLocked: true, directChatLocked: false });

  const unverified = { uid: 'u1', isAdmin: false, isVerified: false };
  const verified = { uid: 'u2', isAdmin: false, isVerified: true };
  const admin = { uid: 'adm', isAdmin: true, isVerified: false };
  const bannedVerified = { uid: 'u3', isAdmin: false, isVerified: true, isBanned: true };

  assert.deepEqual(evaluateChatSendAccess(unverified, 'group', settings), {
    allowed: false,
    reason: 'CHAT_LOCKED_VERIFIED_ONLY',
  });
  assert.deepEqual(evaluateChatSendAccess(unverified, 'dm', settings), {
    allowed: true,
    reason: null,
  });
  assert.deepEqual(evaluateChatSendAccess(verified, 'group', settings), {
    allowed: true,
    reason: null,
  });
  assert.deepEqual(evaluateChatSendAccess(admin, 'group', settings), {
    allowed: true,
    reason: null,
  });
  assert.deepEqual(evaluateChatSendAccess(bannedVerified, 'group', settings), {
    allowed: false,
    reason: 'BANNED',
  });
});

test('audio permission blocks voice notes when disabled', () => {
  const user = {
    uid: 'u4',
    isVerified: true,
    permissions: normalizeUserPermissions({ customEnabled: true, canChat: true, canSendAudio: false }),
  };
  assert.equal(evaluateChatSendAccess(user, 'group', {}, 'text').allowed, true);
  assert.deepEqual(evaluateChatSendAccess(user, 'group', {}, 'audio'), {
    allowed: false,
    reason: 'NO_AUDIO_PERMISSION',
  });
});

test('canModerateChatMessage respects owner, moderator permission, and admin', () => {
  const msg = { id: 'm1', senderId: 'u1', deleted: false };
  assert.equal(canModerateChatMessage({ uid: 'u2', permissions: DEFAULT_USER_PERMISSIONS }, msg), false);
  assert.equal(canModerateChatMessage({ uid: 'u1' }, msg), true);
  assert.equal(
    canModerateChatMessage(
      { uid: 'mod', permissions: { customEnabled: true, canModerateChat: true } },
      msg
    ),
    true
  );
  assert.equal(canModerateChatMessage({ uid: 'adm', isAdmin: true }, msg), true);
  assert.equal(canModerateChatMessage({ uid: 'adm', isAdmin: true }, { ...msg, deleted: true }), false);
});

test('file attachments obey chat locks and permissions', () => {
  const lockedDm = normalizeChatSettings({ groupChatLocked: false, directChatLocked: true });
  const unverified = { uid: 'u5', isVerified: false };
  const verified = { uid: 'u6', isVerified: true };
  assert.deepEqual(evaluateChatSendAccess(unverified, 'dm', lockedDm, 'file'), {
    allowed: false,
    reason: 'CHAT_LOCKED_VERIFIED_ONLY',
  });
  assert.deepEqual(evaluateChatSendAccess(verified, 'dm', lockedDm, 'file'), {
    allowed: true,
    reason: null,
  });
});

