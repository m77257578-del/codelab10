// Embedded Simple Browser URL/route parser and workspace route resolver

export function normalizePreviewRoute(raw = '/') {
  let clean = String(raw || '').trim();
  if (!clean) return '/';
  clean = clean.split('#')[0].split('?')[0].trim();
  if (!clean || clean === '/' || clean === './') return '/';
  clean = clean.replace(/\\/g, '/').replace(/^\.\//, '');
  if (!clean.startsWith('/')) clean = '/' + clean;
  clean = clean.replace(/\/{2,}/g, '/');
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);
  return clean || '/';
}

const KNOWN_WEB_TLDS = new Set([
  'app', 'com', 'org', 'net', 'io', 'dev', 'ai', 'co', 'me', 'info', 'edu', 'gov',
  'xyz', 'site', 'online', 'tech', 'cloud', 'eg', 'sa', 'ae', 'uk', 'de', 'fr',
]);

const WORKSPACE_FILE_EXT_RE = /\.(?:html?|css|scss|sass|less|jsx?|tsx?|mjs|cjs|vue|svelte|py|php|rb|go|rs|java|kt|swift|c|cpp|h|cs|sql|json|md|markdown|txt|xml|ya?ml|svg|png|jpe?g|gif|webp|ico|mp4|webm|mp3|wav)$/i;

export function sanitizeEmbedUrl(rawInput = '') {
  const raw = String(rawInput || '').trim();
  if (!raw || /[\s<>"'`\0\r\n]/.test(raw)) return '';
  if (/^(?:javascript|data|vbscript|file|blob|about):/i.test(raw)) return '';

  const candidate = /^https?:\/\//i.test(raw)
    ? raw
    : raw.startsWith('//')
      ? `https:${raw}`
      : `https://${raw}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      if (!/^(?:localhost|127\.0\.0\.1)$/i.test(parsed.hostname)) return '';
    }
    if (parsed.pathname === '/' && !parsed.search && !parsed.hash && !candidate.endsWith('/')) {
      return parsed.origin;
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function looksLikeExternalDomain(input = '') {
  const trimmed = String(input || '').trim();
  if (!trimmed || trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) return false;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('//')) return true;

  const hostPart = trimmed.split('/')[0].split('?')[0].split('#')[0].split(':')[0].toLowerCase();
  if (!hostPart || !hostPart.includes('.')) return false;
  if (WORKSPACE_FILE_EXT_RE.test(hostPart)) return false;

  const parts = hostPart.split('.').filter(Boolean);
  if (parts.length < 2) return false;
  const tld = parts[parts.length - 1];
  return KNOWN_WEB_TLDS.has(tld) && /^[a-z0-9-]+$/i.test(parts[0]);
}

export function parseSimpleBrowserInput(rawInput = '', options = {}) {
  const input = String(rawInput || '').trim();
  const previewId = options.previewId || '';

  if (!input || input === '/') {
    return { kind: 'route', route: '/' };
  }

  // Block dangerous schemes
  if (/^(?:javascript|data|vbscript|file|blob|about):/i.test(input)) {
    return { kind: 'route', route: '/' };
  }

  // Handle full localhost URLs typed in Simple Browser (e.g., localhost:3000/about or http://127.0.0.1:3000/docs)
  const localHostMatch = input.match(/^(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(\/.*)?$/i);
  if (localHostMatch) {
    let subPath = localHostMatch[1] || '/';
    if (previewId && subPath.startsWith(`/preview/${previewId}`)) {
      subPath = subPath.slice(`/preview/${previewId}`.length) || '/';
    }
    return { kind: 'route', route: normalizePreviewRoute(subPath) };
  }

  // Handle /preview/<id>/... paths
  if (previewId && input.startsWith(`/preview/${previewId}`)) {
    const rest = input.slice(`/preview/${previewId}`.length) || '/';
    return { kind: 'route', route: normalizePreviewRoute(rest) };
  }

  // Handle external HTTP(S) URLs and bare web domains (e.g. my-app.vercel.app or example.com/docs)
  if (looksLikeExternalDomain(input)) {
    const safeUrl = sanitizeEmbedUrl(input);
    if (safeUrl) {
      return { kind: 'external', url: safeUrl, route: '/' };
    }
  }

  // Default: treat as workspace route (/about, about.html, README.md, /src/App.jsx, etc.)
  return { kind: 'route', route: normalizePreviewRoute(input) };
}

export function listWorkspaceRoutes(files = {}) {
  const safeFiles = files && typeof files === 'object' ? files : {};
  const routes = new Set(['/']);

  for (const filePath of Object.keys(safeFiles)) {
    const clean = String(filePath || '').replace(/^\//, '');
    if (!clean || /^(?:dist|node_modules|\.next|\.git)\//i.test(clean)) continue;
    if (/^index\.html?$/i.test(clean)) continue;

    if (/\.(html?|md|markdown|vue|svelte|php|py|jsx|tsx)$/i.test(clean)) {
      const nextAppMatch = clean.match(/^(?:src\/)?app\/(.+)\/page\.(?:tsx|jsx|ts|js)$/i);
      if (nextAppMatch) {
        routes.add('/' + nextAppMatch[1]);
        continue;
      }
      const pagesMatch = clean.match(/^pages\/(.+)\.(?:tsx|jsx|ts|js)$/i);
      if (pagesMatch && pagesMatch[1] !== 'index') {
        routes.add('/' + pagesMatch[1]);
        continue;
      }
      routes.add('/' + clean);
    }
  }

  return Array.from(routes);
}

export function resolveWorkspaceRouteTarget(files = {}, routePath = '/', activeFile = '') {
  const safeFiles = files && typeof files === 'object' ? files : {};
  const normalized = normalizePreviewRoute(routePath);
  const availableRoutes = listWorkspaceRoutes(safeFiles);

  if (normalized === '/') {
    return {
      route: '/',
      matchedFile: '',
      isExplicitRoute: false,
      isSpaFallback: false,
      notFound: false,
      availableRoutes,
    };
  }

  const slug = normalized.replace(/^\/+/, '');
  const candidates = [
    slug,
    `${slug}.html`,
    `${slug}.htm`,
    `${slug}/index.html`,
    `${slug}/index.htm`,
    `app/${slug}/page.tsx`,
    `app/${slug}/page.jsx`,
    `app/${slug}/page.js`,
    `src/app/${slug}/page.tsx`,
    `src/app/${slug}/page.jsx`,
    `src/app/${slug}/page.js`,
    `pages/${slug}.tsx`,
    `pages/${slug}.jsx`,
    `pages/${slug}.js`,
    `${slug}.md`,
    `${slug}.markdown`,
    `${slug}.vue`,
    `${slug}.svelte`,
    `${slug}.php`,
    `${slug}.py`,
  ];

  const direct = candidates.find((c) => safeFiles[c] !== undefined);
  if (direct) {
    return {
      route: normalized,
      matchedFile: direct,
      isExplicitRoute: true,
      isSpaFallback: false,
      notFound: false,
      availableRoutes,
    };
  }

  // Case-insensitive basename fallback (e.g. /readme -> README.md)
  const lowerSlug = slug.toLowerCase();
  const ciMatch = Object.keys(safeFiles).find((k) => {
    const lk = k.toLowerCase();
    return lk === lowerSlug || lk === `${lowerSlug}.html` || lk === `${lowerSlug}.md`;
  });
  if (ciMatch) {
    return {
      route: normalized,
      matchedFile: ciMatch,
      isExplicitRoute: true,
      isSpaFallback: false,
      notFound: false,
      availableRoutes,
    };
  }

  // Extensionless client-side SPA fallback when workspace uses React/Vue/Svelte or index.html
  const hasSpaApp = Object.keys(safeFiles).some((k) =>
    /\.(jsx|tsx|vue|svelte)$/i.test(k) || /^index\.html?$/i.test(k)
  );
  if (!slug.includes('.') && hasSpaApp && activeFile) {
    return {
      route: normalized,
      matchedFile: '',
      isExplicitRoute: true,
      isSpaFallback: true,
      notFound: false,
      availableRoutes,
    };
  }

  return {
    route: normalized,
    matchedFile: '',
    isExplicitRoute: true,
    isSpaFallback: false,
    notFound: true,
    availableRoutes,
  };
}
