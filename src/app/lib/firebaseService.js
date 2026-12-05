// Firestore & Auth service layer for CodeLab IDE
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  runTransaction,
  deleteField,
} from './firebase';
import { getCollaboratorColor, mergeThreeWay } from './collabMerge';
import {
  DEFAULT_CHAT_SETTINGS,
  DEFAULT_USER_PERMISSIONS,
  canModerateChatMessage,
  evaluateChatSendAccess,
  hasUserPermission,
  normalizeChatSettings,
  normalizeUserPermissions,
} from './adminPermissions';

const SESSION_LS_KEY = 'codelab_user_session_v2';

const QUOTA_COOLDOWN_MS = 5 * 60 * 1000;
const QUOTA_LS_KEY = 'codelab_fs_quota_until_v1';
let firestoreQuotaCooldownUntil = 0;

function readPersistedQuotaCooldown() {
  if (typeof window === 'undefined') return 0;
  try {
    const val = Number(localStorage.getItem(QUOTA_LS_KEY) || 0);
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

export function isQuotaExceededError(err) {
  if (!err) return false;
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || err || '').toLowerCase();
  return (
    code === 'resource-exhausted' ||
    msg.includes('resource-exhausted') ||
    msg.includes('quota limit exceeded') ||
    msg.includes('quota exceeded')
  );
}

export function isFirestoreQuotaPaused() {
  const until = Math.max(firestoreQuotaCooldownUntil, readPersistedQuotaCooldown());
  return Date.now() < until;
}

export function markFirestoreQuotaExceeded(err) {
  if (isQuotaExceededError(err)) {
    const until = Date.now() + QUOTA_COOLDOWN_MS;
    firestoreQuotaCooldownUntil = until;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(QUOTA_LS_KEY, String(until));
      } catch {}
    }
    return true;
  }
  return false;
}

export function loadStoredUserSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.uid ? parsed : null;
  } catch {
    return null;
  }
}

export function saveStoredUserSession(user) {
  if (typeof window === 'undefined') return;
  try {
    if (!user) {
      localStorage.removeItem(SESSION_LS_KEY);
      return;
    }
    const safe = {
      uid: user.uid,
      displayName: user.displayName || '',
      email: user.email || '',
      photoURL: user.photoURL || '',
      role: user.role || (user.isAdmin ? 'admin' : 'user'),
      isAdmin: Boolean(user.isAdmin),
      isVerified: Boolean(user.isVerified || user.isAdmin),
      isBanned: Boolean(user.isBanned),
      banReason: String(user.banReason || ''),
      warningsCount: Number(user.warningsCount || 0),
      warnings: Array.isArray(user.warnings) ? user.warnings : [],
      lastWarning: user.lastWarning || null,
      permissions: normalizeUserPermissions(user.permissions),
      xp: Number(user.xp || 0),
      level: Number(user.level || 1),
      levelsCompletedCount: Number(user.levelsCompletedCount || 0),
      completedLanguages: Array.isArray(user.completedLanguages) ? user.completedLanguages : [],
      certificatesCount: Number(user.certificatesCount || 0),
      createdAt: user.createdAt || '',
      updatedAt: user.updatedAt || '',
    };
    localStorage.setItem(SESSION_LS_KEY, JSON.stringify(safe));
  } catch {}
}

export function sanitizeDocId(raw = '') {
  const clean = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
  return clean || `id_${Date.now()}`;
}

export function computeLevelFromXp(xp = 0) {
  const safeXp = Math.max(0, Number(xp || 0));
  return Math.max(1, Math.floor(safeXp / 100) + 1);
}

// Resize/compress user uploaded profile avatar image to small JPEG DataURL (<= 60KB)
export function compressAvatarImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      return reject(new Error('Invalid image file'));
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 160;
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxDim) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else if (h >= w && h > maxDim) {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, w);
        canvas.height = Math.max(1, h);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

async function callAuthServer(payload) {
  const res = await fetch('/api/auth/credentials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data?.error || 'Auth verification failed');
  }
  return data;
}

const ADMIN_EMAILS = ['mustafamedhatelzorqany@gmail.com', 'm77257578@gmail.com'];
export function isAdminEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  return ADMIN_EMAILS.includes(clean);
}

function publicUserProjection(raw) {
  if (!raw) return null;
  const xp = Number(raw.xp || 0);
  const email = String(raw?.email || '').trim().toLowerCase();
  const isAdmin = Boolean(raw.isAdmin || isAdminEmail(email));
  return {
    uid: raw.uid,
    displayName: raw.displayName || 'Coder',
    email: raw.email || '',
    photoURL: raw.photoURL || '',
    role: raw.role || (isAdmin ? 'admin' : 'user'),
    isAdmin,
    isVerified: Boolean(raw.isVerified || isAdmin),
    isBanned: Boolean(raw.isBanned),
    banReason: String(raw.banReason || ''),
    warnings: Array.isArray(raw.warnings) ? raw.warnings : [],
    warningsCount: Number(raw.warningsCount || (Array.isArray(raw.warnings) ? raw.warnings.length : 0)),
    lastWarning: raw.lastWarning || null,
    permissions: normalizeUserPermissions(raw.permissions),
    xp,
    level: Number(raw.level || computeLevelFromXp(xp)),
    levelsCompletedCount: Number(raw.levelsCompletedCount || 0),
    completedLanguages: Array.isArray(raw.completedLanguages) ? raw.completedLanguages : [],
    certificatesCount: Number(raw.certificatesCount || 0),
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || '',
  };
}

function withAuthTimeout(promise, ms = 10000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('AUTH_TIMEOUT')), ms)),
  ]);
}

export async function registerUserAccount({ displayName, email, password, photoURL = '' }) {
  const cleanName = String(displayName || '').trim().slice(0, 100);
  const cleanEmail = String(email || '').trim().toLowerCase().slice(0, 160);
  if (!cleanName || !cleanEmail || !password) {
    throw new Error('Missing required registration fields');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Invalid email format');
  }
  if (String(password).length < 4) {
    throw new Error('Password must be at least 4 characters');
  }
  if (isFirestoreQuotaPaused()) {
    throw new Error('QUOTA_EXCEEDED');
  }

  // Run duplicate check, admin email check, and server password hashing in parallel
  const usersRef = collection(db, 'users');
  const [existingSnap, admSnap, hashRes] = await withAuthTimeout(
    Promise.all([
      getDocs(query(usersRef, where('email', '==', cleanEmail), limit(1))),
      getDoc(doc(db, 'app_config', 'admin_profile')).catch(() => null),
      callAuthServer({ action: 'hash', password }),
    ])
  );

  if (!existingSnap.empty) {
    throw new Error('EMAIL_EXISTS');
  }
  if (admSnap?.exists() && String(admSnap.data()?.email || '').toLowerCase() === cleanEmail) {
    throw new Error('EMAIL_EXISTS');
  }

  const passwordHash = hashRes.hash;
  const uid = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const userRecord = {
    uid,
    displayName: cleanName,
    email: cleanEmail,
    photoURL: String(photoURL || '').slice(0, 440000),
    passwordHash,
    role: 'user',
    isAdmin: false,
    isVerified: false,
    isBanned: false,
    banReason: '',
    warnings: [],
    warningsCount: 0,
    lastWarning: null,
    permissions: { ...DEFAULT_USER_PERMISSIONS },
    xp: 0,
    level: 1,
    levelsCompletedCount: 0,
    completedLanguages: [],
    certificatesCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    await withAuthTimeout(setDoc(doc(db, 'users', uid), userRecord));
  } catch (err) {
    if (markFirestoreQuotaExceeded(err)) {
      throw new Error('QUOTA_EXCEEDED');
    }
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  const projected = publicUserProjection(userRecord);
  saveStoredUserSession(projected);
  return projected;
}

export async function loginUserAccount({ email, password }) {
  const cleanIdentifier = String(email || '').trim();
  const cleanEmail = cleanIdentifier.toLowerCase();
  if (!cleanIdentifier || !password) {
    throw new Error('Missing credentials');
  }

  const usersRef = collection(db, 'users');
  const looksLikeEmail = cleanIdentifier.includes('@');

  // Run admin config fetch + user lookup in parallel (1 round-trip instead of 3-4 sequential waits)
  const [admSnap, userLookupSnap] = await withAuthTimeout(
    Promise.all([
      getDoc(doc(db, 'app_config', 'admin_profile')).catch(() => null),
      looksLikeEmail
        ? getDocs(query(usersRef, where('email', '==', cleanEmail), limit(5)))
        : getDocs(query(usersRef, where('displayName', '==', cleanIdentifier), limit(10))),
    ])
  );

  const storedAdmin = admSnap?.exists() ? admSnap.data() : null;
  const isCandidateAdmin =
    isAdminEmail(cleanEmail) ||
    cleanEmail === 'محمود مدحت' ||
    (storedAdmin?.email && String(storedAdmin.email).trim().toLowerCase() === cleanEmail) ||
    (storedAdmin?.displayName && String(storedAdmin.displayName).trim().toLowerCase() === cleanEmail);

  // 1. Only verify admin on the server if the identifier matches an admin candidate
  if (isCandidateAdmin) {
    const admRes = await callAuthServer({
      action: 'verifyAdmin',
      identifier: cleanIdentifier,
      password,
      storedAdmin,
    });

    if (admRes.isAdmin && admRes.adminProfile) {
      const adm = admRes.adminProfile;
      const admUserSnap = await withAuthTimeout(getDoc(doc(db, 'users', adm.uid)).catch(() => null));
      let mergedAdmin;
      const syncedHash = admRes.adminHash || storedAdmin?.passwordHash || '';
      if (admUserSnap?.exists()) {
        const existing = admUserSnap.data();
        mergedAdmin = {
          ...existing,
          uid: adm.uid,
          displayName: adm.displayName,
          email: existing.email || adm.email,
          photoURL: adm.photoURL || existing.photoURL || '',
          ...(syncedHash && !existing.passwordHash ? { passwordHash: syncedHash } : {}),
          role: 'admin',
          isAdmin: true,
          isVerified: true,
          isBanned: false,
          updatedAt: new Date().toISOString(),
        };
        const needsAdminSync =
          !existing.isAdmin ||
          !existing.isVerified ||
          existing.isBanned ||
          existing.role !== 'admin';
        if (needsAdminSync && !isFirestoreQuotaPaused()) {
          updateDoc(doc(db, 'users', adm.uid), {
            displayName: mergedAdmin.displayName,
            email: mergedAdmin.email,
            photoURL: mergedAdmin.photoURL,
            ...(syncedHash && !existing.passwordHash ? { passwordHash: syncedHash } : {}),
            role: 'admin',
            isAdmin: true,
            isVerified: true,
            isBanned: false,
            updatedAt: mergedAdmin.updatedAt,
          }).catch((err) => { markFirestoreQuotaExceeded(err); });
        }
      } else {
        mergedAdmin = {
          uid: adm.uid,
          displayName: adm.displayName,
          email: adm.email,
          photoURL: adm.photoURL || '',
          ...(syncedHash ? { passwordHash: syncedHash } : {}),
          role: 'admin',
          isAdmin: true,
          isVerified: true,
          isBanned: false,
          banReason: '',
          warnings: [],
          warningsCount: 0,
          lastWarning: null,
          permissions: { ...DEFAULT_USER_PERMISSIONS, customEnabled: true, canModerateChat: true, canManageProjects: true },
          xp: 0,
          level: 1,
          levelsCompletedCount: 0,
          completedLanguages: [],
          certificatesCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        if (!isFirestoreQuotaPaused()) {
          setDoc(doc(db, 'users', adm.uid), mergedAdmin).catch((err) => { markFirestoreQuotaExceeded(err); });
        }
      }

      if (!storedAdmin && !isFirestoreQuotaPaused() && syncedHash) {
        setDoc(doc(db, 'app_config', 'admin_profile'), {
          uid: adm.uid,
          displayName: adm.displayName,
          email: mergedAdmin.email,
          photoURL: mergedAdmin.photoURL || '',
          passwordHash: syncedHash,
          updatedAt: new Date().toISOString(),
        }).catch((err) => { markFirestoreQuotaExceeded(err); });
      }

      const projected = publicUserProjection(mergedAdmin);
      saveStoredUserSession(projected);
      return projected;
    }
  }

  // 2. Standard user (or custom-password admin) lookup
  let matchingDocs = !userLookupSnap.empty ? userLookupSnap.docs.map((d) => d.data()) : [];
  if (matchingDocs.length === 0 && looksLikeEmail) {
    const fallbackSnap = await withAuthTimeout(
      getDocs(query(usersRef, where('displayName', '==', cleanIdentifier), limit(5)))
    );
    if (!fallbackSnap.empty) {
      matchingDocs = fallbackSnap.docs.map((d) => d.data());
    }
  }

  const withHashes = matchingDocs.filter((u) => Boolean(u?.passwordHash));
  if (withHashes.length > 0) {
    const checks = await Promise.all(
      withHashes.map((userData) =>
        callAuthServer({
          action: 'verify',
          password,
          hash: userData.passwordHash,
        }).then((res) => ({ userData, valid: Boolean(res?.valid) }))
      )
    );
    const matched = checks.find((c) => c.valid);
    if (matched) {
      const { userData } = matched;
      if (userData.isBanned && !userData.isAdmin) {
        throw new Error(`USER_BANNED:${userData.banReason || ''}`);
      }
      const projected = publicUserProjection(userData);
      saveStoredUserSession(projected);
      return projected;
    }
  }

  throw new Error('INVALID_CREDENTIALS');
}

export async function updateUserProfileAndCredentials({
  currentUser,
  displayName,
  email,
  newPassword,
  photoURL,
}) {
  if (!currentUser?.uid) throw new Error('Not authenticated');
  const cleanName = String(displayName ?? currentUser.displayName ?? '').trim().slice(0, 100);
  const cleanEmail = String(email ?? currentUser.email ?? '').trim().toLowerCase().slice(0, 160);
  if (!cleanName || !cleanEmail) throw new Error('Name and email are required');

  const patch = {
    displayName: cleanName,
    email: cleanEmail,
    photoURL: (photoURL !== undefined ? String(photoURL || '') : String(currentUser.photoURL || '')).slice(0, 440000),
    updatedAt: new Date().toISOString(),
  };

  if (newPassword && String(newPassword).trim()) {
    if (String(newPassword).trim().length < 4) {
      throw new Error('Password must be at least 4 characters');
    }
    const { hash } = await callAuthServer({ action: 'hash', password: String(newPassword).trim() });
    patch.passwordHash = hash;
  }

  try {
    await setDoc(doc(db, 'users', currentUser.uid), patch, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
  }

  if (currentUser.isAdmin) {
    const admSnap = await getDoc(doc(db, 'app_config', 'admin_profile'));
    const existingAdm = admSnap.exists() ? admSnap.data() : {};
    const nextAdminCfg = {
      uid: currentUser.uid,
      displayName: cleanName,
      email: cleanEmail,
      photoURL: patch.photoURL,
      passwordHash: patch.passwordHash || existingAdm.passwordHash || '',
      updatedAt: patch.updatedAt,
    };
    if (nextAdminCfg.passwordHash) {
      await setDoc(doc(db, 'app_config', 'admin_profile'), nextAdminCfg, { merge: true }).catch(() => {});
    }
  }

  const refreshed = await getDoc(doc(db, 'users', currentUser.uid));
  const projected = publicUserProjection(refreshed.exists() ? refreshed.data() : { ...currentUser, ...patch });
  saveStoredUserSession(projected);
  return projected;
}

export async function logoutUserAccount() {
  saveStoredUserSession(null);
  try {
    await signOut(auth);
  } catch {}
}

export function subscribeCurrentUserDoc(uid, callback) {
  if (!uid) return () => {};
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        callback({ deleted: true, user: null });
        return;
      }
      const projected = publicUserProjection(snap.data());
      callback({ deleted: false, user: projected });
    },
    (err) => {
      console.warn('Current user listener warning:', err?.message);
    }
  );
}

export function subscribeLeaderboardUsers(callback) {
  const q = query(collection(db, 'users'), orderBy('xp', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => publicUserProjection(d.data()))
        .filter((u) => u && !u.isBanned);
      callback(list);
    },
    (err) => {
      console.warn('Leaderboard listener error:', err?.message);
    }
  );
}

export async function syncUserStatsToFirestore(uid, stats) {
  if (!uid || isFirestoreQuotaPaused()) return;
  const xp = Math.max(0, Number(stats?.xp || 0));
  const level = computeLevelFromXp(xp);
  const patch = {
    xp,
    level,
    updatedAt: new Date().toISOString(),
  };
  if (typeof stats?.levelsCompletedCount === 'number') {
    patch.levelsCompletedCount = stats.levelsCompletedCount;
  }
  if (Array.isArray(stats?.completedLanguages)) {
    patch.completedLanguages = stats.completedLanguages;
  }
  if (typeof stats?.certificatesCount === 'number') {
    patch.certificatesCount = stats.certificatesCount;
  }
  try {
    await setDoc(doc(db, 'users', uid), patch, { merge: true });
    const stored = loadStoredUserSession();
    if (stored && stored.uid === uid) {
      saveStoredUserSession({ ...stored, ...patch });
    }
  } catch (err) {
    markFirestoreQuotaExceeded(err);
    console.warn('Sync user stats warning:', err?.message);
  }
}

export async function saveUserCurriculumToFirestore(uid, progressData) {
  if (!uid || !progressData || isFirestoreQuotaPaused()) return;
  try {
    await setDoc(
      doc(db, 'user_progress', uid),
      {
        uid,
        meta: progressData.meta || {},
        byLang: progressData.byLang || {},
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    markFirestoreQuotaExceeded(err);
    console.warn('Save curriculum to Firestore warning:', err?.message);
  }
}

export async function loadUserCurriculumFromFirestore(uid) {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'user_progress', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return { meta: d.meta || {}, byLang: d.byLang || {} };
  } catch {
    return null;
  }
}

// ---------- Certificates ----------

export async function issueLanguageCertificate({
  uid,
  userName,
  userPhoto = '',
  langId,
  langLabel,
  totalLevels,
  xpEarned = 0,
}) {
  if (!uid || !langId) return null;
  const certId = sanitizeDocId(`cert_${uid}_${langId}`);
  const certRef = doc(db, 'certificates', certId);
  const existing = await getDoc(certRef);
  if (existing.exists()) {
    return existing.data();
  }

  const verificationCode = `CL-${langId.toUpperCase().slice(0, 6)}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;

  const cert = {
    id: certId,
    uid,
    userName: String(userName || 'Coder').slice(0, 120),
    userPhoto: String(userPhoto || ''),
    langId: String(langId),
    langLabel: String(langLabel || langId),
    totalLevels: Number(totalLevels || 0),
    xpEarned: Number(xpEarned || 0),
    verificationCode,
    issuedAt: new Date().toISOString(),
  };

  try {
    await setDoc(certRef, cert);
    await setDoc(
      doc(db, 'users', uid),
      {
        completedLanguages: arrayUnion(langId),
        certificatesCount: increment(1),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    await sendCloudNotification({
      recipientId: uid,
      title: `🎓 شهادة جديدة: ${cert.langLabel}`,
      message: `مبارك! أتممت جميع مستويات ${cert.langLabel} وحصلت على شهادة رسمية بكود ${verificationCode}.`,
      category: 'achievement',
      actionType: 'open_certificates',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `certificates/${certId}`);
  }
  return cert;
}

export function subscribeUserCertificates(uid, callback) {
  if (!uid) return () => {};
  const q = query(collection(db, 'certificates'), where('uid', '==', uid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => String(b.issuedAt || '').localeCompare(String(a.issuedAt || '')));
      callback(list);
    },
    (err) => console.warn('Certificates listener error:', err?.message)
  );
}

// ---------- Cloud Projects + Unlimited Chunked Storage + Cross-Device Sync ----------

const INLINE_PROJECT_MAX_BYTES = 420000;
const INLINE_PROJECT_MAX_FILES = 150;
const CHUNK_TARGET_BYTES = 400000;
const SINGLE_PART_MAX_CHARS = 320000;

function estimateEntrySize(val) {
  if (typeof val === 'string') return val.length;
  if (val && typeof val === 'object') {
    try {
      return JSON.stringify(val).length;
    } catch {
      return 1024;
    }
  }
  return 0;
}

function buildFileChunkDocs(projectId, ownerId, projectName, files = {}) {
  const entries = [];
  for (const [path, val] of Object.entries(files || {})) {
    if (!path) continue;
    if (typeof val === 'string') {
      if (val.length <= SINGLE_PART_MAX_CHARS) {
        entries.push({ path, kind: 'text', value: val, size: val.length });
      } else {
        const totalParts = Math.ceil(val.length / SINGLE_PART_MAX_CHARS);
        for (let p = 0; p < totalParts; p++) {
          const slice = val.slice(p * SINGLE_PART_MAX_CHARS, (p + 1) * SINGLE_PART_MAX_CHARS);
          entries.push({
            path,
            kind: 'text_part',
            value: slice,
            partIndex: p,
            totalParts,
            size: slice.length,
          });
        }
      }
    } else if (val && typeof val === 'object' && val.__media) {
      const dataUrl = String(val.dataUrl || '');
      if (dataUrl.length <= SINGLE_PART_MAX_CHARS) {
        entries.push({ path, kind: 'media', value: val, size: dataUrl.length + 256 });
      } else {
        const totalParts = Math.ceil(dataUrl.length / SINGLE_PART_MAX_CHARS);
        for (let p = 0; p < totalParts; p++) {
          const slice = dataUrl.slice(p * SINGLE_PART_MAX_CHARS, (p + 1) * SINGLE_PART_MAX_CHARS);
          entries.push({
            path,
            kind: 'media_part',
            value: slice,
            partIndex: p,
            totalParts,
            mime: val.mime || 'application/octet-stream',
            name: val.name || path.split('/').pop() || 'media',
            mediaSize: Number(val.size || 0),
            size: slice.length + 128,
          });
        }
      }
    }
  }

  const chunks = [];
  let current = [];
  let currentBytes = 0;
  for (const item of entries) {
    const itemSize = item.size + item.path.length + 80;
    if (current.length > 0 && (currentBytes + itemSize > CHUNK_TARGET_BYTES || current.length >= 1500)) {
      chunks.push(current);
      current = [];
      currentBytes = 0;
    }
    const { size: _drop, ...cleanItem } = item;
    current.push(cleanItem);
    currentBytes += itemSize;
  }
  if (current.length > 0) chunks.push(current);

  const safeName = String(projectName || 'project').trim().slice(0, 80) || 'project';
  return chunks.map((chunkEntries, idx) => {
    const chunkId = sanitizeDocId(`${projectId}__chunk_${idx}`);
    return {
      chunkId,
      docData: {
        id: chunkId,
        ownerId: `${ownerId}__chunk`,
        ownerName: 'chunk',
        name: `${safeName} [part ${idx + 1}]`.slice(0, 120),
        files: { entries: chunkEntries },
        visibility: 'private',
        allowImport: false,
        isChunk: true,
        parentProjectId: projectId,
        chunkIndex: idx,
        updatedAt: new Date().toISOString(),
      },
    };
  });
}

function unpackChunkDocsToFiles(chunkDataList = [], inlineFiles = {}) {
  const out = {};
  if (inlineFiles && typeof inlineFiles === 'object' && !Array.isArray(inlineFiles.entries)) {
    for (const [k, v] of Object.entries(inlineFiles)) {
      out[k] = v;
    }
  }

  const sorted = [...chunkDataList].sort((a, b) => Number(a?.chunkIndex || 0) - Number(b?.chunkIndex || 0));
  const textParts = new Map();
  const mediaParts = new Map();

  for (const chunk of sorted) {
    const entries = chunk?.files?.entries;
    if (!Array.isArray(entries)) continue;
    for (const item of entries) {
      if (!item?.path) continue;
      if (item.kind === 'text' || item.kind === 'media') {
        out[item.path] = item.value;
      } else if (item.kind === 'text_part') {
        if (!textParts.has(item.path)) {
          textParts.set(item.path, new Array(Number(item.totalParts || 1)).fill(''));
        }
        textParts.get(item.path)[Number(item.partIndex || 0)] = String(item.value || '');
      } else if (item.kind === 'media_part') {
        if (!mediaParts.has(item.path)) {
          mediaParts.set(item.path, {
            mime: item.mime || 'application/octet-stream',
            name: item.name || item.path.split('/').pop() || 'media',
            size: Number(item.mediaSize || 0),
            parts: new Array(Number(item.totalParts || 1)).fill(''),
          });
        }
        mediaParts.get(item.path).parts[Number(item.partIndex || 0)] = String(item.value || '');
      }
    }
  }

  for (const [path, parts] of textParts.entries()) {
    out[path] = parts.join('');
  }
  for (const [path, meta] of mediaParts.entries()) {
    out[path] = {
      __media: true,
      mime: meta.mime,
      size: meta.size,
      name: meta.name,
      dataUrl: meta.parts.join(''),
    };
  }
  return out;
}

async function writeFilesWithOptionalChunking({ projectId, ownerId, projectName, files = {}, previousChunkDocIds = [] }) {
  const safeFiles = {};
  let totalBytes = 0;
  let fileCount = 0;
  for (const [k, v] of Object.entries(files || {})) {
    if (!k) continue;
    if (typeof v === 'string' || (v && typeof v === 'object')) {
      safeFiles[k] = v;
      totalBytes += estimateEntrySize(v) + k.length + 16;
      fileCount += 1;
    }
  }

  const fitsInline = totalBytes <= INLINE_PROJECT_MAX_BYTES && fileCount <= INLINE_PROJECT_MAX_FILES;

  if (fitsInline) {
    if (Array.isArray(previousChunkDocIds) && previousChunkDocIds.length > 0) {
      await Promise.all(
        previousChunkDocIds.map((cid) => deleteDoc(doc(db, 'projects', sanitizeDocId(cid))).catch(() => {}))
      );
    }
    return { inlineFiles: safeFiles, chunkDocIds: [], fileCount };
  }

  const chunkDocs = buildFileChunkDocs(projectId, ownerId, projectName, safeFiles);
  const newChunkIds = chunkDocs.map((c) => c.chunkId);

  const batchSize = 8;
  for (let i = 0; i < chunkDocs.length; i += batchSize) {
    const slice = chunkDocs.slice(i, i + batchSize);
    await Promise.all(
      slice.map((c) => setDoc(doc(db, 'projects', c.chunkId), c.docData))
    );
  }

  const staleIds = (Array.isArray(previousChunkDocIds) ? previousChunkDocIds : []).filter(
    (cid) => !newChunkIds.includes(cid)
  );
  if (staleIds.length > 0) {
    await Promise.all(
      staleIds.map((cid) => deleteDoc(doc(db, 'projects', sanitizeDocId(cid))).catch(() => {}))
    );
  }

  return { inlineFiles: {}, chunkDocIds: newChunkIds, fileCount };
}

export async function resolveCloudProjectFiles(proj) {
  if (!proj) return {};
  const chunkIds = Array.isArray(proj.chunkDocIds) ? proj.chunkDocIds : [];
  if (chunkIds.length === 0) {
    return proj.files && typeof proj.files === 'object' ? proj.files : {};
  }
  const chunkDatas = [];
  const batchSize = 10;
  for (let i = 0; i < chunkIds.length; i += batchSize) {
    const slice = chunkIds.slice(i, i + batchSize);
    const snaps = await Promise.all(
      slice.map((cid) => getDoc(doc(db, 'projects', sanitizeDocId(cid))).catch(() => null))
    );
    for (const s of snaps) {
      if (s && s.exists()) chunkDatas.push(s.data());
    }
  }
  return unpackChunkDocsToFiles(chunkDatas, proj.files || {});
}

function sanitizeProjectFilesForFirestore(files = {}) {
  const out = {};
  let totalSize = 0;
  for (const [k, v] of Object.entries(files || {})) {
    if (typeof v === 'string') {
      if (totalSize + v.length > 750000) continue;
      out[k] = v;
      totalSize += v.length;
    } else if (v && typeof v === 'object') {
      const str = JSON.stringify(v);
      if (totalSize + str.length > 750000) continue;
      out[k] = v;
      totalSize += str.length;
    }
  }
  return out;
}

export async function saveCloudProject({
  id,
  owner,
  name,
  description = '',
  entryFile = 'index.html',
  files = {},
  visibility = 'private',
  allowImport = false,
}) {
  if (!owner?.uid) throw new Error('Sign in required to save cloud project');
  if (owner.isBanned) throw new Error('Your account is suspended from saving projects');
  if (!hasUserPermission(owner, 'canPublishProjects')) {
    throw new Error('NO_PUBLISH_PERMISSION');
  }
  const projectId = sanitizeDocId(id || `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const fileKeys = Object.keys(files || {}).filter((k) => Boolean(k));
  const exts = Array.from(
    new Set(
      fileKeys
        .map((p) => {
          const base = p.split('/').pop() || '';
          const dot = base.indexOf('.');
          return dot >= 0 ? base.slice(dot + 1).toLowerCase() : base.toLowerCase();
        })
        .filter(Boolean)
    )
  ).slice(0, 6);

  const existingSnap = await getDoc(doc(db, 'projects', projectId)).catch(() => null);
  const existing = existingSnap?.exists() ? existingSnap.data() : null;

  const cleanName = String(name || 'my-codelab-project').trim().slice(0, 120) || 'my-codelab-project';
  const { inlineFiles, chunkDocIds, fileCount } = await writeFilesWithOptionalChunking({
    projectId,
    ownerId: owner.uid,
    projectName: cleanName,
    files,
    previousChunkDocIds: existing?.chunkDocIds || [],
  });

  const payload = {
    id: projectId,
    ownerId: owner.uid,
    ownerName: String(owner.displayName || 'Coder').slice(0, 100),
    ownerPhoto: String(owner.photoURL || ''),
    name: cleanName,
    description: String(description || '').trim().slice(0, 600),
    entryFile: entryFile && files[entryFile] !== undefined ? entryFile : fileKeys[0] || 'index.html',
    files: inlineFiles,
    chunkDocIds,
    hasChunks: chunkDocIds.length > 0,
    fileCount,
    extensions: exts,
    visibility: visibility === 'public' ? 'public' : 'private',
    allowImport: Boolean(allowImport),
    viewsCount: existing?.viewsCount || 0,
    forksCount: existing?.forksCount || 0,
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (isFirestoreQuotaPaused()) {
    throw new Error('QUOTA_EXCEEDED');
  }
  try {
    await setDoc(doc(db, 'projects', projectId), payload);
  } catch (err) {
    if (markFirestoreQuotaExceeded(err)) {
      throw new Error('QUOTA_EXCEEDED');
    }
    handleFirestoreError(err, OperationType.WRITE, `projects/${projectId}`);
  }
  return { ...payload, files };
}

export async function updateCloudProjectSettings(projectId, patch) {
  if (!projectId) return;
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `projects/${projectId}`);
  }
}

export async function deleteCloudProject(projectId) {
  if (!projectId) return;
  const cleanId = sanitizeDocId(projectId);
  try {
    const snap = await getDoc(doc(db, 'projects', cleanId)).catch(() => null);
    const chunkIds = snap?.exists() && Array.isArray(snap.data()?.chunkDocIds) ? snap.data().chunkDocIds : [];
    if (chunkIds.length > 0) {
      await Promise.all(
        chunkIds.map((cid) => deleteDoc(doc(db, 'projects', sanitizeDocId(cid))).catch(() => {}))
      );
    }
    await deleteDoc(doc(db, 'projects', cleanId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `projects/${cleanId}`);
  }
}

export async function getCloudProjectById(projectId) {
  if (!projectId) return null;
  const cleanId = sanitizeDocId(projectId);
  const snap = await getDoc(doc(db, 'projects', cleanId));
  if (!snap.exists()) return null;
  const data = snap.data();
  const resolvedFiles = await resolveCloudProjectFiles(data);
  return { ...data, files: resolvedFiles };
}

export async function saveUserCloudWorkspace({
  user,
  projectName = 'my-codelab-project',
  activeFile = '',
  activeCloudProjectId = '',
  files = {},
  deviceId = '',
  updatedAtMs = Date.now(),
}) {
  if (!user?.uid || isFirestoreQuotaPaused()) return null;
  const wsId = sanitizeDocId(`active_ws_${user.uid}`);
  const cleanName = String(projectName || 'my-codelab-project').trim().slice(0, 120) || 'my-codelab-project';

  try {
    const existingSnap = await getDoc(doc(db, 'projects', wsId)).catch(() => null);
    const existing = existingSnap?.exists() ? existingSnap.data() : null;

    const { inlineFiles, chunkDocIds, fileCount } = await writeFilesWithOptionalChunking({
      projectId: wsId,
      ownerId: `${user.uid}__ws`,
      projectName: cleanName,
      files,
      previousChunkDocIds: existing?.chunkDocIds || [],
    });

    const payload = {
      id: wsId,
      ownerId: `${user.uid}__ws`,
      ownerName: String(user.displayName || 'Coder').slice(0, 100),
      name: cleanName,
      projectName: cleanName,
      activeFile: String(activeFile || '').slice(0, 240),
      activeCloudProjectId: String(activeCloudProjectId || '').slice(0, 128),
      files: inlineFiles,
      chunkDocIds,
      hasChunks: chunkDocIds.length > 0,
      fileCount,
      deviceId: String(deviceId || '').slice(0, 128),
      visibility: 'private',
      allowImport: false,
      isActiveWorkspace: true,
      updatedAtMs: Number(updatedAtMs || Date.now()),
      updatedAt: new Date(Number(updatedAtMs || Date.now())).toISOString(),
    };

    await setDoc(doc(db, 'projects', wsId), payload);
    return { ...payload, files };
  } catch (err) {
    markFirestoreQuotaExceeded(err);
    return null;
  }
}

export async function loadUserCloudWorkspace(uid) {
  if (!uid) return null;
  const wsId = sanitizeDocId(`active_ws_${uid}`);
  try {
    const snap = await getDoc(doc(db, 'projects', wsId));
    if (!snap.exists()) return null;
    const data = snap.data();
    const resolvedFiles = await resolveCloudProjectFiles(data);
    return { ...data, files: resolvedFiles };
  } catch {
    return null;
  }
}

export async function incrementCloudProjectViews(projectId) {
  if (!projectId || isFirestoreQuotaPaused()) return;
  try {
    await updateDoc(doc(db, 'projects', projectId), { viewsCount: increment(1) });
  } catch (err) {
    markFirestoreQuotaExceeded(err);
  }
}

export async function incrementCloudProjectForks(projectId) {
  if (!projectId || isFirestoreQuotaPaused()) return;
  try {
    await updateDoc(doc(db, 'projects', projectId), { forksCount: increment(1) });
  } catch (err) {
    markFirestoreQuotaExceeded(err);
  }
}

export function subscribePublicProjects(callback) {
  const q = query(collection(db, 'projects'), where('visibility', '==', 'public'), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .filter((p) => !p?.isChunk && !p?.isActiveWorkspace)
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      callback(list);
    },
    (err) => console.warn('Public projects listener error:', err?.message)
  );
}

export function subscribeMyProjects(ownerId, callback) {
  if (!ownerId) return () => {};
  const q = query(collection(db, 'projects'), where('ownerId', '==', ownerId), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .filter((p) => !p?.isChunk && !p?.isActiveWorkspace)
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      callback(list);
    },
    (err) => console.warn('My projects listener error:', err?.message)
  );
}

export async function requestProjectImport({ project, requester, message = '' }) {
  if (!project?.id || !requester?.uid) throw new Error('Missing requester or project');
  const reqId = sanitizeDocId(`req_${project.id}_${requester.uid}`);
  const payload = {
    id: reqId,
    projectId: project.id,
    projectName: String(project.name || '').slice(0, 120),
    ownerId: project.ownerId,
    requesterId: requester.uid,
    requesterName: String(requester.displayName || 'User').slice(0, 100),
    requesterEmail: String(requester.email || '').slice(0, 160),
    requesterPhoto: String(requester.photoURL || ''),
    status: 'pending',
    message: String(message || '').trim().slice(0, 400),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'import_requests', reqId), payload);
    if (project.ownerId && project.ownerId !== requester.uid) {
      await sendCloudNotification({
        recipientId: project.ownerId,
        title: `📥 طلب استيراد لمشروع "${payload.projectName}"`,
        message: `طلب ${payload.requesterName} إذن استيراد مشروعك السحابي.${payload.message ? ` — "${payload.message}"` : ''}`,
        category: 'cloud',
        sender: requester,
        actionType: 'open_cloud_projects',
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `import_requests/${reqId}`);
  }
  return payload;
}

export async function respondToImportRequest(requestId, status) {
  if (!requestId || !['approved', 'rejected'].includes(status)) return;
  try {
    const reqRef = doc(db, 'import_requests', requestId);
    const snap = await getDoc(reqRef).catch(() => null);
    const existing = snap?.exists() ? snap.data() : null;
    await updateDoc(reqRef, {
      status,
      updatedAt: new Date().toISOString(),
    });
    if (existing?.requesterId) {
      const approved = status === 'approved';
      await sendCloudNotification({
        recipientId: existing.requesterId,
        title: approved
          ? `✅ تمت الموافقة على استيراد "${existing.projectName || 'المشروع'}"`
          : `❌ تم رفض طلب استيراد "${existing.projectName || 'المشروع'}"`,
        message: approved
          ? 'يمكنك الآن استيراد المشروع وفتحه داخل محرر كود لاب.'
          : 'قام مالك المشروع برفض طلب الاستيراد حالياً.',
        category: 'cloud',
        actionType: 'open_cloud_projects',
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `import_requests/${requestId}`);
  }
}

export function subscribeOwnerImportRequests(ownerId, callback) {
  if (!ownerId) return () => {};
  const q = query(collection(db, 'import_requests'), where('ownerId', '==', ownerId), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      callback(list);
    },
    (err) => console.warn('Owner import requests listener error:', err?.message)
  );
}

export function subscribeRequesterImportRequests(requesterId, callback) {
  if (!requesterId) return () => {};
  const q = query(collection(db, 'import_requests'), where('requesterId', '==', requesterId), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const map = {};
      for (const d of snap.docs) {
        const data = d.data();
        if (data?.projectId) map[data.projectId] = data;
      }
      callback(map);
    },
    (err) => console.warn('Requester import requests listener error:', err?.message)
  );
}

// ---------- Community Group Chat & Private 1-on-1 Messages ----------

export function getDirectRoomId(uidA, uidB) {
  const [a, b] = [String(uidA || ''), String(uidB || '')].sort();
  return sanitizeDocId(`dm_${a}_${b}`);
}

export async function fetchChatSettingsOnce() {
  try {
    const snap = await getDoc(doc(db, 'app_config', 'chat_settings'));
    if (snap.exists()) return normalizeChatSettings(snap.data());
  } catch {}
  return { ...DEFAULT_CHAT_SETTINGS };
}

export function subscribeChatSettings(callback) {
  return onSnapshot(
    doc(db, 'app_config', 'chat_settings'),
    (snap) => {
      if (snap.exists()) {
        callback(normalizeChatSettings(snap.data()));
      } else {
        callback({ ...DEFAULT_CHAT_SETTINGS });
      }
    },
    (err) => console.warn('Chat settings listener warning:', err?.message)
  );
}

export async function adminUpdateChatSettings(actor, patch) {
  if (!actor?.uid || (!actor.isAdmin && !hasUserPermission(actor, 'canModerateChat'))) {
    throw new Error('UNAUTHORIZED_ADMIN_ACTION');
  }
  const current = await fetchChatSettingsOnce();
  const next = normalizeChatSettings({
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
    updatedBy: actor.displayName || actor.uid,
  });
  const docPayload = {
    // Preserve app_config base shape required by Firestore rules alongside chat settings fields
    uid: 'chat_settings',
    displayName: 'Chat Settings',
    email: 'chat-settings@codelab.local',
    passwordHash: 'chat_settings_config_v1',
    ...next,
  };
  await setDoc(doc(db, 'app_config', 'chat_settings'), docPayload, { merge: true });
  return next;
}

function sanitizeReplyTo(replyTo) {
  if (!replyTo || typeof replyTo !== 'object' || !replyTo.id) return null;
  return {
    id: String(replyTo.id).slice(0, 128),
    senderName: String(replyTo.senderName || 'User').slice(0, 100),
    type: replyTo.type === 'audio' ? 'audio' : 'text',
    text: String(replyTo.text || '').slice(0, 240),
  };
}

export async function sendGroupChatMessage({
  sender,
  type = 'text',
  text = '',
  audioDataUrl = '',
  audioDuration = 0,
  attachmentKind = '',
  fileName = '',
  fileDataUrl = '',
  fileMime = '',
  fileSize = 0,
  replyTo = null,
}) {
  if (!sender?.uid) throw new Error('Sign in required');
  const msgType = type === 'audio' ? 'audio' : 'text';
  const cleanFileDataUrl = msgType === 'text' ? String(fileDataUrl || '').slice(0, 620000) : '';
  const cleanText = String(text || '').slice(0, 4000);
  if (msgType === 'text' && !cleanText.trim() && !cleanFileDataUrl) {
    throw new Error('EMPTY_MESSAGE');
  }
  const settings = await fetchChatSettingsOnce();
  const access = evaluateChatSendAccess(sender, 'group', settings, cleanFileDataUrl ? 'file' : msgType);
  if (!access.allowed) {
    throw new Error(access.reason || 'CHAT_SEND_DENIED');
  }
  const msgId = sanitizeDocId(`msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const cleanReplyTo = sanitizeReplyTo(replyTo);
  const payload = {
    id: msgId,
    roomId: 'global',
    senderId: sender.uid,
    senderName: String(sender.displayName || 'User').slice(0, 100),
    senderPhoto: String(sender.photoURL || ''),
    senderRole: sender.isAdmin ? 'admin' : 'user',
    senderVerified: Boolean(sender.isVerified || sender.isAdmin),
    type: msgType,
    text: cleanText,
    audioDataUrl: msgType === 'audio' ? String(audioDataUrl || '').slice(0, 740000) : '',
    audioDuration: Number(audioDuration || 0),
    attachmentKind: cleanFileDataUrl ? String(attachmentKind || 'file').slice(0, 24) : '',
    fileName: cleanFileDataUrl ? String(fileName || 'file').slice(0, 180) : '',
    fileDataUrl: cleanFileDataUrl,
    fileMime: cleanFileDataUrl ? String(fileMime || '').slice(0, 120) : '',
    fileSize: cleanFileDataUrl ? Number(fileSize || 0) : 0,
    ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
    reactions: {},
    deletedFor: [],
    deleted: false,
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'chat_messages', msgId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chat_messages/${msgId}`);
  }
  return payload;
}

export async function deleteGroupChatMessage(messageId, uid = '', mode = 'everyone', actor = null) {
  if (!messageId) return;
  const ref = doc(db, 'chat_messages', messageId);
  try {
    if (mode === 'me') {
      if (!uid) throw new Error('Sign in required');
      await updateDoc(ref, {
        deletedFor: arrayUnion(String(uid)),
      });
      return;
    }
    if (actor) {
      const snap = await getDoc(ref);
      if (snap.exists() && !canModerateChatMessage(actor, snap.data())) {
        throw new Error('UNAUTHORIZED_DELETE');
      }
    }
    await updateDoc(ref, {
      deleted: true,
      text: '',
      audioDataUrl: '',
      fileDataUrl: '',
      fileName: '',
      attachmentKind: '',
      reactions: {},
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chat_messages/${messageId}`);
  }
}

export function subscribeGroupChatMessages(callback) {
  const q = query(collection(db, 'chat_messages'), orderBy('createdAt', 'asc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      callback(snap.docs.map((d) => d.data()));
    },
    (err) => console.warn('Group chat listener error:', err?.message)
  );
}

export async function sendDirectChatMessage({
  sender,
  recipientId,
  type = 'text',
  text = '',
  audioDataUrl = '',
  audioDuration = 0,
  attachmentKind = '',
  fileName = '',
  fileDataUrl = '',
  fileMime = '',
  fileSize = 0,
  replyTo = null,
}) {
  if (!sender?.uid || !recipientId) throw new Error('Sign in required');
  const msgType = type === 'audio' ? 'audio' : 'text';
  const cleanFileDataUrl = msgType === 'text' ? String(fileDataUrl || '').slice(0, 620000) : '';
  const cleanText = String(text || '').slice(0, 4000);
  if (msgType === 'text' && !cleanText.trim() && !cleanFileDataUrl) {
    throw new Error('EMPTY_MESSAGE');
  }
  const settings = await fetchChatSettingsOnce();
  const access = evaluateChatSendAccess(sender, 'dm', settings, cleanFileDataUrl ? 'file' : msgType);
  if (!access.allowed) {
    throw new Error(access.reason || 'CHAT_SEND_DENIED');
  }
  const roomId = getDirectRoomId(sender.uid, recipientId);
  const msgId = sanitizeDocId(`dm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const cleanReplyTo = sanitizeReplyTo(replyTo);
  const payload = {
    id: msgId,
    roomId,
    senderId: sender.uid,
    senderName: String(sender.displayName || 'User').slice(0, 100),
    senderPhoto: String(sender.photoURL || ''),
    senderRole: sender.isAdmin ? 'admin' : 'user',
    senderVerified: Boolean(sender.isVerified || sender.isAdmin),
    recipientId: String(recipientId),
    type: msgType,
    text: cleanText,
    audioDataUrl: msgType === 'audio' ? String(audioDataUrl || '').slice(0, 740000) : '',
    audioDuration: Number(audioDuration || 0),
    attachmentKind: cleanFileDataUrl ? String(attachmentKind || 'file').slice(0, 24) : '',
    fileName: cleanFileDataUrl ? String(fileName || 'file').slice(0, 180) : '',
    fileDataUrl: cleanFileDataUrl,
    fileMime: cleanFileDataUrl ? String(fileMime || '').slice(0, 120) : '',
    fileSize: cleanFileDataUrl ? Number(fileSize || 0) : 0,
    ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
    reactions: {},
    deletedFor: [],
    deleted: false,
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'direct_messages', msgId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `direct_messages/${msgId}`);
  }
  return payload;
}

export async function deleteDirectChatMessage(messageId, uid = '', mode = 'everyone', actor = null) {
  if (!messageId) return;
  const ref = doc(db, 'direct_messages', messageId);
  try {
    if (mode === 'me') {
      if (!uid) throw new Error('Sign in required');
      await updateDoc(ref, {
        deletedFor: arrayUnion(String(uid)),
      });
      return;
    }
    if (actor) {
      const snap = await getDoc(ref);
      if (snap.exists() && !canModerateChatMessage(actor, snap.data())) {
        throw new Error('UNAUTHORIZED_DELETE');
      }
    }
    await updateDoc(ref, {
      deleted: true,
      text: '',
      audioDataUrl: '',
      fileDataUrl: '',
      fileName: '',
      attachmentKind: '',
      reactions: {},
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `direct_messages/${messageId}`);
  }
}

export async function toggleChatMessageReaction({ channelType = 'group', messageId, emoji, uid }) {
  if (!messageId || !emoji || !uid) return;
  const colName = channelType === 'dm' ? 'direct_messages' : 'chat_messages';
  const cleanEmoji = String(emoji).trim().slice(0, 16);
  if (!cleanEmoji) return;
  const ref = doc(db, colName, messageId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    if (data?.deleted) return;
    const prevReactions = data?.reactions && typeof data.reactions === 'object' ? { ...data.reactions } : {};
    const existingList = Array.isArray(prevReactions[cleanEmoji]) ? [...prevReactions[cleanEmoji]] : [];
    const idx = existingList.indexOf(uid);
    if (idx >= 0) {
      existingList.splice(idx, 1);
    } else {
      existingList.push(uid);
    }
    if (existingList.length === 0) {
      delete prevReactions[cleanEmoji];
    } else {
      prevReactions[cleanEmoji] = existingList;
    }
    await updateDoc(ref, { reactions: prevReactions });
    return prevReactions;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${colName}/${messageId}`);
  }
}

export function subscribeDirectChatMessages(roomId, callback) {
  if (!roomId) return () => {};
  const q = query(collection(db, 'direct_messages'), where('roomId', '==', roomId), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
      callback(list);
    },
    (err) => console.warn('Direct chat listener error:', err?.message)
  );
}

// ---------- Real-Time Collaborative Coding ----------

function extractCollabLookupToken(rawInput = '') {
  const raw = String(rawInput || '').trim();
  if (!raw) return '';
  try {
    if (raw.includes('collab=')) {
      const parsed = new URL(raw.startsWith('http') ? raw : `https://codelab.local/${raw.replace(/^\/+/, '')}`);
      const q = parsed.searchParams.get('collab');
      if (q) return q.trim();
    }
  } catch {}
  return raw;
}

export async function createCollabSession({ owner, projectName = 'Live Collab Project', files = {}, activeFile = 'index.html' }) {
  if (!owner?.uid) throw new Error('Sign in required');
  if (owner.isBanned || !hasUserPermission(owner, 'canCollaborate')) {
    throw new Error('NO_COLLAB_PERMISSION');
  }
  const sessionId = sanitizeDocId(`collab_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const inviteCode = `CL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const safeFiles = sanitizeProjectFilesForFirestore(files);
  const resolvedActive = activeFile && safeFiles[activeFile] !== undefined ? activeFile : Object.keys(safeFiles)[0] || 'index.html';
  const participantKey = sanitizeDocId(owner.uid);
  const initialFileRevs = {};
  for (const key of Object.keys(safeFiles)) {
    initialFileRevs[key] = 1;
  }

  const payload = {
    id: sessionId,
    projectName: String(projectName || 'Live Collab').slice(0, 120),
    ownerId: owner.uid,
    ownerName: String(owner.displayName || 'Host').slice(0, 100),
    inviteCode,
    files: safeFiles,
    fileRevs: initialFileRevs,
    activeFile: resolvedActive,
    lastEditedBy: owner.uid,
    lastEditedByName: String(owner.displayName || 'Host').slice(0, 100),
    lastEditedFile: resolvedActive,
    lastEditRev: 1,
    participants: {
      [participantKey]: {
        uid: owner.uid,
        displayName: owner.displayName || 'Host',
        photoURL: owner.photoURL || '',
        color: getCollaboratorColor(owner.uid),
        activeFile: resolvedActive,
        cursor: { line: 1, col: 1, anchor: 0, head: 0 },
        isTyping: false,
        lastActiveAt: Date.now(),
      },
    },
    jitsiRoom: `CodeLabCollab_${sessionId}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (isFirestoreQuotaPaused()) {
    throw new Error('QUOTA_EXCEEDED');
  }
  try {
    await setDoc(doc(db, 'collaborations', sessionId), payload);
  } catch (err) {
    if (markFirestoreQuotaExceeded(err)) {
      throw new Error('QUOTA_EXCEEDED');
    }
    handleFirestoreError(err, OperationType.CREATE, `collaborations/${sessionId}`);
  }
  return payload;
}

export async function joinCollabSessionByIdOrCode(idOrCode, user) {
  if (!user?.uid || !idOrCode) throw new Error('Missing room code or user');
  if (user.isBanned || !hasUserPermission(user, 'canCollaborate')) {
    throw new Error('NO_COLLAB_PERMISSION');
  }
  const raw = extractCollabLookupToken(idOrCode);
  let sessionDoc = null;

  try {
    const directRef = doc(db, 'collaborations', sanitizeDocId(raw));
    const directSnap = await getDoc(directRef);
    if (directSnap.exists()) {
      sessionDoc = directSnap.data();
    }
  } catch {}

  if (!sessionDoc) {
    try {
      const qSnap = await getDocs(
        query(collection(db, 'collaborations'), where('inviteCode', '==', raw.toUpperCase()), limit(1))
      );
      if (!qSnap.empty) {
        sessionDoc = qSnap.docs[0].data();
      }
    } catch {
      try {
        const allSnap = await getDocs(query(collection(db, 'collaborations'), limit(120)));
        const targetUpper = raw.toUpperCase();
        const matched = allSnap.docs.map(d => d.data()).find(d => 
          d.id?.toLowerCase() === raw.toLowerCase() || 
          d.inviteCode?.toUpperCase() === targetUpper ||
          d.id?.toUpperCase() === targetUpper
        );
        if (matched) sessionDoc = matched;
      } catch {}
    }
  }

  if (!sessionDoc) {
    throw new Error('ROOM_NOT_FOUND');
  }

  const participantKey = sanitizeDocId(user.uid);
  const participantEntry = {
    uid: user.uid,
    displayName: user.displayName || 'Collaborator',
    photoURL: user.photoURL || '',
    color: getCollaboratorColor(user.uid),
    activeFile: sessionDoc.activeFile || Object.keys(sessionDoc.files || {})[0] || '',
    cursor: { line: 1, col: 1, anchor: 0, head: 0 },
    isTyping: false,
    lastActiveAt: Date.now(),
  };

  if (isFirestoreQuotaPaused()) {
    throw new Error('QUOTA_EXCEEDED');
  }
  try {
    await updateDoc(doc(db, 'collaborations', sessionDoc.id), {
      [`participants.${participantKey}`]: participantEntry,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    if (markFirestoreQuotaExceeded(err)) {
      throw new Error('QUOTA_EXCEEDED');
    }
    throw err;
  }

  return {
    ...sessionDoc,
    participants: {
      ...(sessionDoc.participants || {}),
      [participantKey]: participantEntry,
    },
  };
}

/**
 * Atomically merges dirty local file edits into the shared Firestore session document
 * using a 3-way diff3 merge against `baseFiles` so simultaneous edits by multiple users
 * on the same file (or different files) are preserved instead of overwritten.
 */
export async function syncCollabFileTransaction(
  sessionId,
  { baseFiles = {}, dirtyFiles = {}, deletedPaths = [], activeFile = '', editorUid = '', editorName = '' }
) {
  if (!sessionId || isFirestoreQuotaPaused()) return null;
  const cleanId = sanitizeDocId(sessionId);
  const sessionRef = doc(db, 'collaborations', cleanId);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(sessionRef);
      if (!snap.exists()) return null;
      const serverData = snap.data() || {};
      const serverFiles = { ...(serverData.files || {}) };
      const serverFileRevs = { ...(serverData.fileRevs || {}) };
      let mergedFromConflict = false;
      let lastChangedFile = activeFile || serverData.activeFile || '';
      let anyFileMutated = false;

      for (const delPath of deletedPaths || []) {
        if (delPath && serverFiles[delPath] !== undefined) {
          delete serverFiles[delPath];
          delete serverFileRevs[delPath];
          anyFileMutated = true;
        }
      }

      for (const [path, localVal] of Object.entries(dirtyFiles || {})) {
        if (!path) continue;
        lastChangedFile = path;
        const serverVal = serverFiles[path];
        if (typeof localVal === 'string') {
          if (typeof serverVal === 'string') {
            const baseVal = typeof baseFiles[path] === 'string' ? baseFiles[path] : serverVal;
            if (serverVal !== baseVal && serverVal !== localVal) {
              mergedFromConflict = true;
              const merged = mergeThreeWay(baseVal, serverVal, localVal);
              if (merged !== serverVal) {
                serverFiles[path] = merged;
                anyFileMutated = true;
              }
            } else if (serverVal !== localVal) {
              serverFiles[path] = localVal;
              anyFileMutated = true;
            }
          } else {
            serverFiles[path] = localVal;
            anyFileMutated = true;
          }
          if (anyFileMutated) {
            serverFileRevs[path] = Number(serverFileRevs[path] || 0) + 1;
          }
        } else if (localVal && typeof localVal === 'object') {
          serverFiles[path] = localVal;
          serverFileRevs[path] = Number(serverFileRevs[path] || 0) + 1;
          anyFileMutated = true;
        }
      }

      if (!anyFileMutated) {
        return {
          files: serverFiles,
          fileRevs: serverFileRevs,
          rev: Number(serverData.lastEditRev || 0),
          mergedFromConflict: false,
        };
      }

      const safeFiles = sanitizeProjectFilesForFirestore(serverFiles);
      const nextRev = Math.max(Number(serverData.lastEditRev || 0) + 1, Date.now());
      const resolvedActive =
        activeFile && safeFiles[activeFile] !== undefined
          ? activeFile
          : Object.keys(safeFiles)[0] || serverData.activeFile || 'index.html';

      const patch = {
        files: safeFiles,
        fileRevs: serverFileRevs,
        lastEditedBy: String(editorUid || ''),
        lastEditedByName: String(editorName || 'Developer').slice(0, 100),
        lastEditedFile: String(lastChangedFile || resolvedActive).slice(0, 160),
        lastEditRev: nextRev,
        updatedAt: new Date().toISOString(),
      };

      if (editorUid) {
        const participantKey = sanitizeDocId(editorUid);
        const prevPart = serverData.participants?.[participantKey] || {};
        patch[`participants.${participantKey}`] = {
          ...prevPart,
          uid: editorUid,
          displayName: editorName || prevPart.displayName || 'Developer',
          color: prevPart.color || getCollaboratorColor(editorUid),
          activeFile: resolvedActive,
          isTyping: false,
          lastActiveAt: Date.now(),
        };
      }

      tx.update(sessionRef, patch);
      return {
        files: safeFiles,
        fileRevs: serverFileRevs,
        rev: nextRev,
        mergedFromConflict,
      };
    });
  } catch (err) {
    markFirestoreQuotaExceeded(err);
    console.warn('Collab transaction sync warning:', err?.message);
    return null;
  }
}

export async function pushCollabWorkspaceUpdate(sessionId, { files, activeFile, editorUid, editorName, rev }) {
  if (!sessionId || isFirestoreQuotaPaused()) return;
  const safeFiles = sanitizeProjectFilesForFirestore(files);
  try {
    await updateDoc(doc(db, 'collaborations', sanitizeDocId(sessionId)), {
      files: safeFiles,
      activeFile: activeFile || Object.keys(safeFiles)[0] || 'index.html',
      lastEditedBy: editorUid || '',
      lastEditedByName: editorName || '',
      lastEditRev: Number(rev || Date.now()),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    markFirestoreQuotaExceeded(err);
    console.warn('Collab sync update warning:', err?.message);
  }
}

/**
 * Lightweight per-user presence & live cursor update using dot-notation path
 * so multiple users updating cursors concurrently never overwrite each other.
 */
export async function updateCollabPresence(sessionId, user, { activeFile = '', cursor = null, isTyping = false } = {}) {
  if (!sessionId || !user?.uid || isFirestoreQuotaPaused()) return;
  const cleanId = sanitizeDocId(sessionId);
  const participantKey = sanitizeDocId(user.uid);
  const safeCursor = cursor
    ? {
        line: Math.max(1, Number(cursor.line || 1)),
        col: Math.max(1, Number(cursor.col || 1)),
        anchor: Math.max(0, Number(cursor.anchor || 0)),
        head: Math.max(0, Number(cursor.head || 0)),
      }
    : { line: 1, col: 1, anchor: 0, head: 0 };

  try {
    await updateDoc(doc(db, 'collaborations', cleanId), {
      [`participants.${participantKey}`]: {
        uid: user.uid,
        displayName: String(user.displayName || 'Collaborator').slice(0, 100),
        photoURL: String(user.photoURL || ''),
        color: getCollaboratorColor(user.uid),
        activeFile: String(activeFile || '').slice(0, 160),
        cursor: safeCursor,
        isTyping: Boolean(isTyping),
        lastActiveAt: Date.now(),
      },
    });
  } catch (err) {
    markFirestoreQuotaExceeded(err);
    console.warn('Collab presence warning:', err?.message);
  }
}

export function subscribeCollabSession(sessionId, callback) {
  if (!sessionId) return () => {};
  return onSnapshot(
    doc(db, 'collaborations', sanitizeDocId(sessionId)),
    (snap) => {
      if (snap.exists()) callback(snap.data());
      else callback(null);
    },
    (err) => console.warn('Collab listener error:', err?.message)
  );
}

export async function leaveCollabSession(sessionId, uid) {
  if (!sessionId || !uid) return;
  try {
    const ref = doc(db, 'collaborations', sanitizeDocId(sessionId));
    const participantKey = sanitizeDocId(uid);
    await updateDoc(ref, {
      [`participants.${participantKey}`]: deleteField(),
      updatedAt: new Date().toISOString(),
    });
  } catch {}
}

// ---------- Admin User Management, Verification, Warnings, Bans & Full Inspection ----------

function assertIsAdmin(adminUser) {
  if (!adminUser?.uid || !adminUser.isAdmin) {
    throw new Error('ADMIN_ONLY');
  }
}

export function subscribeAllUsersAdmin(callback) {
  const q = query(collection(db, 'users'), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => publicUserProjection(d.data()))
        .filter(Boolean)
        .sort((a, b) => {
          if (a.isAdmin !== b.isAdmin) return a.isAdmin ? -1 : 1;
          return String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
        });
      callback(list);
    },
    (err) => console.warn('Admin users listener warning:', err?.message)
  );
}

export function subscribeAllProjectsAdmin(callback) {
  const q = query(collection(db, 'projects'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      callback(list);
    },
    (err) => console.warn('Admin projects listener warning:', err?.message)
  );
}

export async function adminFetchUserActivityDetails(targetUid) {
  if (!targetUid) return null;
  const [userSnap, projSnap, certSnap, progressSnap, chatSnap, dmSentSnap] = await Promise.all([
    getDoc(doc(db, 'users', targetUid)).catch(() => null),
    getDocs(query(collection(db, 'projects'), where('ownerId', '==', targetUid))).catch(() => null),
    getDocs(query(collection(db, 'certificates'), where('uid', '==', targetUid))).catch(() => null),
    getDoc(doc(db, 'user_progress', targetUid)).catch(() => null),
    getDocs(query(collection(db, 'chat_messages'), where('senderId', '==', targetUid), limit(50))).catch(() => null),
    getDocs(query(collection(db, 'direct_messages'), where('senderId', '==', targetUid), limit(50))).catch(() => null),
  ]);

  const user = userSnap?.exists() ? publicUserProjection(userSnap.data()) : null;
  const projects = projSnap ? projSnap.docs.map((d) => d.data()).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))) : [];
  const certificates = certSnap ? certSnap.docs.map((d) => d.data()).sort((a, b) => String(b.issuedAt || '').localeCompare(String(a.issuedAt || ''))) : [];
  const progress = progressSnap?.exists() ? progressSnap.data() : null;
  const groupMessages = chatSnap ? chatSnap.docs.map((d) => d.data()).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))) : [];
  const directMessages = dmSentSnap ? dmSentSnap.docs.map((d) => d.data()).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))) : [];

  return {
    user,
    projects,
    certificates,
    progress,
    groupMessages,
    directMessages,
  };
}

export async function adminSetUserVerified(adminUser, targetUid, isVerified) {
  assertIsAdmin(adminUser);
  if (!targetUid) return;
  await updateDoc(doc(db, 'users', targetUid), {
    isVerified: Boolean(isVerified),
    updatedAt: new Date().toISOString(),
  });
  await sendCloudNotification({
    recipientId: targetUid,
    title: isVerified ? '✅ تم توثيق حسابك!' : 'ℹ️ تحديث حالة التوثيق',
    message: isVerified
      ? 'تم منحك شارة الحساب الموثق من الإدارة.'
      : 'تمت إزالة شارة التوثيق عن حسابك من الإدارة.',
    category: 'admin',
    sender: adminUser,
  });
}

export async function adminWarnUser(adminUser, targetUid, reason) {
  assertIsAdmin(adminUser);
  if (!targetUid) return;
  const cleanReason = String(reason || '').trim().slice(0, 300);
  if (!cleanReason) throw new Error('WARNING_REASON_REQUIRED');
  const snap = await getDoc(doc(db, 'users', targetUid));
  if (!snap.exists()) throw new Error('USER_NOT_FOUND');
  const existing = snap.data();
  const prevWarnings = Array.isArray(existing.warnings) ? existing.warnings : [];
  const warningEntry = {
    id: `warn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    reason: cleanReason,
    byName: adminUser.displayName || 'Admin',
    createdAt: new Date().toISOString(),
  };
  const nextWarnings = [warningEntry, ...prevWarnings].slice(0, 30);
  await updateDoc(doc(db, 'users', targetUid), {
    warnings: nextWarnings,
    warningsCount: nextWarnings.length,
    lastWarning: warningEntry,
    updatedAt: new Date().toISOString(),
  });
  await sendCloudNotification({
    recipientId: targetUid,
    title: '⚠️ تنبيه إداري جديد',
    message: `أرسلت الإدارة تنبيهاً لحسابك: ${cleanReason}`,
    category: 'admin',
    sender: adminUser,
  });
  return warningEntry;
}

export async function adminClearUserWarnings(adminUser, targetUid) {
  assertIsAdmin(adminUser);
  if (!targetUid) return;
  await updateDoc(doc(db, 'users', targetUid), {
    warnings: [],
    warningsCount: 0,
    lastWarning: null,
    updatedAt: new Date().toISOString(),
  });
}

export async function adminSetUserBanned(adminUser, targetUid, isBanned, banReason = '') {
  assertIsAdmin(adminUser);
  if (!targetUid || targetUid === adminUser.uid) throw new Error('CANNOT_BAN_SELF');
  await updateDoc(doc(db, 'users', targetUid), {
    isBanned: Boolean(isBanned),
    banReason: Boolean(isBanned) ? String(banReason || '').trim().slice(0, 300) : '',
    updatedAt: new Date().toISOString(),
  });
}

export async function adminUpdateUserPermissions(adminUser, targetUid, permissions) {
  assertIsAdmin(adminUser);
  if (!targetUid) return;
  const normalized = normalizeUserPermissions(permissions);
  await updateDoc(doc(db, 'users', targetUid), {
    permissions: normalized,
    role: normalized.customEnabled && normalized.canModerateChat ? 'moderator' : 'user',
    updatedAt: new Date().toISOString(),
  });
}

export async function adminDeleteUserAccount(adminUser, targetUid) {
  assertIsAdmin(adminUser);
  if (!targetUid || targetUid === adminUser.uid) throw new Error('CANNOT_DELETE_SELF');
  const targetSnap = await getDoc(doc(db, 'users', targetUid));
  if (targetSnap.exists() && targetSnap.data()?.isAdmin) {
    throw new Error('CANNOT_DELETE_ADMIN');
  }
  await deleteDoc(doc(db, 'users', targetUid));
  await deleteDoc(doc(db, 'user_progress', targetUid)).catch(() => {});
}

export async function adminDeleteAllNonAdminUsers(adminUser) {
  assertIsAdmin(adminUser);
  const snap = await getDocs(collection(db, 'users'));
  let deletedCount = 0;
  for (const d of snap.docs) {
    const data = d.data();
    const isTargetAdmin = Boolean(data?.isAdmin) || data?.role === 'admin' || d.id === adminUser.uid;
    if (isTargetAdmin) continue;
    await deleteDoc(doc(db, 'users', d.id));
    await deleteDoc(doc(db, 'user_progress', d.id)).catch(() => {});
    deletedCount += 1;
  }
  return { deletedCount };
}

// ---------- Cloud & Admin Notifications ----------

export async function sendCloudNotification({
  recipientId = 'all',
  title,
  message,
  category = 'system',
  sender = null,
  actionType = '',
}) {
  const cleanTitle = String(title || '').trim().slice(0, 160);
  const cleanMessage = String(message || '').trim().slice(0, 1000);
  if (!cleanTitle || !cleanMessage) return null;
  const notifId = sanitizeDocId(`notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const payload = {
    id: notifId,
    recipientId: String(recipientId || 'all').slice(0, 128),
    title: cleanTitle,
    message: cleanMessage,
    category: String(category || 'system').slice(0, 40),
    senderId: String(sender?.uid || 'system').slice(0, 128),
    senderName: String(sender?.displayName || 'CodeLab').slice(0, 100),
    actionType: String(actionType || '').slice(0, 64),
    source: 'cloud',
    createdAt: new Date().toISOString(),
  };
  if (isFirestoreQuotaPaused()) return null;
  try {
    await setDoc(doc(db, 'notifications', notifId), payload);
    return payload;
  } catch (err) {
    markFirestoreQuotaExceeded(err);
    console.warn('Cloud notification write warning:', err?.message);
    return null;
  }
}

export async function adminBroadcastNotification(adminUser, { recipientId = 'all', title, message, category = 'admin', actionType = '' }) {
  assertIsAdmin(adminUser);
  const cleanTitle = String(title || '').trim().slice(0, 160);
  const cleanMessage = String(message || '').trim().slice(0, 1000);
  if (!cleanTitle || !cleanMessage) {
    throw new Error('NOTIFICATION_FIELDS_REQUIRED');
  }
  const notifId = sanitizeDocId(`notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const payload = {
    id: notifId,
    recipientId: String(recipientId || 'all').slice(0, 128),
    title: cleanTitle,
    message: cleanMessage,
    category: String(category || 'admin').slice(0, 40),
    senderId: adminUser.uid,
    senderName: String(adminUser.displayName || 'Admin').slice(0, 100),
    actionType: String(actionType || '').slice(0, 64),
    source: 'cloud',
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'notifications', notifId), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `notifications/${notifId}`);
  }
}

export function subscribeUserNotifications(uid, callback) {
  let globalList = [];
  let userList = [];

  const emit = () => {
    const merged = new Map();
    for (const item of [...globalList, ...userList]) {
      if (item?.id) merged.set(item.id, item);
    }
    const sorted = Array.from(merged.values())
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 60);
    callback(sorted);
  };

  const unsubAll = onSnapshot(
    query(collection(db, 'notifications'), where('recipientId', '==', 'all'), limit(60)),
    (snap) => {
      globalList = snap.docs.map((d) => ({ ...d.data(), source: 'cloud' }));
      emit();
    },
    (err) => console.warn('Global notifications listener warning:', err?.message)
  );

  let unsubUser = () => {};
  if (uid) {
    unsubUser = onSnapshot(
      query(collection(db, 'notifications'), where('recipientId', '==', uid), limit(60)),
      (snap) => {
        userList = snap.docs.map((d) => ({ ...d.data(), source: 'cloud' }));
        emit();
      },
      (err) => console.warn('User notifications listener warning:', err?.message)
    );
  }

  return () => {
    unsubAll();
    unsubUser();
  };
}

// ---------- Community Custom Programming Languages ----------

const CUSTOM_LANGS_LS_KEY = 'codelab_custom_languages_v1';
const GUEST_CREATOR_LS_KEY = 'codelab_guest_creator_id_v1';

export function getOrCreateGuestCreatorId() {
  if (typeof window === 'undefined') return 'guest_server';
  try {
    let existing = localStorage.getItem(GUEST_CREATOR_LS_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,80}$/.test(existing)) return existing;
    existing = `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    localStorage.setItem(GUEST_CREATOR_LS_KEY, existing);
    return existing;
  } catch {
    return `guest_${Date.now().toString(36)}`;
  }
}

export function loadCachedCustomLanguages() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_LANGS_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCachedCustomLanguages(list = []) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CUSTOM_LANGS_LS_KEY, JSON.stringify(Array.isArray(list) ? list : []));
  } catch {}
}

function sanitizeCustomDictionary(dict) {
  if (!dict || typeof dict !== 'object') return null;
  const overview = String(dict.overview || '').trim().slice(0, 2000);
  const paradigm = String(dict.paradigm || '').trim().slice(0, 160);
  const notes = String(dict.notes || '').trim().slice(0, 1500);
  const keywords = (Array.isArray(dict.keywords) ? dict.keywords : [])
    .map((k) => String(k || '').trim().slice(0, 48))
    .filter(Boolean)
    .slice(0, 60);
  const functions = (Array.isArray(dict.functions) ? dict.functions : [])
    .map((fn) => ({
      name: String(fn?.name || '').trim().slice(0, 80),
      signature: String(fn?.signature || '').trim().slice(0, 120),
      desc: String(fn?.desc || '').trim().slice(0, 500),
      example: String(fn?.example || '').trim().slice(0, 800),
    }))
    .filter((fn) => fn.name || fn.desc || fn.example)
    .slice(0, 40);
  const examples = (Array.isArray(dict.examples) ? dict.examples : [])
    .map((ex) => ({
      level: String(ex?.level || '').trim().slice(0, 60),
      title: String(ex?.title || '').trim().slice(0, 120),
      code: String(ex?.code || '').slice(0, 4000),
    }))
    .filter((ex) => ex.title || ex.code)
    .slice(0, 20);

  if (!overview && !notes && keywords.length === 0 && functions.length === 0 && examples.length === 0) {
    return null;
  }
  return { overview, paradigm, notes, keywords, functions, examples };
}

function sanitizeCustomLevels(levels) {
  if (!Array.isArray(levels)) return [];
  return levels
    .slice(0, 50)
    .map((lv, idx) => {
      const mcq = (Array.isArray(lv?.mcq) ? lv.mcq : [])
        .map((q, qIdx) => {
          const opts = (Array.isArray(q?.options) ? q.options : [])
            .map((o) => String(o || '').trim().slice(0, 200))
            .filter(Boolean)
            .slice(0, 6);
          const question = String(q?.question || '').trim().slice(0, 400);
          if (!question || opts.length < 2) return null;
          return {
            id: String(q?.id || `mcq_${idx + 1}_${qIdx + 1}`).slice(0, 48),
            question,
            options: opts,
            correctIndex: Math.max(0, Math.min(opts.length - 1, Number(q?.correctIndex) || 0)),
            explanation: String(q?.explanation || '').trim().slice(0, 400),
          };
        })
        .filter(Boolean)
        .slice(0, 8);

      const tf = (Array.isArray(lv?.tf) ? lv.tf : [])
        .map((q, qIdx) => {
          const statement = String(q?.statement || '').trim().slice(0, 400);
          if (!statement) return null;
          return {
            id: String(q?.id || `tf_${idx + 1}_${qIdx + 1}`).slice(0, 48),
            statement,
            correctAnswer: Boolean(q?.correctAnswer),
            explanation: String(q?.explanation || '').trim().slice(0, 400),
          };
        })
        .filter(Boolean)
        .slice(0, 8);

      const checksKeywords = (Array.isArray(lv?.checksKeywords) ? lv.checksKeywords : [])
        .map((k) => String(k || '').trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 12);

      const title = String(lv?.title || '').trim().slice(0, 140);
      const explanation = String(lv?.explanation || '').trim().slice(0, 2500);
      const task = String(lv?.task || '').trim().slice(0, 1000);
      const solution = String(lv?.solution || '').slice(0, 6000);

      if (!title && !task && !solution && mcq.length === 0 && tf.length === 0) {
        return null;
      }

      return {
        levelNumber: idx + 1,
        title: title || `Level ${idx + 1}`,
        syntaxTag: String(lv?.syntaxTag || '').trim().slice(0, 80),
        explanation,
        task,
        hint: String(lv?.hint || '').trim().slice(0, 600),
        starterCode: String(lv?.starterCode || '').slice(0, 6000),
        solution,
        checksKeywords,
        mcq,
        tf,
      };
    })
    .filter(Boolean);
}

export async function saveCustomLanguage(rawPayload, currentUser = null) {
  const cleanId = String(rawPayload?.id || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  if (!cleanId || !/^[a-zA-Z0-9_-]+$/.test(cleanId)) {
    throw new Error('INVALID_LANG_ID');
  }

  const label = String(rawPayload?.label || '').trim().slice(0, 80);
  if (!label) throw new Error('LANG_LABEL_REQUIRED');

  const ext = String(rawPayload?.ext || cleanId)
    .trim()
    .toLowerCase()
    .replace(/^\.+/, '')
    .replace(/[^a-z0-9._-]+/g, '')
    .slice(0, 16);
  if (!ext) throw new Error('LANG_EXT_REQUIRED');

  const validCats = new Set(['web', 'systems', 'scripting', 'data', 'ai', 'cloud', 'mobile', 'web3']);
  const category = validCats.has(rawPayload?.category) ? rawPayload.category : 'scripting';
  const runMode = ['none', 'js', 'python', 'web'].includes(rawPayload?.runMode) ? rawPayload.runMode : 'none';
  const badge = String(rawPayload?.badge || ext.slice(0, 3) || cleanId.slice(0, 3))
    .trim()
    .toUpperCase()
    .slice(0, 6) || 'LNG';
  const badgeColor = /^#[0-9a-fA-F]{3,8}$/.test(String(rawPayload?.badgeColor || '').trim())
    ? String(rawPayload.badgeColor).trim()
    : '#0ea5e9';
  const syntaxFamily = String(rawPayload?.syntaxFamily || 'js').trim().slice(0, 32) || 'js';

  const sanitizedDict = rawPayload?.hasDictionary ? sanitizeCustomDictionary(rawPayload.dictionary) : null;
  const sanitizedLevels = rawPayload?.hasLevels ? sanitizeCustomLevels(rawPayload.levels) : [];

  const creatorId = String(
    rawPayload?.creatorId || currentUser?.uid || getOrCreateGuestCreatorId()
  ).slice(0, 128);
  const creatorName = String(
    rawPayload?.creatorName || currentUser?.displayName || 'مطور من المجتمع'
  ).trim().slice(0, 100) || 'Community Developer';

  const now = new Date().toISOString();
  const docPayload = {
    id: cleanId,
    label,
    ext,
    category,
    badge,
    badgeColor,
    syntaxFamily,
    runMode,
    starter: String(rawPayload?.starter || '').slice(0, 15000),
    descriptionAr: String(rawPayload?.descriptionAr || '').trim().slice(0, 1000),
    descriptionEn: String(rawPayload?.descriptionEn || '').trim().slice(0, 1000),
    hasDictionary: Boolean(sanitizedDict),
    dictionary: sanitizedDict,
    hasLevels: sanitizedLevels.length > 0,
    levels: sanitizedLevels,
    creatorId,
    creatorName,
    createdAt: rawPayload?.createdAt || now,
    updatedAt: now,
  };

  // Update local cache immediately so the user sees their language right away
  const baseCached = loadCachedCustomLanguages().filter((item) => item?.id !== cleanId);
  saveCachedCustomLanguages([{ ...docPayload, _syncedToCloud: false }, ...baseCached]);

  try {
    await setDoc(doc(db, 'custom_languages', cleanId), docPayload);
    const updatedCached = loadCachedCustomLanguages().filter((item) => item?.id !== cleanId);
    saveCachedCustomLanguages([{ ...docPayload, _syncedToCloud: true }, ...updatedCached]);
    return { ...docPayload, _syncedToCloud: true };
  } catch (err) {
    console.warn('Firestore saveCustomLanguage warning (kept in local cache):', err?.message || err);
    return { ...docPayload, _syncedToCloud: false };
  }
}

export async function deleteCustomLanguage(langId) {
  const cleanId = String(langId || '').trim();
  if (!cleanId) return;
  const cached = loadCachedCustomLanguages().filter((item) => item?.id !== cleanId);
  saveCachedCustomLanguages(cached);
  try {
    await deleteDoc(doc(db, 'custom_languages', cleanId));
  } catch (err) {
    console.warn('Firestore deleteCustomLanguage warning (removed from local cache):', err?.message || err);
  }
}

export function subscribeCustomLanguages(callback) {
  const cached = loadCachedCustomLanguages();
  if (cached.length) {
    callback(cached);
  }
  return onSnapshot(
    collection(db, 'custom_languages'),
    (snap) => {
      const cloudList = snap.docs
        .map((d) => ({ ...d.data(), _syncedToCloud: true }))
        .filter((item) => item && item.id && item.label);
      const localPending = loadCachedCustomLanguages().filter(
        (item) => item?.id && item._syncedToCloud === false
      );
      const mergedMap = new Map();
      for (const item of localPending) {
        mergedMap.set(item.id, item);
      }
      for (const item of cloudList) {
        mergedMap.set(item.id, item);
      }
      const list = Array.from(mergedMap.values()).sort((a, b) =>
        String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''))
      );
      saveCachedCustomLanguages(list);
      callback(list);
    },
    (err) => {
      console.warn('Custom languages listener warning:', err?.message);
    }
  );
}



