// Pure permission, verification, warning, ban, and chat-lock policy helpers for CodeLab IDE

export const DEFAULT_USER_PERMISSIONS = {
  customEnabled: false,
  canChat: true,
  canSendAudio: true,
  canPublishProjects: true,
  canCollaborate: true,
  canModerateChat: false,
  canManageProjects: false,
};

export const DEFAULT_CHAT_SETTINGS = {
  groupChatLocked: false,
  directChatLocked: false,
  lockNotice: '',
  updatedAt: '',
  updatedBy: '',
};

export function normalizeUserPermissions(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_USER_PERMISSIONS };
  }
  return {
    customEnabled: Boolean(raw.customEnabled),
    canChat: raw.canChat !== false,
    canSendAudio: raw.canSendAudio !== false,
    canPublishProjects: raw.canPublishProjects !== false,
    canCollaborate: raw.canCollaborate !== false,
    canModerateChat: Boolean(raw.canModerateChat),
    canManageProjects: Boolean(raw.canManageProjects),
  };
}

export function normalizeChatSettings(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CHAT_SETTINGS };
  }
  return {
    groupChatLocked: Boolean(raw.groupChatLocked),
    directChatLocked: Boolean(raw.directChatLocked),
    lockNotice: String(raw.lockNotice || '').trim().slice(0, 300),
    updatedAt: String(raw.updatedAt || ''),
    updatedBy: String(raw.updatedBy || ''),
  };
}

/**
 * Checks whether a user has a specific capability.
 * Admins always have all permissions.
 * Banned users have NO write/social permissions.
 * When permissions.customEnabled is false, standard defaults apply.
 */
export function hasUserPermission(user, permKey) {
  if (!user || !user.uid) return false;
  if (user.isAdmin) return true;
  if (user.isBanned) return false;
  const perms = normalizeUserPermissions(user.permissions);
  if (!perms.customEnabled) {
    return DEFAULT_USER_PERMISSIONS[permKey] !== undefined
      ? Boolean(DEFAULT_USER_PERMISSIONS[permKey])
      : false;
  }
  return Boolean(perms[permKey]);
}

/**
 * Determines whether a user can send messages in group/direct chat
 * given user ban/permissions state AND admin chat lock settings.
 * Returns { allowed: boolean, reason: 'NOT_SIGNED_IN' | 'BANNED' | 'NO_CHAT_PERMISSION' | 'NO_AUDIO_PERMISSION' | 'CHAT_LOCKED_VERIFIED_ONLY' | null }
 */
export function evaluateChatSendAccess(user, channelType = 'group', chatSettings = DEFAULT_CHAT_SETTINGS, messageType = 'text') {
  if (!user || !user.uid) {
    return { allowed: false, reason: 'NOT_SIGNED_IN' };
  }
  if (user.isAdmin) {
    return { allowed: true, reason: null };
  }
  if (user.isBanned) {
    return { allowed: false, reason: 'BANNED' };
  }
  if (!hasUserPermission(user, 'canChat')) {
    return { allowed: false, reason: 'NO_CHAT_PERMISSION' };
  }
  if (messageType === 'audio' && !hasUserPermission(user, 'canSendAudio')) {
    return { allowed: false, reason: 'NO_AUDIO_PERMISSION' };
  }

  const settings = normalizeChatSettings(chatSettings);
  const isChannelLocked = channelType === 'dm' ? settings.directChatLocked : settings.groupChatLocked;

  if (isChannelLocked && !user.isVerified && !hasUserPermission(user, 'canModerateChat')) {
    return { allowed: false, reason: 'CHAT_LOCKED_VERIFIED_ONLY' };
  }

  return { allowed: true, reason: null };
}

export function canModerateChatMessage(user, msg) {
  if (!user || !user.uid || !msg || msg.deleted) return false;
  if (user.isAdmin) return true;
  if (user.isBanned) return false;
  if (msg.senderId === user.uid) return true;
  return hasUserPermission(user, 'canModerateChat');
}
