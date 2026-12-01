// Pure helpers for Vercel project validation, payload preparation, and API error formatting

const VERCEL_PROJECT_NAME_RE = /^[a-z0-9](?:[a-z0-9._-]{0,98}[a-z0-9])?$/;
const VERCEL_ID_RE = /^[a-zA-Z0-9_-]{3,128}$/;
const IGNORED_PATH_SEGMENTS = new Set(['.git', 'node_modules', '.next', '.vercel', '__MACOSX', '.vscode']);
const IGNORED_FILENAMES = new Set(['.ds_store', 'thumbs.db', 'desktop.ini']);

export const MAX_VERCEL_DEPLOY_FILES = 600;
export const MAX_VERCEL_TOTAL_BYTES = 24 * 1024 * 1024; // 24 MB inline deploy cap

export function normalizeVercelProjectName(raw = '') {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-{3,}/g, '--')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 100)
    .replace(/[._-]+$/g, '');
  return cleaned;
}

export function validateVercelProjectName(name) {
  if (typeof name !== 'string') return null;
  const clean = name.trim().toLowerCase();
  if (!clean || clean.includes('---') || clean.includes('..')) return null;
  return VERCEL_PROJECT_NAME_RE.test(clean) ? clean : null;
}

export function suggestVercelProjectName(projectName = '') {
  const normalized = normalizeVercelProjectName(projectName);
  if (normalized && validateVercelProjectName(normalized)) {
    return normalized;
  }
  return 'codelab-project';
}

export function validateVercelId(id) {
  if (typeof id !== 'string') return null;
  const clean = id.trim();
  if (!clean) return null;
  return VERCEL_ID_RE.test(clean) ? clean : null;
}

export function validateVercelFilePath(rawPath) {
  if (typeof rawPath !== 'string') return null;
  const clean = rawPath.replace(/\\/g, '/').replace(/^\/+/, '').trim();
  if (!clean || clean.includes('\0') || clean.includes('..') || clean.endsWith('/')) return null;
  const parts = clean.split('/');
  if (parts.some((seg) => !seg || seg === '.' || seg === '..' || IGNORED_PATH_SEGMENTS.has(seg))) {
    return null;
  }
  const base = parts[parts.length - 1].toLowerCase();
  if (IGNORED_FILENAMES.has(base) || base.startsWith('._')) {
    return null;
  }
  return clean;
}

export function sanitizeHttpsUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const candidate = trimmed.startsWith('https://')
    ? trimmed
    : trimmed.startsWith('http://')
      ? `https://${trimmed.slice(7)}`
      : !trimmed.includes('://') && /^[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i.test(trimmed)
        ? `https://${trimmed}`
        : '';
  if (!candidate) return '';
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function detectVercelFramework(files = {}) {
  if (!files || typeof files !== 'object') return null;
  const pkgRaw = typeof files['package.json'] === 'string' ? files['package.json'] : '';
  if (pkgRaw) {
    try {
      const pkg = JSON.parse(pkgRaw);
      const deps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
      if (deps.next) return 'nextjs';
      if (deps.vite) return 'vite';
      if (deps.astro) return 'astro';
      if (deps['react-scripts']) return 'create-react-app';
      if (deps.nuxt) return 'nuxtjs';
      if (deps['@sveltejs/kit']) return 'sveltekit';
    } catch {}
  }
  return null;
}

export function workspaceNeedsStaticEntry(files = {}) {
  if (!files || typeof files !== 'object') return false;
  const keys = Object.keys(files);
  if (keys.length === 0) return false;
  const hasHtml = keys.some((k) => /^index\.html?$/i.test(k.replace(/^\/+/, '')));
  const hasPkg = keys.some((k) => k.replace(/^\/+/, '').toLowerCase() === 'package.json');
  return !hasHtml && !hasPkg;
}

export function buildVercelProjectSettings(files = {}, explicitFramework = null) {
  if (explicitFramework && /^[a-z0-9-]{2,40}$/.test(explicitFramework)) {
    return { framework: explicitFramework };
  }
  const detected = detectVercelFramework(files);
  if (detected) {
    return { framework: detected };
  }
  const hasPkg = Object.keys(files || {}).some(
    (k) => k.replace(/^\/+/, '').toLowerCase() === 'package.json'
  );
  if (!hasPkg) {
    // Zero-build static site: skip Vercel build/install container overhead
    return {
      framework: null,
      buildCommand: null,
      installCommand: null,
      outputDirectory: '.',
    };
  }
  return null;
}

function extractMediaBase64Safe(entry) {
  if (!entry || typeof entry !== 'object' || !entry.__media || typeof entry.dataUrl !== 'string') {
    return null;
  }
  const comma = entry.dataUrl.indexOf(',');
  if (comma === -1) return null;
  const meta = entry.dataUrl.slice(0, comma);
  const body = entry.dataUrl.slice(comma + 1);
  if (/;base64/i.test(meta)) return body.replace(/\s+/g, '');
  if (typeof Buffer !== 'undefined') {
    try {
      return Buffer.from(decodeURIComponent(body), 'utf8').toString('base64');
    } catch {
      return Buffer.from(body, 'utf8').toString('base64');
    }
  }
  return null;
}

export function prepareVercelFilesPayload(files = {}, options = {}) {
  const { staticIndexHtml = '' } = options || {};
  const prepared = [];
  const seen = new Set();
  let totalBytes = 0;

  if (files && typeof files === 'object') {
    for (const [rawPath, entry] of Object.entries(files)) {
      if (prepared.length >= MAX_VERCEL_DEPLOY_FILES) break;
      const cleanPath = validateVercelFilePath(rawPath);
      if (!cleanPath || seen.has(cleanPath)) continue;

      if (typeof entry === 'string') {
        totalBytes += entry.length;
        if (totalBytes > MAX_VERCEL_TOTAL_BYTES) {
          return { error: 'PAYLOAD_TOO_LARGE', files: [] };
        }
        seen.add(cleanPath);
        prepared.push({
          file: cleanPath,
          data: entry,
          encoding: 'utf-8',
        });
      } else {
        const b64 = extractMediaBase64Safe(entry);
        if (b64 !== null) {
          totalBytes += Math.floor((b64.length * 3) / 4);
          if (totalBytes > MAX_VERCEL_TOTAL_BYTES) {
            return { error: 'PAYLOAD_TOO_LARGE', files: [] };
          }
          seen.add(cleanPath);
          prepared.push({
            file: cleanPath,
            data: b64,
            encoding: 'base64',
          });
        }
      }
    }
  }

  if (
    typeof staticIndexHtml === 'string' &&
    staticIndexHtml.trim() &&
    !seen.has('index.html') &&
    !seen.has('index.htm') &&
    prepared.length < MAX_VERCEL_DEPLOY_FILES
  ) {
    totalBytes += staticIndexHtml.length;
    if (totalBytes > MAX_VERCEL_TOTAL_BYTES) {
      return { error: 'PAYLOAD_TOO_LARGE', files: [] };
    }
    prepared.push({
      file: 'index.html',
      data: staticIndexHtml,
      encoding: 'utf-8',
    });
  }

  return { error: null, files: prepared, totalBytes };
}

export function formatVercelApiError({ status = 400, data = {}, locale = 'ar' } = {}) {
  const isEn = locale === 'en';
  const rawMessage = String(data?.error?.message || data?.message || '').trim();
  const code = String(data?.error?.code || '').trim().toLowerCase();
  const lower = `${code} ${rawMessage}`.toLowerCase();

  if (status === 401 || lower.includes('not_authorized') || lower.includes('invalid_token') || lower.includes('forbidden')) {
    if (status === 401 || lower.includes('invalid_token') || lower.includes('not authorized')) {
      return isEn
        ? 'Vercel session expired or token is invalid. Please reconnect your Vercel token.'
        : 'انتهت جلسة Vercel أو رمز الوصول غير صالح. يرجى إعادة ربط حسابك في Vercel.';
    }
    return isEn
      ? 'Your Vercel token does not have permission for this project or team.'
      : 'رمز Vercel الحالي لا يملك صلاحية الوصول لهذا المشروع أو الفريق.';
  }

  if (status === 409 || lower.includes('already exists') || lower.includes('conflict')) {
    return isEn
      ? 'A Vercel project with this name already exists. Link the existing project or choose another name.'
      : 'يوجد مشروع بهذا الاسم بالفعل على Vercel. اربط المشروع القائم أو اختر اسماً آخر.';
  }

  if (status === 404) {
    return isEn
      ? 'Project or deployment was not found on Vercel.'
      : 'المشروع أو عملية النشر غير موجودة على Vercel.';
  }

  if (status === 429 || lower.includes('rate_limit')) {
    return isEn
      ? 'Vercel API rate limit reached. Please wait a moment and try again.'
      : 'تم بلوغ حد الطلبات المؤقت لـ Vercel. انتظر لحظة ثم أعد المحاولة.';
  }

  if (rawMessage) {
    return rawMessage;
  }

  return isEn ? 'An error occurred while communicating with Vercel.' : 'حدث خطأ أثناء الاتصال مع Vercel.';
}
