// IndexedDB workspace persistence + pure-JS offline ZIP project exporter & importer

import JSZip from 'jszip';

const DB_NAME = 'codelab_ide_db';
const DB_VERSION = 2;
const STORE_NAME = 'workspace';
const DICT_STORE_NAME = 'dictionary_progress';
const PROJECTS_STORE_NAME = 'saved_projects';
const FILES_KEY = 'files_v2';
const PROJECT_NAME_KEY = 'codelab_project_name_v1';
const GITHUB_LINK_KEY = 'codelab_github_link_v1';
const VERCEL_LINK_KEY = 'codelab_vercel_link_v1';
const DICT_BACKUP_LS_KEY = 'codelab_dict_progress_v1';
const SAVED_PROJECTS_LS_KEY = 'codelab_saved_projects_v1';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains(DICT_STORE_NAME)) {
        db.createObjectStore(DICT_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(PROJECTS_STORE_NAME)) {
        db.createObjectStore(PROJECTS_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadWorkspaceFiles() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(FILES_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveWorkspaceFiles(files) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(files, FILES_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

function readDictBackupLS() {
  try {
    const raw = localStorage.getItem(DICT_BACKUP_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeDictBackupLS(snapshot) {
  try {
    localStorage.setItem(DICT_BACKUP_LS_KEY, JSON.stringify(snapshot));
  } catch {}
}

export async function loadDictionaryProgress() {
  const empty = { meta: { xp: 0, lastLangId: 'html', lastLevelByLang: {}, updatedAt: 0 }, byLang: {} };
  try {
    const db = await openDB();
    const res = await new Promise((resolve) => {
      const tx = db.transaction(DICT_STORE_NAME, 'readonly');
      const store = tx.objectStore(DICT_STORE_NAME);
      const keysReq = store.getAllKeys();
      const valsReq = store.getAll();
      tx.oncomplete = () => {
        const keys = keysReq.result || [];
        const vals = valsReq.result || [];
        const out = { meta: { ...empty.meta }, byLang: {} };
        for (let i = 0; i < keys.length; i++) {
          const k = String(keys[i]);
          if (k === 'meta' && vals[i] && typeof vals[i] === 'object') {
            out.meta = { ...empty.meta, ...vals[i] };
          } else if (k.startsWith('lang:') && vals[i] && typeof vals[i] === 'object') {
            out.byLang[k.slice(5)] = vals[i];
          }
        }
        resolve(out);
      };
      tx.onerror = () => resolve(null);
    });
    if (res && (Object.keys(res.byLang).length > 0 || res.meta.xp > 0)) {
      return res;
    }
  } catch {}
  const lsFallback = readDictBackupLS();
  return lsFallback || empty;
}

export async function saveLanguageProgress(langId, langRecord, metaPatch = null) {
  if (!langId) return;
  const existingLS = readDictBackupLS() || {
    meta: { xp: 0, lastLangId: langId, lastLevelByLang: {}, updatedAt: 0 },
    byLang: {},
  };
  const nextLangRecord = {
    completedLevels: Array.isArray(langRecord?.completedLevels) ? langRecord.completedLevels : [],
    quickPassedLevels: Array.isArray(langRecord?.quickPassedLevels) ? langRecord.quickPassedLevels : [],
    explanationViewedLevels: Array.isArray(langRecord?.explanationViewedLevels) ? langRecord.explanationViewedLevels : [],
    quickTestFailedLevels: Array.isArray(langRecord?.quickTestFailedLevels) ? langRecord.quickTestFailedLevels : [],
    drafts: langRecord?.drafts && typeof langRecord.drafts === 'object' ? langRecord.drafts : {},
    scores: langRecord?.scores && typeof langRecord.scores === 'object' ? langRecord.scores : {},
    exerciseStates:
      langRecord?.exerciseStates && typeof langRecord.exerciseStates === 'object'
        ? langRecord.exerciseStates
        : {},
    capstoneSubmissions:
      langRecord?.capstoneSubmissions && typeof langRecord.capstoneSubmissions === 'object'
        ? langRecord.capstoneSubmissions
        : {},
    updatedAt: Date.now(),
  };
  const nextMeta = {
    ...(existingLS.meta || {}),
    ...(metaPatch || {}),
    lastLangId: langId,
    lastLevelByLang: {
      ...(existingLS.meta?.lastLevelByLang || {}),
      ...(metaPatch?.lastLevelByLang || {}),
    },
    updatedAt: Date.now(),
  };
  existingLS.byLang[langId] = nextLangRecord;
  existingLS.meta = nextMeta;
  writeDictBackupLS(existingLS);

  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DICT_STORE_NAME, 'readwrite');
      const store = tx.objectStore(DICT_STORE_NAME);
      store.put(nextLangRecord, `lang:${langId}`);
      store.put(nextMeta, 'meta');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

export async function resetLanguageProgress(langId) {
  if (!langId) return;
  const existingLS = readDictBackupLS();
  if (existingLS?.byLang?.[langId]) {
    delete existingLS.byLang[langId];
    writeDictBackupLS(existingLS);
  }
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DICT_STORE_NAME, 'readwrite');
      tx.objectStore(DICT_STORE_NAME).delete(`lang:${langId}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

function readSavedProjectsLS() {
  try {
    const raw = localStorage.getItem(SAVED_PROJECTS_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedProjectsLS(list) {
  try {
    localStorage.setItem(SAVED_PROJECTS_LS_KEY, JSON.stringify(list));
  } catch {}
}

export async function listSavedProjects() {
  try {
    const db = await openDB();
    const list = await new Promise((resolve) => {
      const tx = db.transaction(PROJECTS_STORE_NAME, 'readonly');
      const req = tx.objectStore(PROJECTS_STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve(null);
    });
    if (list && list.length > 0) {
      return list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    }
  } catch {}
  return readSavedProjectsLS().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function saveLocalProject({ id, name, description = '', entryFile, files }) {
  const safeFiles = {};
  for (const [k, v] of Object.entries(files || {})) {
    safeFiles[k] = typeof v === 'string' ? v : v && typeof v === 'object' ? { ...v } : '';
  }
  const fileKeys = Object.keys(safeFiles);
  const now = Date.now();
  const projectId = id || `proj_${now}_${Math.random().toString(36).slice(2, 7)}`;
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

  const record = {
    id: projectId,
    name: String(name || 'my-codelab-project').trim() || 'my-codelab-project',
    description: String(description || '').trim(),
    entryFile: entryFile && safeFiles[entryFile] !== undefined ? entryFile : fileKeys[0] || 'index.html',
    files: safeFiles,
    fileCount: fileKeys.length,
    extensions: exts,
    createdAt: now,
    updatedAt: now,
    isUserProject: true,
  };

  try {
    const db = await openDB();
    const existing = await new Promise((resolve) => {
      const tx = db.transaction(PROJECTS_STORE_NAME, 'readonly');
      const req = tx.objectStore(PROJECTS_STORE_NAME).get(projectId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (existing?.createdAt) {
      record.createdAt = existing.createdAt;
    }
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE_NAME, 'readwrite');
      tx.objectStore(PROJECTS_STORE_NAME).put(record, undefined);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}

  const currentLS = readSavedProjectsLS().filter((p) => p.id !== projectId);
  writeSavedProjectsLS([record, ...currentLS]);
  return record;
}

export async function deleteLocalProject(id) {
  if (!id) return;
  const currentLS = readSavedProjectsLS().filter((p) => p.id !== id);
  writeSavedProjectsLS(currentLS);
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE_NAME, 'readwrite');
      tx.objectStore(PROJECTS_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

export function loadProjectName() {
  try {
    return localStorage.getItem(PROJECT_NAME_KEY) || 'my-codelab-project';
  } catch {
    return 'my-codelab-project';
  }
}

export function saveProjectName(name) {
  try {
    localStorage.setItem(PROJECT_NAME_KEY, name);
  } catch {}
}

export function loadGitHubLink() {
  try {
    const raw = localStorage.getItem(GITHUB_LINK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.owner || !parsed.name) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveGitHubLink(link) {
  try {
    if (!link) {
      localStorage.removeItem(GITHUB_LINK_KEY);
      return;
    }
    localStorage.setItem(GITHUB_LINK_KEY, JSON.stringify(link));
  } catch {}
}

export function clearGitHubLink() {
  try {
    localStorage.removeItem(GITHUB_LINK_KEY);
  } catch {}
}

export function loadVercelLink() {
  try {
    const raw = localStorage.getItem(VERCEL_LINK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.projectName) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveVercelLink(link) {
  try {
    if (!link) {
      localStorage.removeItem(VERCEL_LINK_KEY);
      return;
    }
    localStorage.setItem(VERCEL_LINK_KEY, JSON.stringify(link));
  } catch {}
}

export function clearVercelLink() {
  try {
    localStorage.removeItem(VERCEL_LINK_KEY);
  } catch {}
}

export function isMediaEntry(entry) {
  return Boolean(entry && typeof entry === 'object' && entry.__media === true);
}

export function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeProjectName(raw = '') {
  const clean = String(raw || '')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-');
  return clean || 'my-codelab-project';
}

// CRC-32 lookup table for standard ZIP archives
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function dataUrlToUint8Array(dataUrl) {
  try {
    const comma = dataUrl.indexOf(',');
    if (comma === -1) return new Uint8Array(0);
    const meta = dataUrl.slice(0, comma);
    const body = dataUrl.slice(comma + 1);
    if (/;base64/i.test(meta)) {
      const bin = atob(body);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return arr;
    }
    return new TextEncoder().encode(decodeURIComponent(body));
  } catch {
    return new Uint8Array(0);
  }
}

// Build a real uncompressed ZIP Blob with UTF-8 filenames (works 100% offline)
export function buildProjectZip(projectName, files) {
  const folder = sanitizeProjectName(projectName);
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;

  for (const [path, entry] of Object.entries(files || {})) {
    const cleanPath = path.replace(/^\/+/, '');
    if (!cleanPath) continue;
    const fullNameBytes = enc.encode(`${folder}/${cleanPath}`);
    const dataBytes = isMediaEntry(entry)
      ? dataUrlToUint8Array(entry.dataUrl || '')
      : enc.encode(typeof entry === 'string' ? entry : '');
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local file header (30 bytes + filename)
    const lfh = new Uint8Array(30 + fullNameBytes.length);
    const lv = new DataView(lfh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // compression: 0 = store
    lv.setUint16(10, 0, true); // mod time
    lv.setUint16(12, 0x5421, true); // mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, fullNameBytes.length, true);
    lv.setUint16(28, 0, true);
    lfh.set(fullNameBytes, 30);

    parts.push(lfh, dataBytes);

    // Central directory header (46 bytes + filename)
    const cdh = new Uint8Array(46 + fullNameBytes.length);
    const cv = new DataView(cdh.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, fullNameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cdh.set(fullNameBytes, 46);

    central.push(cdh);
    offset += lfh.length + dataBytes.length;
  }

  let cdSize = 0;
  for (const c of central) {
    parts.push(c);
    cdSize += c.length;
  }

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, central.length, true);
  ev.setUint16(10, central.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);
  parts.push(eocd);

  return new Blob(parts, { type: 'application/zip' });
}

const ZIP_MEDIA_RE = /\.(png|jpe?g|gif|webp|bmp|ico|avif|mp4|webm|mov|m4v|ogv|mp3|wav|ogg|m4a|aac|flac)$/i;

function inferMediaMime(ext) {
  if (['mp4', 'webm', 'mov', 'm4v', 'ogv'].includes(ext)) {
    return `video/${ext === 'mov' ? 'quicktime' : ext === 'm4v' ? 'mp4' : ext === 'ogv' ? 'ogg' : ext}`;
  }
  if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'].includes(ext)) {
    return `audio/${ext === 'mp3' ? 'mpeg' : ext === 'm4a' ? 'mp4' : ext}`;
  }
  if (ext === 'jpg') return 'image/jpeg';
  if (ext === 'ico') return 'image/x-icon';
  return `image/${ext}`;
}

export async function extractZipArchive(file) {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);
  const zipBaseName = String(file.name || 'imported-project').replace(/\.zip$/i, '');

  const rawEntries = [];
  for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
    if (zipEntry.dir) continue;
    const normalized = relativePath
      .replace(/\\/g, '/')
      .replace(/^\.\//, '')
      .replace(/^\/+/, '');
    if (!normalized || normalized.includes('..')) continue;
    const segments = normalized.split('/');
    if (
      segments[0] === '__MACOSX' ||
      segments[0] === '.git' ||
      segments.some((seg) => seg === '.DS_Store' || seg.startsWith('._'))
    ) {
      continue;
    }
    rawEntries.push({ path: normalized, zipEntry });
  }

  if (rawEntries.length === 0) {
    return { files: {}, projectName: zipBaseName, count: 0 };
  }

  // Unwrap single common wrapper folder (e.g. CodeLab exports or GitHub repo-main.zip)
  let stripPrefix = '';
  const allHaveFolder = rawEntries.every((e) => e.path.includes('/'));
  if (allHaveFolder) {
    const firstDir = rawEntries[0].path.split('/')[0];
    const sameRoot = rawEntries.every((e) => e.path.startsWith(`${firstDir}/`));
    if (sameRoot) {
      const hasRootProjectMarker = rawEntries.some((e) =>
        new RegExp(`^${firstDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/(index\\.html?|package\\.json|README\\.md)$`, 'i').test(e.path)
      );
      if (
        firstDir.toLowerCase() === zipBaseName.toLowerCase() ||
        /-(main|master)$/i.test(firstDir) ||
        hasRootProjectMarker
      ) {
        stripPrefix = `${firstDir}/`;
      }
    }
  }

  const loaded = {};
  const zipBatchSize = 32;
  for (let i = 0; i < rawEntries.length; i += zipBatchSize) {
    const batch = rawEntries.slice(i, i + zipBatchSize);
    const results = await Promise.all(
      batch.map(async ({ path, zipEntry }) => {
        const cleanPath = stripPrefix ? path.slice(stripPrefix.length) : path;
        if (!cleanPath) return null;
        try {
          if (ZIP_MEDIA_RE.test(cleanPath)) {
            const base64 = await zipEntry.async('base64');
            const ext = cleanPath.split('.').pop()?.toLowerCase() || 'png';
            const mime = inferMediaMime(ext);
            return [
              cleanPath,
              {
                __media: true,
                mime,
                size: zipEntry._data?.uncompressedSize || Math.floor((base64.length * 3) / 4),
                name: cleanPath.split('/').pop(),
                dataUrl: `data:${mime};base64,${base64}`,
              },
            ];
          }
          const text = await zipEntry.async('text');
          return [cleanPath, text];
        } catch {
          return null;
        }
      })
    );
    for (const pair of results) {
      if (pair) loaded[pair[0]] = pair[1];
    }
  }

  return {
    files: loaded,
    projectName: stripPrefix ? stripPrefix.slice(0, -1) : zipBaseName,
    count: Object.keys(loaded).length,
  };
}

const FOLDER_IGNORE_SEGMENTS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '__MACOSX',
  '__pycache__',
  '.venv',
  'venv',
  '.DS_Store',
  'Thumbs.db',
]);

const MAX_IMPORT_FILE_BYTES = 50 * 1024 * 1024; // 50MB browser memory safety limit per single binary file

function shouldSkipImportPath(rawPath = '') {
  const normalized = String(rawPath || '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');
  if (!normalized || normalized.includes('..')) return true;
  const segments = normalized.split('/').filter(Boolean);
  if (segments.length === 0) return true;
  return segments.some((seg) => FOLDER_IGNORE_SEGMENTS.has(seg) || seg.startsWith('._'));
}

export function readBrowserFileEntry(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    if (file.size > MAX_IMPORT_FILE_BYTES) {
      return resolve(null);
    }
    const mime = file.type || '';
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const isBinaryMedia =
      (mime.startsWith('image/') && !mime.includes('svg')) ||
      mime.startsWith('video/') ||
      mime.startsWith('audio/') ||
      ZIP_MEDIA_RE.test(file.name);

    if (isBinaryMedia) {
      const reader = new FileReader();
      reader.onload = () => {
        const inferredMime = mime || inferMediaMime(ext);
        resolve({
          __media: true,
          mime: inferredMime,
          size: file.size,
          name: file.name,
          dataUrl: String(reader.result),
        });
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    } else {
      file
        .text()
        .then((text) => {
          // Skip non-media binary files containing null bytes
          if (text.includes('\0')) {
            resolve(null);
            return;
          }
          resolve(text);
        })
        .catch(reject);
    }
  });
}

function unwrapRootDirectory(entries) {
  if (!entries.length) return { stripPrefix: '', rootFolderName: null };
  const allNested = entries.every((e) => e.path.includes('/'));
  if (!allNested) return { stripPrefix: '', rootFolderName: null };
  const firstDir = entries[0].path.split('/')[0];
  if (!firstDir) return { stripPrefix: '', rootFolderName: null };
  const sameRoot = entries.every((e) => e.path.startsWith(`${firstDir}/`));
  if (!sameRoot) return { stripPrefix: '', rootFolderName: null };
  return { stripPrefix: `${firstDir}/`, rootFolderName: firstDir };
}

export async function importFolderFileList(fileList) {
  const list = Array.from(fileList || []);
  const rawEntries = [];

  for (const file of list) {
    const rel = (file.webkitRelativePath || file.name || '')
      .replace(/\\/g, '/')
      .replace(/^\.\//, '')
      .replace(/^\/+/, '');
    if (shouldSkipImportPath(rel)) continue;
    rawEntries.push({ path: rel, file });
  }

  if (rawEntries.length === 0) {
    return { files: {}, projectName: null, count: 0 };
  }

  const { stripPrefix, rootFolderName } = unwrapRootDirectory(rawEntries);
  const loaded = {};

  const batchSize = 32;
  for (let i = 0; i < rawEntries.length; i += batchSize) {
    const batch = rawEntries.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async ({ path, file }) => {
        const cleanPath = stripPrefix ? path.slice(stripPrefix.length) : path;
        if (!cleanPath || shouldSkipImportPath(cleanPath)) return null;
        try {
          const content = await readBrowserFileEntry(file);
          if (content === null || content === undefined) return null;
          return [cleanPath, content];
        } catch {
          return null;
        }
      })
    );
    for (const pair of results) {
      if (pair) loaded[pair[0]] = pair[1];
    }
  }

  return {
    files: loaded,
    projectName: rootFolderName,
    count: Object.keys(loaded).length,
  };
}

function readAllDirectoryEntries(dirReader) {
  return new Promise((resolve, reject) => {
    const all = [];
    const readNext = () => {
      dirReader.readEntries(
        (batch) => {
          if (!batch.length) {
            resolve(all);
          } else {
            all.push(...batch);
            readNext();
          }
        },
        (err) => reject(err)
      );
    };
    readNext();
  });
}

async function collectDroppedEntryFiles(entry, parentPath = '', out = []) {
  if (!entry) return;
  const relPath = parentPath ? `${parentPath}/${entry.name}` : entry.name;
  if (shouldSkipImportPath(relPath)) return;

  if (entry.isFile) {
    await new Promise((resolve) => {
      entry.file(
        (file) => {
          out.push({ path: relPath, file });
          resolve();
        },
        () => resolve()
      );
    });
    return;
  }

  if (entry.isDirectory) {
    const reader = entry.createReader();
    const children = await readAllDirectoryEntries(reader);
    for (const child of children) {
      await collectDroppedEntryFiles(child, relPath, out);
    }
  }
}

export async function readDroppedDataTransfer(dataTransfer) {
  const items = Array.from(dataTransfer?.items || []);
  const entries = items
    .map((item) => (typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null))
    .filter(Boolean);

  if (entries.length > 0 && entries.some((e) => e.isDirectory)) {
    const collected = [];
    for (const entry of entries) {
      await collectDroppedEntryFiles(entry, '', collected);
    }
    const { stripPrefix, rootFolderName } = unwrapRootDirectory(collected);
    const loaded = {};
    const batchSize = 32;
    for (let i = 0; i < collected.length; i += batchSize) {
      const batch = collected.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map(async ({ path, file }) => {
          const cleanPath = stripPrefix ? path.slice(stripPrefix.length) : path;
          if (!cleanPath || shouldSkipImportPath(cleanPath)) return null;
          try {
            const content = await readBrowserFileEntry(file);
            if (content === null && content === undefined) return null;
            return content !== null && content !== undefined ? [cleanPath, content] : null;
          } catch {
            return null;
          }
        })
      );
      for (const pair of results) {
        if (pair) loaded[pair[0]] = pair[1];
      }
    }
    return {
      isFolderDrop: true,
      files: loaded,
      projectName: rootFolderName,
      rawFiles: [],
    };
  }

  return {
    isFolderDrop: false,
    files: null,
    projectName: null,
    rawFiles: Array.from(dataTransfer?.files || []),
  };
}


