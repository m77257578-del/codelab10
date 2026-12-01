// Pure utilities for validating public HTTP(S) URLs, blocking private/reserved IPs,
// and extracting linked CSS/JS resources from fetched HTML documents (TrebEdit-style).

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
  'instance-data',
]);

function ipv4ToInt(ip) {
  const parts = String(ip || '').split('.');
  if (parts.length !== 4) return null;
  const nums = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    nums.push(n);
  }
  return ((nums[0] << 24) >>> 0) | (nums[1] << 16) | (nums[2] << 8) | nums[3];
}

export function detectIpVersion(rawHost = '') {
  const ip = String(rawHost || '').trim().replace(/^\[|\]$/g, '').split('%')[0].toLowerCase();
  if (!ip) return 0;
  if (ipv4ToInt(ip) !== null) return 4;
  if (ip.includes(':') && /^[0-9a-f:.]+$/.test(ip)) return 6;
  return 0;
}

function isBlockedIpv4(ip) {
  const num = ipv4ToInt(ip);
  if (num === null) return true;

  const first = (num >>> 24) & 0xff;
  const second = (num >>> 16) & 0xff;

  if (first === 0) return true; // 0.0.0.0/8 (unspecified)
  if (first === 10) return true; // 10.0.0.0/8 (private)
  if (first === 100 && second >= 64 && second <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (first === 127) return true; // 127.0.0.0/8 (loopback)
  if (first === 169 && second === 254) return true; // 169.254.0.0/16 (link-local & cloud metadata)
  if (first === 172 && second >= 16 && second <= 31) return true; // 172.16.0.0/12 (private)
  if (first === 192 && second === 0 && ((num >>> 8) & 0xff) === 0) return true; // 192.0.0.0/24
  if (first === 192 && second === 0 && ((num >>> 8) & 0xff) === 2) return true; // TEST-NET-1
  if (first === 192 && second === 168) return true; // 192.168.0.0/16 (private)
  if (first === 198 && (second === 18 || second === 19)) return true; // benchmarking
  if (first >= 224) return true; // multicast & reserved (224.0.0.0+)
  return false;
}

export function isPrivateOrReservedIp(rawIp = '') {
  const ip = String(rawIp || '').trim().replace(/^\[|\]$/g, '').split('%')[0].toLowerCase();
  if (!ip) return true;

  const ver = detectIpVersion(ip);
  if (ver === 4) {
    return isBlockedIpv4(ip);
  }
  if (ver === 6) {
    if (ip === '::' || ip === '::1') return true;
    // IPv4-mapped IPv6 (e.g., ::ffff:127.0.0.1 or ::ffff:7f00:1)
    if (ip.startsWith('::ffff:')) {
      const rest = ip.slice('::ffff:'.length);
      if (detectIpVersion(rest) === 4) {
        return isBlockedIpv4(rest);
      }
      const hexParts = rest.split(':');
      if (hexParts.length === 2) {
        const hi = Number.parseInt(hexParts[0], 16);
        const lo = Number.parseInt(hexParts[1], 16);
        if (Number.isFinite(hi) && Number.isFinite(lo)) {
          const v4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
          return isBlockedIpv4(v4);
        }
      }
      return true;
    }
    // Unique local (fc00::/7 -> fc.. or fd..)
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true;
    // Link-local (fe80::/10 -> fe80..febf)
    if (/^fe[89ab][0-9a-f]:/i.test(ip) || /^fe[89ab][0-9a-f]$/i.test(ip)) return true;
    // Multicast (ff00::/8)
    if (ip.startsWith('ff')) return true;
    return false;
  }

  return true;
}

export function validatePublicHttpUrl(rawInput = '') {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed || /[\s<>"'`\0\r\n]/.test(trimmed)) {
    return { ok: false, error: 'Invalid URL format' };
  }
  if (/^(?:javascript|data|vbscript|file|ftp|blob|about):/i.test(trimmed)) {
    return { ok: false, error: 'Only http:// and https:// URLs are supported' };
  }

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.startsWith('//')
      ? `https:${trimmed}`
      : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: 'Malformed URL' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// URLs are supported' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs with embedded credentials are not allowed' };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host) {
    return { ok: false, error: 'Missing hostname' };
  }
  if (
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return { ok: false, error: 'Local or internal hostnames are not permitted' };
  }

  if (detectIpVersion(host) > 0) {
    if (isPrivateOrReservedIp(host)) {
      return { ok: false, error: 'Private or reserved IP addresses are not permitted' };
    }
  } else if (!host.includes('.')) {
    return { ok: false, error: 'Please enter a complete domain name (e.g. example.com)' };
  }

  return { ok: true, url: parsed.toString(), parsed };
}

export function extractPageTitle(html = '') {
  const match = String(html || '').match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return '';
  return match[1]
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
}

function sanitizeExtractedAssetName(rawName, fallbackExt, index) {
  const base = String(rawName || '')
    .split('?')[0]
    .split('#')[0]
    .split('/')
    .pop()
    ?.replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/^\.+/, '');

  const valid = base && base.length > 0 && base.length <= 80 ? base : `asset-${index}.${fallbackExt}`;
  if (valid.toLowerCase().endsWith(`.${fallbackExt}`)) {
    return `extracted/${valid}`;
  }
  return `extracted/${valid}.${fallbackExt}`;
}

export function extractLinkedAssetsFromHtml(html = '', baseUrl = '', maxAssets = 500) {
  const text = String(html || '');
  if (!text || !baseUrl) return [];

  const discovered = [];
  const seenUrls = new Set();
  const usedNames = new Set();

  const pushCandidate = (rawAttr, kind, fallbackExt) => {
    if (discovered.length >= maxAssets) return;
    const raw = String(rawAttr || '').trim();
    if (!raw || raw.startsWith('data:') || raw.startsWith('javascript:') || raw.startsWith('blob:')) {
      return;
    }
    let resolved;
    try {
      resolved = new URL(raw, baseUrl).toString();
    } catch {
      return;
    }
    const check = validatePublicHttpUrl(resolved);
    if (!check.ok || seenUrls.has(check.url)) return;
    seenUrls.add(check.url);

    let filePath = sanitizeExtractedAssetName(new URL(check.url).pathname, fallbackExt, discovered.length + 1);
    let suffix = 2;
    while (usedNames.has(filePath)) {
      const dot = filePath.lastIndexOf('.');
      filePath = `${filePath.slice(0, dot)}-${suffix}${filePath.slice(dot)}`;
      suffix += 1;
    }
    usedNames.add(filePath);

    discovered.push({
      rawRef: raw,
      url: check.url,
      kind,
      workspacePath: filePath,
    });
  };

  // Discover <link ... rel="stylesheet" ... href="..."> or <link href="..." rel="stylesheet">
  const linkTagRe = /<link\b([^>]*?)>/gi;
  let m;
  while ((m = linkTagRe.exec(text)) !== null) {
    const attrs = m[1];
    if (!/\brel\s*=\s*["'][^"']*stylesheet[^"']*["']/i.test(attrs)) continue;
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    const href = hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || '';
    if (href) pushCandidate(href, 'css', 'css');
  }

  // Discover <script ... src="...">
  const scriptTagRe = /<script\b([^>]*?)>/gi;
  while ((m = scriptTagRe.exec(text)) !== null) {
    const attrs = m[1];
    const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    const src = srcMatch?.[1] || srcMatch?.[2] || srcMatch?.[3] || '';
    if (src) pushCandidate(src, 'js', 'js');
  }

  return discovered;
}

export function buildDomainHtmlFilename(rawUrl = '') {
  try {
    const parsed = new URL(rawUrl);
    const cleanHost = parsed.hostname.replace(/^www\./i, '').replace(/[^a-zA-Z0-9.-]/g, '-');
    return `${cleanHost || 'website'}-source.html`;
  } catch {
    return 'website-source.html';
  }
}
