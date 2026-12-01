import { NextResponse } from 'next/server';
import dns from 'node:dns/promises';
import net from 'node:net';
import {
  buildDomainHtmlFilename,
  extractLinkedAssetsFromHtml,
  extractPageTitle,
  isPrivateOrReservedIp,
  validatePublicHttpUrl,
} from '../../lib/sourceExtractor';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_ASSET_BYTES = 450 * 1024; // 450 KB
const MAX_REDIRECTS = 5;

async function assertPublicDns(urlObj) {
  const host = urlObj.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('Private or reserved IP addresses are not permitted');
    }
    return;
  }

  let records;
  try {
    records = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error(`Could not resolve hostname: ${host}`);
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`No DNS records found for: ${host}`);
  }

  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Resolved IP address belongs to a restricted private network');
    }
  }
}

async function readTextWithLimit(response, maxBytes) {
  if (!response.body) {
    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > maxBytes) {
      return { text: text.slice(0, maxBytes), truncated: true };
    }
    return { text, truncated: false };
  }

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  let truncated = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    if (total + value.byteLength > maxBytes) {
      const remaining = maxBytes - total;
      if (remaining > 0) {
        chunks.push(value.slice(0, remaining));
        total += remaining;
      }
      truncated = true;
      await reader.cancel().catch(() => {});
      break;
    }

    chunks.push(value);
    total += value.byteLength;
  }

  const decoder = new TextDecoder('utf-8', { fatal: false });
  let text = '';
  for (const chunk of chunks) {
    text += decoder.decode(chunk, { stream: true });
  }
  text += decoder.decode();

  return { text, truncated, byteLength: total };
}

async function safePublicFetch(initialUrl, { timeoutMs = 10000, maxBytes = MAX_HTML_BYTES } = {}) {
  let currentUrl = initialUrl;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const check = validatePublicHttpUrl(currentUrl);
      if (!check.ok) {
        throw new Error(check.error || 'Invalid URL');
      }
      await assertPublicDns(check.parsed);

      const res = await fetch(check.url, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'CodeLab-SourceViewer/1.0 (+https://codelab.local)',
          Accept: 'text/html,application/xhtml+xml,text/css,application/javascript,text/plain,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        await res.body?.cancel?.().catch(() => {});
        if (!location) {
          throw new Error(`Redirect (${res.status}) missing Location header`);
        }
        if (hop === MAX_REDIRECTS) {
          throw new Error('Too many HTTP redirects');
        }
        currentUrl = new URL(location, check.url).toString();
        continue;
      }

      const contentType = (res.headers.get('content-type') || 'text/plain').split(';')[0].trim().toLowerCase();
      if (
        contentType &&
        !contentType.startsWith('text/') &&
        !contentType.includes('html') &&
        !contentType.includes('javascript') &&
        !contentType.includes('ecmascript') &&
        !contentType.includes('json') &&
        !contentType.includes('xml') &&
        !contentType.includes('svg')
      ) {
        await res.body?.cancel?.().catch(() => {});
        throw new Error(`Unsupported binary content type (${contentType}) for source inspection`);
      }

      const { text, truncated, byteLength } = await readTextWithLimit(res, maxBytes);
      return {
        status: res.status,
        finalUrl: check.url,
        contentType,
        text,
        truncated,
        byteLength: typeof byteLength === 'number' ? byteLength : Buffer.byteLength(text, 'utf8'),
      };
    }

    throw new Error('Too many HTTP redirects');
  } finally {
    clearTimeout(timer);
  }
}

function sanitizePageFilename(finalUrl, index) {
  try {
    const parsed = new URL(finalUrl);
    let pathname = parsed.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
    if (!pathname || pathname === '') {
      return index === 1 ? 'index.html' : `page-${index}.html`;
    }
    if (!/\.[a-zA-Z0-9]+$/i.test(pathname)) {
      pathname = `${pathname}.html`;
    }
    return pathname.replace(/[^a-zA-Z0-9._/-]/g, '_');
  } catch {
    return index === 1 ? 'index.html' : `page-${index}.html`;
  }
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    const rawUrlInput = typeof body?.url === 'string' ? body.url.trim() : '';
    const rawUrlsList = Array.isArray(body?.urls) ? body.urls : null;
    const includeAssets = Boolean(body?.includeAssets);

    // Build raw candidates list from either array or multi-line text input
    let candidates = [];
    if (rawUrlsList && rawUrlsList.length > 0) {
      candidates = rawUrlsList.map((u) => String(u || '').trim()).filter(Boolean);
    } else if (rawUrlInput) {
      // Split by newline or comma if user entered multiple paths/URLs
      candidates = rawUrlInput
        .split(/[\r\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (candidates.length === 0) {
      return NextResponse.json({ ok: false, error: 'Please enter at least one valid website URL or path' }, { status: 400 });
    }

    // If multiple candidates are provided and subsequent ones are relative paths (e.g. /about, /contact),
    // resolve them relative to the first candidate's origin.
    let primaryBaseUrl = '';
    const resolvedUrls = [];
    for (let i = 0; i < candidates.length; i++) {
      const item = candidates[i];
      let target = item;
      if (i > 0 && primaryBaseUrl && !/^https?:\/\//i.test(item) && !item.startsWith('//')) {
        try {
          target = new URL(item, primaryBaseUrl).toString();
        } catch {
          target = item;
        }
      }
      const validated = validatePublicHttpUrl(target);
      if (!validated.ok) {
        return NextResponse.json({ ok: false, error: `Invalid URL at item #${i + 1} (${item}): ${validated.error}` }, { status: 400 });
      }
      if (i === 0) {
        primaryBaseUrl = validated.url;
      }
      resolvedUrls.push(validated.url);
    }

    // Fetch all pages in parallel
    const pageSettled = await Promise.allSettled(
      resolvedUrls.map((u) => safePublicFetch(u, { timeoutMs: 11000, maxBytes: MAX_HTML_BYTES }))
    );

    const pages = [];
    const mergedFiles = {};
    const seenAssetUrls = new Set();
    const allDiscoveredAssets = [];

    for (let i = 0; i < pageSettled.length; i++) {
      const outcome = pageSettled[i];
      const reqUrl = resolvedUrls[i];
      if (outcome.status === 'fulfilled' && outcome.value) {
        const page = outcome.value;
        const title = extractPageTitle(page.text);
        const fileName = sanitizePageFilename(page.finalUrl, i + 1);
        mergedFiles[fileName] = page.text;

        pages.push({
          url: reqUrl,
          finalUrl: page.finalUrl,
          status: page.status,
          contentType: page.contentType,
          title,
          html: page.text,
          workspacePath: fileName,
          truncated: page.truncated,
          byteLength: page.byteLength,
        });

        const assetsForPage = extractLinkedAssetsFromHtml(page.text, page.finalUrl, 500);
        for (const ast of assetsForPage) {
          if (!seenAssetUrls.has(ast.url)) {
            seenAssetUrls.add(ast.url);
            allDiscoveredAssets.push(ast);
          }
        }
      } else {
        pages.push({
          url: reqUrl,
          error: outcome.reason?.message || 'Failed to fetch page',
        });
      }
    }

    let fetchedAssets = [];
    if (includeAssets && allDiscoveredAssets.length > 0) {
      const assetSettled = await Promise.allSettled(
        allDiscoveredAssets.map(async (item) => {
          const assetRes = await safePublicFetch(item.url, {
            timeoutMs: 5500,
            maxBytes: MAX_ASSET_BYTES,
          });
          return {
            workspacePath: item.workspacePath,
            url: assetRes.finalUrl,
            kind: item.kind,
            content: assetRes.text,
            truncated: assetRes.truncated,
            byteLength: assetRes.byteLength,
          };
        })
      );
      fetchedAssets = assetSettled
        .filter((r) => r.status === 'fulfilled' && r.value?.content)
        .map((r) => r.value);

      for (const ast of fetchedAssets) {
        mergedFiles[ast.workspacePath] = ast.content;
      }
    }

    const firstSuccess = pages.find((p) => !p.error) || pages[0] || {};

    return NextResponse.json({
      ok: true,
      url: firstSuccess.url || resolvedUrls[0],
      finalUrl: firstSuccess.finalUrl || resolvedUrls[0],
      status: firstSuccess.status || 200,
      title: firstSuccess.title || '',
      html: firstSuccess.html || '',
      pages,
      assets: fetchedAssets,
      mergedFiles,
      discoveredAssetCount: allDiscoveredAssets.length,
    });
  } catch (err) {
    const isAbort = err?.name === 'AbortError';
    const message = isAbort
      ? 'Request timed out while fetching website source code'
      : err?.message || 'Failed to fetch website source code';
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
