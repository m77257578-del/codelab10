// Server-side endpoint to deploy workspace files rapidly using SHA-1 deduplication & parallel /v2/files uploads

import crypto from 'node:crypto';
import { decryptSession } from '../../../lib/serverCrypto';
import {
  buildVercelProjectSettings,
  formatVercelApiError,
  prepareVercelFilesPayload,
  sanitizeHttpsUrl,
  validateVercelId,
  validateVercelProjectName,
} from '../../../lib/vercelSync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_SHA_CACHE = 5000;
const INLINE_FASTPATH_MAX_BYTES = 140 * 1024;
const INLINE_FASTPATH_MAX_FILES = 18;
const UPLOAD_CONCURRENCY = 8;

function getShaCache() {
  if (!globalThis.__codelabVercelShaCache) {
    globalThis.__codelabVercelShaCache = new Set();
  }
  return globalThis.__codelabVercelShaCache;
}

function rememberSha(sha) {
  const cache = getShaCache();
  if (cache.size >= MAX_SHA_CACHE) {
    const first = cache.values().next().value;
    if (first) cache.delete(first);
  }
  cache.add(sha);
}

function readBearerSession(req) {
  const auth = req.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return decryptSession(token);
}

async function uploadBlobToVercel(blobItem, accessToken, teamId) {
  const params = new URLSearchParams();
  if (teamId) params.set('teamId', teamId);
  const qs = params.toString();

  const res = await fetch(`https://api.vercel.com/v2/files${qs ? `?${qs}` : ''}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(blobItem.size),
      'x-vercel-digest': blobItem.sha,
    },
    body: blobItem.buffer,
  });

  if (!res.ok) {
    const errJson = await res.json().catch(() => ({}));
    const err = new Error(errJson?.error?.message || `File upload failed (${res.status})`);
    err.status = res.status;
    err.data = errJson;
    throw err;
  }

  rememberSha(blobItem.sha);
}

async function uploadMissingBlobsParallel(blobItems, accessToken, teamId) {
  if (!blobItems.length) return;
  // Deduplicate identical file contents within the same workspace deploy
  const uniqueBySha = new Map();
  for (const item of blobItems) {
    if (!uniqueBySha.has(item.sha)) {
      uniqueBySha.set(item.sha, item);
    }
  }
  const queue = Array.from(uniqueBySha.values());
  let cursor = 0;

  const workers = Array.from({ length: Math.min(UPLOAD_CONCURRENCY, queue.length) }, async () => {
    while (cursor < queue.length) {
      const idx = cursor++;
      const item = queue[idx];
      if (!item) break;
      await uploadBlobToVercel(item, accessToken, teamId);
    }
  });

  await Promise.all(workers);
}

export async function POST(req) {
  const startedAt = Date.now();
  try {
    const session = readBearerSession(req);
    if (!session?.accessToken) {
      return Response.json({ error: 'Unauthorized Vercel session' }, { status: 401 });
    }

    let body = null;
    try {
      body = await req.json();
    } catch {
      return Response.json(
        { error: 'بيانات الطلب غير صالحة أو حجم الملفات يتجاوز الحد المسموح.' },
        { status: 400 }
      );
    }

    const locale = body?.locale === 'en' ? 'en' : 'ar';
    const isEn = locale === 'en';

    const projectName = validateVercelProjectName(body?.projectName);
    if (!projectName) {
      return Response.json(
        {
          error: isEn
            ? 'Invalid Vercel project name. Use lowercase letters, numbers, dots, underscores, or hyphens.'
            : 'اسم المشروع في Vercel غير صالح. استخدم حروفاً إنجليزية صغيرة أو أرقاماً أو (-) أو (_).',
        },
        { status: 400 }
      );
    }

    const rawTeamId = body?.teamId ? String(body.teamId) : '';
    const teamId = rawTeamId ? validateVercelId(rawTeamId) : null;
    if (rawTeamId && !teamId) {
      return Response.json(
        { error: isEn ? 'Invalid team ID.' : 'معرّف الفريق غير صالح.' },
        { status: 400 }
      );
    }

    const target = body?.target === 'preview' ? 'preview' : 'production';
    const explicitFramework =
      typeof body?.framework === 'string' && /^[a-z0-9-]{2,40}$/.test(body.framework)
        ? body.framework
        : null;

    const prepared = prepareVercelFilesPayload(body?.files || {}, {
      staticIndexHtml: typeof body?.staticIndexHtml === 'string' ? body.staticIndexHtml : '',
    });

    if (prepared.error === 'PAYLOAD_TOO_LARGE') {
      return Response.json(
        {
          error: isEn
            ? 'Workspace files exceed the maximum size for a single Vercel deployment.'
            : 'حجم الملفات يتجاوز الحد المسموح لعملية النشر الواحدة على Vercel.',
        },
        { status: 413 }
      );
    }

    if (prepared.files.length === 0) {
      return Response.json(
        {
          error: isEn
            ? 'No deployable files found in the workspace.'
            : 'لا توجد ملفات صالحة للنشر في مساحة العمل.',
        },
        { status: 400 }
      );
    }

    const projectSettings = buildVercelProjectSettings(body?.files || {}, explicitFramework);

    // Precompute SHA-1 digests and raw Buffers so unchanged files are reused without re-uploading
    const shaCache = getShaCache();
    const fileEntries = prepared.files.map((item) => {
      const buffer =
        item.encoding === 'base64'
          ? Buffer.from(item.data, 'base64')
          : Buffer.from(item.data, 'utf8');
      const sha = crypto.createHash('sha1').update(buffer).digest('hex');
      return {
        file: item.file,
        data: item.data,
        encoding: item.encoding,
        buffer,
        sha,
        size: buffer.length,
        isCached: shaCache.has(sha),
      };
    });

    const cachedEntries = fileEntries.filter((f) => f.isCached);
    const uncachedEntries = fileEntries.filter((f) => !f.isCached);

    const params = new URLSearchParams({ skipAutoDetectionConfirmation: '1' });
    if (teamId) params.set('teamId', teamId);
    const deployEndpoint = `https://api.vercel.com/v13/deployments?${params.toString()}`;

    let deployRes;
    let data;
    let uploadedCount = fileEntries.length;
    let cachedCount = 0;

    // Fast path 1: small brand-new deploy with no cached blobs -> 1 inline HTTP request
    if (
      cachedEntries.length === 0 &&
      prepared.totalBytes <= INLINE_FASTPATH_MAX_BYTES &&
      fileEntries.length <= INLINE_FASTPATH_MAX_FILES
    ) {
      const inlinePayload = {
        name: projectName,
        target,
        files: fileEntries.map((f) => ({
          file: f.file,
          data: f.data,
          encoding: f.encoding,
        })),
        ...(projectSettings ? { projectSettings } : {}),
      };

      deployRes = await fetch(deployEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(inlinePayload),
      });
      data = await deployRes.json().catch(() => ({}));
      if (deployRes.ok) {
        for (const f of fileEntries) rememberSha(f.sha);
      }
    } else {
      // Fast path 2: upload ONLY uncached binary blobs in parallel via /v2/files, then submit tiny SHA manifest
      if (uncachedEntries.length > 0) {
        await uploadMissingBlobsParallel(uncachedEntries, session.accessToken, teamId);
      }
      uploadedCount = uncachedEntries.length;
      cachedCount = cachedEntries.length;

      const shaManifestPayload = {
        name: projectName,
        target,
        files: fileEntries.map((f) => ({
          file: f.file,
          sha: f.sha,
          size: f.size,
        })),
        ...(projectSettings ? { projectSettings } : {}),
      };

      deployRes = await fetch(deployEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(shaManifestPayload),
      });
      data = await deployRes.json().catch(() => ({}));

      // If Vercel evicted any older cached SHA from its global store, upload missing SHAs and retry once
      if (!deployRes.ok && data?.error?.code === 'missing_files' && Array.isArray(data?.error?.missing)) {
        const missingSet = new Set(data.error.missing);
        const toUpload = fileEntries.filter((f) => missingSet.has(f.sha));
        if (toUpload.length > 0) {
          await uploadMissingBlobsParallel(toUpload, session.accessToken, teamId);
          uploadedCount = uncachedEntries.length + toUpload.length;
          cachedCount = Math.max(0, fileEntries.length - uploadedCount);

          deployRes = await fetch(deployEndpoint, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(shaManifestPayload),
          });
          data = await deployRes.json().catch(() => ({}));
        }
      }
    }

    if (!deployRes.ok) {
      return Response.json(
        { error: formatVercelApiError({ status: deployRes.status, data, locale }) },
        { status: deployRes.status }
      );
    }

    const liveUrl = sanitizeHttpsUrl(
      Array.isArray(data?.alias) && data.alias[0]
        ? data.alias[0]
        : data?.url || ''
    );
    const inspectorUrl = sanitizeHttpsUrl(data?.inspectorUrl || '');

    return Response.json({
      ok: true,
      deploymentId: String(data.id || ''),
      projectId: String(data.projectId || ''),
      projectName: String(data.name || projectName),
      readyState: String(data.readyState || data.status || 'QUEUED'),
      target,
      url: liveUrl,
      inspectorUrl,
      fileCount: fileEntries.length,
      uploadedCount,
      cachedCount,
      durationMs: Date.now() - startedAt,
    });
  } catch (err) {
    return Response.json(
      {
        error: err?.data
          ? formatVercelApiError({ status: err.status || 500, data: err.data, locale: 'ar' })
          : err?.message || 'حدث خطأ أثناء النشر إلى Vercel.',
      },
      { status: err?.status || 500 }
    );
  }
}

export async function GET(req) {
  try {
    const session = readBearerSession(req);
    if (!session?.accessToken) {
      return Response.json({ error: 'Unauthorized Vercel session' }, { status: 401 });
    }

    const url = new URL(req.url);
    const locale = url.searchParams.get('locale') === 'en' ? 'en' : 'ar';
    const deploymentId = validateVercelId(url.searchParams.get('id') || '');
    if (!deploymentId) {
      return Response.json(
        { error: locale === 'en' ? 'Invalid deployment ID.' : 'معرّف عملية النشر غير صالح.' },
        { status: 400 }
      );
    }

    const rawTeamId = url.searchParams.get('teamId') || '';
    const teamId = rawTeamId ? validateVercelId(rawTeamId) : null;
    if (rawTeamId && !teamId) {
      return Response.json(
        { error: locale === 'en' ? 'Invalid team ID.' : 'معرّف الفريق غير صالح.' },
        { status: 400 }
      );
    }

    const params = new URLSearchParams();
    if (teamId) params.set('teamId', teamId);
    const qs = params.toString();

    const res = await fetch(
      `https://api.vercel.com/v13/deployments/${encodeURIComponent(deploymentId)}${qs ? `?${qs}` : ''}`,
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return Response.json(
        { error: formatVercelApiError({ status: res.status, data, locale }) },
        { status: res.status }
      );
    }

    const liveUrl = sanitizeHttpsUrl(
      Array.isArray(data?.alias) && data.alias[0]
        ? data.alias[0]
        : data?.url || ''
    );
    const inspectorUrl = sanitizeHttpsUrl(data?.inspectorUrl || '');

    return Response.json({
      ok: true,
      deploymentId: String(data.id || deploymentId),
      projectId: String(data.projectId || ''),
      projectName: String(data.name || ''),
      readyState: String(data.readyState || data.status || 'QUEUED'),
      url: liveUrl,
      inspectorUrl,
      errorMessage: data?.errorMessage ? String(data.errorMessage) : '',
    });
  } catch (err) {
    return Response.json(
      { error: err?.message || 'Failed to check deployment status' },
      { status: 500 }
    );
  }
}
