// In-browser SCSS/Sass compiler: strips comments, resolves $variables, expands @mixin/@include, and flattens nested selectors & @media rules to standard CSS

function stripLineCommentsOutsideStrings(src) {
  let out = '';
  let quote = '';
  let inBlockComment = false;
  let parenUrlDepth = 0;

  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1];

    if (inBlockComment) {
      out += ch;
      if (ch === '*' && next === '/') {
        out += '/';
        i += 1;
        inBlockComment = false;
      }
      continue;
    }

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < src.length) {
        out += src[i + 1];
        i += 1;
      } else if (ch === quote) {
        quote = '';
      }
      continue;
    }

    if (ch === '\'' || ch === '"') {
      quote = ch;
      out += ch;
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlockComment = true;
      out += '/*';
      i += 1;
      continue;
    }

    // Preserve url(https://...) unquoted URLs
    if (parenUrlDepth === 0 && src.slice(i, i + 4).toLowerCase() === 'url(') {
      parenUrlDepth = 1;
      out += 'url(';
      i += 3;
      continue;
    }
    if (parenUrlDepth > 0) {
      if (ch === '(') parenUrlDepth += 1;
      else if (ch === ')') parenUrlDepth -= 1;
      out += ch;
      continue;
    }

    if (ch === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i += 1;
      if (i < src.length && src[i] === '\n') out += '\n';
      continue;
    }

    out += ch;
  }

  return out;
}

function findMatchingBrace(src, openIdx) {
  let depth = 0;
  let quote = '';
  for (let i = openIdx; i < src.length; i += 1) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '\'' || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevelItems(body) {
  const items = [];
  let cur = '';
  let quote = '';
  let parenDepth = 0;
  let i = 0;

  while (i < body.length) {
    const ch = body[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < body.length) {
        cur += body[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) quote = '';
      i += 1;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      quote = ch;
      cur += ch;
      i += 1;
      continue;
    }
    if (ch === '/' && body[i + 1] === '*') {
      const end = body.indexOf('*/', i + 2);
      if (end === -1) {
        cur += body.slice(i);
        break;
      }
      cur += body.slice(i, end + 2);
      i = end + 2;
      continue;
    }
    if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);

    if (ch === '{' && parenDepth === 0) {
      const closeIdx = findMatchingBrace(body, i);
      if (closeIdx === -1) {
        cur += body.slice(i);
        break;
      }
      const header = cur.trim();
      const inner = body.slice(i + 1, closeIdx);
      if (header) {
        items.push({ type: 'block', header, body: inner });
      }
      cur = '';
      i = closeIdx + 1;
      continue;
    }

    if (ch === ';' && parenDepth === 0) {
      const stmt = cur.trim();
      if (stmt) items.push({ type: 'decl', text: stmt });
      cur = '';
      i += 1;
      continue;
    }

    cur += ch;
    i += 1;
  }

  const tail = cur.trim();
  if (tail) items.push({ type: 'decl', text: tail });
  return items;
}

function splitSelectorList(raw) {
  const parts = [];
  let cur = '';
  let quote = '';
  let depth = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < raw.length) {
        cur += raw[i + 1];
        i += 1;
      } else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '\'' || ch === '"') {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(' || ch === '[') depth += 1;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function combineSelectors(parents, children) {
  if (!parents || parents.length === 0) return children;
  const out = [];
  for (const p of parents) {
    for (const c of children) {
      if (c.includes('&')) {
        out.push(c.replace(/&/g, p));
      } else {
        out.push(`${p} ${c}`);
      }
    }
  }
  return out;
}

function resolveVars(str, vars) {
  let out = String(str || '');
  // Resolve #{$var} interpolation first
  out = out.replace(/#\{\s*(\$[\w-]+)\s*\}/g, (_, name) => (vars[name] !== undefined ? vars[name] : _));
  // Replace $var tokens (longest key first to avoid prefix collisions)
  const keys = Object.keys(vars).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const escaped = k.replace('$', '\\$');
    const re = new RegExp(`${escaped}(?![\\w-])`, 'g');
    out = out.replace(re, vars[k]);
  }
  return out;
}

function splitArgs(raw = '') {
  const res = [];
  let cur = '';
  let quote = '';
  let depth = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < raw.length) {
        cur += raw[i + 1];
        i += 1;
      } else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '\'' || ch === '"') {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      if (cur.trim()) res.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) res.push(cur.trim());
  return res;
}

export function compileScss(code = '', path = '') {
  // Always strip Tailwind directives for browser preview
  let out = String(code || '')
    .replace(/^\s*@tailwind\s+[^;]+;\s*$/gim, '')
    .replace(/^\s*@import\s+["']tailwindcss(?:\/[^"']*)?["']\s*;?\s*$/gim, '');

  if (!/\.(scss|sass)$/i.test(path)) return out;

  out = stripLineCommentsOutsideStrings(out);

  const vars = {};
  const mixins = {};

  function processBlock(body, parentSelectors, localVars) {
    const items = splitTopLevelItems(body);
    const decls = [];
    const rules = [];

    for (const item of items) {
      if (item.type === 'decl') {
        const clean = item.text.trim();
        // Variable assignment: $name: value [!default];
        const varMatch = clean.match(/^(\$[\w-]+)\s*:\s*([\s\S]+)$/);
        if (varMatch) {
          const vName = varMatch[1];
          let vVal = varMatch[2].trim();
          const isDefault = /\s!default\s*$/i.test(vVal);
          if (isDefault) vVal = vVal.replace(/\s!default\s*$/i, '').trim();
          const resolvedVal = resolveVars(vVal, localVars);
          if (!isDefault || localVars[vName] === undefined) {
            localVars[vName] = resolvedVal;
          }
          continue;
        }

        // @include mixinName(args...)
        const incMatch = clean.match(/^@include\s+([A-Za-z_-][\w-]*)(?:\s*\(([\s\S]*)\))?$/);
        if (incMatch && mixins[incMatch[1]]) {
          const mx = mixins[incMatch[1]];
          const passedArgs = splitArgs(incMatch[2] || '').map((a) => resolveVars(a, localVars));
          const mxVars = { ...localVars };
          mx.params.forEach((p, idx) => {
            mxVars[p.name] = passedArgs[idx] !== undefined ? passedArgs[idx] : p.defVal;
          });
          const expanded = processBlock(mx.body, parentSelectors, mxVars);
          if (expanded.decls.length) decls.push(...expanded.decls);
          if (expanded.rules.length) rules.push(...expanded.rules);
          continue;
        }

        // @use / @forward / @import (non-URL local sass partials) — skip gracefully if unresolvable
        if (/^@(?:use|forward)\b/i.test(clean)) {
          continue;
        }

        const resolvedDecl = resolveVars(clean, localVars);
        if (resolvedDecl) decls.push(resolvedDecl);
      } else if (item.type === 'block') {
        const header = resolveVars(item.header.trim(), localVars);

        // @mixin definition
        const mxMatch = header.match(/^@mixin\s+([A-Za-z_-][\w-]*)(?:\s*\(([\s\S]*)\))?$/);
        if (mxMatch) {
          const params = splitArgs(mxMatch[2] || '').map((p) => {
            const [pName, pDef] = p.split(':').map((x) => x.trim());
            return { name: pName, defVal: pDef !== undefined ? resolveVars(pDef, localVars) : '' };
          });
          mixins[mxMatch[1]] = { params, body: item.body };
          continue;
        }

        // @keyframes / @font-face — keep body intact (with vars resolved)
        if (/^@(?:(?:-webkit-|-moz-)?keyframes|font-face)\b/i.test(header)) {
          const resolvedBody = resolveVars(item.body, localVars);
          rules.push(`${header} {\n${resolvedBody.trim()}\n}`);
          continue;
        }

        // Conditional / wrapper at-rules (@media, @supports, @layer, @container)
        if (/^@(?:media|supports|layer|container|document)\b/i.test(header)) {
          const inner = processBlock(item.body, parentSelectors, { ...localVars });
          const innerChunks = [];
          if (inner.decls.length && parentSelectors.length) {
            innerChunks.push(`${parentSelectors.join(', ')} { ${inner.decls.join('; ')}; }`);
          }
          innerChunks.push(...inner.rules);
          if (innerChunks.length) {
            rules.push(`${header} {\n  ${innerChunks.join('\n  ')}\n}`);
          }
          continue;
        }

        // Standard or nested selector rule
        const currentSelectors = splitSelectorList(header);
        const combined = combineSelectors(parentSelectors, currentSelectors);
        const child = processBlock(item.body, combined, { ...localVars });

        if (child.decls.length) {
          rules.push(`${combined.join(', ')} { ${child.decls.join('; ')}; }`);
        }
        rules.push(...child.rules);
      }
    }

    return { decls, rules };
  }

  const top = processBlock(out, [], vars);
  const chunks = [];
  if (top.decls.length) {
    chunks.push(top.decls.map((d) => (d.endsWith(';') ? d : `${d};`)).join('\n'));
  }
  chunks.push(...top.rules);
  return chunks.join('\n');
}
