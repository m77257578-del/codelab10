// IndexedDB workspace persistence + pure-JS offline ZIP project exporter & importer

import JSZip from 'jszip';

const DB_NAME = 'codelab_ide_db';
const STORE_NAME = 'workspace';
const FILES_KEY = 'files_v2';
const PROJECT_NAME_KEY = 'codelab_project_name_v1';
const GITHUB_LINK_KEY = 'codelab_github_link_v1';
const VERCEL_LINK_KEY = 'codelab_vercel_link_v1';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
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
  for (const { path, zipEntry } of rawEntries) {
    const cleanPath = stripPrefix ? path.slice(stripPrefix.length) : path;
    if (!cleanPath) continue;

    if (ZIP_MEDIA_RE.test(cleanPath)) {
      const base64 = await zipEntry.async('base64');
      const ext = cleanPath.split('.').pop()?.toLowerCase() || 'png';
      const mime = inferMediaMime(ext);
      loaded[cleanPath] = {
        __media: true,
        mime,
        size: zipEntry._data?.uncompressedSize || Math.floor((base64.length * 3) / 4),
        name: cleanPath.split('/').pop(),
        dataUrl: `data:${mime};base64,${base64}`,
      };
    } else {
      const text = await zipEntry.async('text');
      loaded[cleanPath] = text;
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

const MAX_IMPORT_FILE_BYTES = 25 * 1024 * 1024; // 25MB safety limit per file
const MAX_IMPORT_FILES_COUNT = 2000;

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
    if (rawEntries.length >= MAX_IMPORT_FILES_COUNT) break;
  }

  if (rawEntries.length === 0) {
    return { files: {}, projectName: null, count: 0 };
  }

  const { stripPrefix, rootFolderName } = unwrapRootDirectory(rawEntries);
  const loaded = {};

  const batchSize = 16;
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
  if (!entry || out.length >= MAX_IMPORT_FILES_COUNT) return;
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
      if (out.length >= MAX_IMPORT_FILES_COUNT) break;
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
    for (const { path, file } of collected) {
      const cleanPath = stripPrefix ? path.slice(stripPrefix.length) : path;
      if (!cleanPath || shouldSkipImportPath(cleanPath)) continue;
      try {
        const content = await readBrowserFileEntry(file);
        if (content !== null && content !== undefined) {
          loaded[cleanPath] = content;
        }
      } catch {}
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


