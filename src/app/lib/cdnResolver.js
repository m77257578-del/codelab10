// Automatic external dependency resolution to cloud CDN (esm.sh) for in-browser live preview

const BUILTIN_SHIMS = new Set([
  'react',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  'react-dom',
  'react-dom/client',
  'motion/react',
  'framer-motion',
  'next/link',
  'next/image',
  'next/head',
  'next/navigation',
  'next/router',
  'lucide-react',
  'clsx',
  'classnames',
  'tailwind-merge',
  'vue',
  'svelte',
]);

export function isBuiltinShimPackage(spec = '') {
  const s = String(spec || '').trim();
  if (!s) return true;
  if (BUILTIN_SHIMS.has(s)) return true;
  if (s.startsWith('svelte/') || s.startsWith('@angular/')) return true;
  return false;
}

export function isBarePackageSpecifier(spec = '') {
  const s = String(spec || '').trim();
  if (!s) return false;
  if (
    s.startsWith('./') ||
    s.startsWith('../') ||
    s.startsWith('/') ||
    s.startsWith('@/') ||
    s.startsWith('~/') ||
    /^(?:https?:|data:|blob:|node:)/i.test(s)
  ) {
    return false;
  }
  // Valid npm package name or scoped package (@scope/name[/subpath])
  return /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*(?:\/[a-zA-Z0-9-._~/@]+)?$/.test(s);
}

function stripCommentsAndStringsForImportScan(src = '') {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      const q = ch;
      let lit = q;
      i += 1;
      while (i < src.length) {
        const c = src[i];
        lit += c;
        if (c === '\\' && i + 1 < src.length) {
          i += 1;
          lit += src[i];
        } else if (c === q) {
          i += 1;
          break;
        }
        i += 1;
      }
      // Preserve quoted string ONLY when immediately preceded by import/from/require(
      const trimmedTail = out.trimEnd();
      if (/(?:\bfrom|\bimport|\brequire\s*\(|\bimport\s*\()$/.test(trimmedTail)) {
        out += lit;
      } else {
        out += '""';
      }
      continue;
    }
    if (ch === '`') {
      i += 1;
      while (i < src.length) {
        const c = src[i];
        if (c === '\\') {
          i += 2;
          continue;
        }
        if (c === '`') {
          i += 1;
          break;
        }
        i += 1;
      }
      out += '""';
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

export function extractExternalSpecifiersFromCode(code = '') {
  const src = String(code || '');
  const found = new Set();
  const clean = stripCommentsAndStringsForImportScan(src);
  const importRe = /(?:from\s+|import\s+|require\s*\(\s*|import\s*\(\s*)(['"])([^'"]+)\1/g;
  let m;
  while ((m = importRe.exec(clean)) !== null) {
    const spec = m[2].trim();
    if (isBarePackageSpecifier(spec) && !isBuiltinShimPackage(spec)) {
      found.add(spec);
    }
  }
  return Array.from(found);
}

export function buildCdnModuleUrl(spec = '', cdnBase = 'https://esm.sh') {
  const cleanBase = String(cdnBase || 'https://esm.sh').replace(/\/+$/, '');
  const cleanSpec = String(spec || '').trim();
  if (!cleanSpec) return '';
  return `${cleanBase}/${cleanSpec}`;
}

export function buildImportMapObject(specifiers = [], cdnBase = 'https://esm.sh') {
  const imports = {};
  for (const spec of specifiers) {
    if (!isBarePackageSpecifier(spec) || isBuiltinShimPackage(spec)) continue;
    imports[spec] = buildCdnModuleUrl(spec, cdnBase);
    // Also map trailing slash for subpath imports if top-level package
    const isScoped = spec.startsWith('@');
    const parts = spec.split('/');
    const rootPkg = isScoped ? parts.slice(0, 2).join('/') : parts[0];
    if (rootPkg && !imports[`${rootPkg}/`]) {
      imports[`${rootPkg}/`] = `${buildCdnModuleUrl(rootPkg, cdnBase)}/`;
    }
    if (rootPkg && !imports[rootPkg]) {
      imports[rootPkg] = buildCdnModuleUrl(rootPkg, cdnBase);
    }
  }
  return { imports };
}

export function buildImportMapScriptTag(specifiers = [], cdnBase = 'https://esm.sh') {
  const mapObj = buildImportMapObject(specifiers, cdnBase);
  if (Object.keys(mapObj.imports).length === 0) return '';
  const json = JSON.stringify(mapObj).replace(/<\/script/gi, '<\\/script');
  return `<script type="importmap" data-codelab-importmap="true">${json}</script>`;
}
