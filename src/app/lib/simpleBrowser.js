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

export function parseSimpleBrowserInput(rawInput = '', options = {}) {
  const input = String(rawInput || '').trim();
  const previewId = options.previewId || '';

  if (!input || input === '/') {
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

  // Handle external HTTP(S) URLs cleanly
  if (/^https?:\/\//i.test(input)) {
    return { kind: 'external', url: input, route: '/' };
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
