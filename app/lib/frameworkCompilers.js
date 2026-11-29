// In-memory compilers & lightweight runtime for Vue (.vue), Svelte (.svelte), and Angular (@Component)

import { transform } from 'sucrase';

export function isVueFile(path = '') {
  return /\.vue$/i.test(path);
}

export function isSvelteFile(path = '') {
  return /\.svelte$/i.test(path);
}

export function isAngularComponent(code = '', path = '') {
  if (!/\.(ts|js|mjs)$/i.test(path)) return false;
  return /@Component\s*\(\s*\{/.test(String(code || ''));
}

export function isFrameworkComponentFile(path = '') {
  return isVueFile(path) || isSvelteFile(path);
}

function stripVueOrSvelteImports(script = '') {
  return String(script || '')
    .replace(/^\s*import\s+[^;]*\bfrom\s+['"](?:vue|svelte(?:\/[^'"]*)?)['"];?\s*$/gm, '')
    .replace(/^\s*import\s+['"][^'"]+\.(?:css|scss|sass|less)['"];?\s*$/gm, '');
}

function extractTopLevelBindings(script = '') {
  const names = new Set();
  const lines = String(script || '').split('\n');
  let depth = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (depth === 0) {
      let m;
      if ((m = line.match(/^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=/))) {
        names.add(m[1]);
      } else if ((m = line.match(/^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/))) {
        names.add(m[1]);
      }
    }
    for (const ch of line) {
      if (ch === '{') depth += 1;
      else if (ch === '}') depth = Math.max(0, depth - 1);
    }
  }
  return Array.from(names);
}

export function extractVueSfcParts(code = '') {
  const src = String(code || '');
  const tplMatch = src.match(/<template(?:\s+[^>]*)?>([\s\S]*)<\/template>/i);
  const scriptSetupMatch = src.match(/<script\b([^>]*\bsetup\b[^>]*)>([\s\S]*?)<\/script>/i);
  const scriptNormalMatch = !scriptSetupMatch
    ? src.match(/<script\b([^>]*)>([\s\S]*?)<\/script>/i)
    : null;
  const styleMatches = Array.from(src.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi));

  const template = tplMatch ? tplMatch[1].trim() : '<div></div>';
  const isSetup = Boolean(scriptSetupMatch);
  const scriptAttrs = scriptSetupMatch ? scriptSetupMatch[1] : scriptNormalMatch ? scriptNormalMatch[1] : '';
  const script = scriptSetupMatch ? scriptSetupMatch[2] : scriptNormalMatch ? scriptNormalMatch[2] : '';
  const isTs = /\blang\s*=\s*['"]ts['"]/i.test(scriptAttrs);
  const styles = styleMatches.map((m) => m[2].trim()).filter(Boolean);

  return { template, script, isSetup, isTs, styles };
}

export function compileVueSfc(code = '', filePath = 'App.vue') {
  const { template, script, isSetup, isTs, styles } = extractVueSfcParts(code);
  const cleanScript = stripVueOrSvelteImports(script);
  let jsCode = cleanScript;

  if (isTs && cleanScript.trim()) {
    try {
      jsCode = transform(cleanScript, {
        transforms: ['typescript', 'imports'],
      }).code;
    } catch {
      jsCode = cleanScript;
    }
  } else if (!isSetup && cleanScript.trim()) {
    try {
      jsCode = transform(cleanScript, { transforms: ['imports'] }).code;
    } catch {
      jsCode = cleanScript;
    }
  }

  let moduleCode = '';
  if (isSetup) {
    const bindings = extractTopLevelBindings(cleanScript);
    const strippedSetup = cleanScript
      .replace(/^\s*defineProps\s*\([^)]*\)\s*;?/gm, '')
      .replace(/^\s*const\s+(\w+)\s*=\s*defineProps\s*\([^)]*\)\s*;?/gm, 'const $1 = props || {};');
    const setupTranspiled = isTs
      ? transform(strippedSetup, { transforms: ['typescript', 'imports'] }).code
      : transform(strippedSetup, { transforms: ['imports'] }).code;

    const returnObj = bindings.length ? `{ ${bindings.join(', ')} }` : '{}';
    moduleCode = `
module.exports = {
  __codelabFramework: 'vue',
  template: ${JSON.stringify(template)},
  setup(props, ctx) {
    const { ref, reactive, computed, onMounted } = ctx;
    ${setupTranspiled}
    return ${returnObj};
  }
};`;
  } else {
    moduleCode = `
const __modExports = {};
(function(module, exports) {
${jsCode}
})({ exports: __modExports }, __modExports);
const __comp = __modExports.default || __modExports;
module.exports = {
  __codelabFramework: 'vue',
  template: ${JSON.stringify(template)},
  options: typeof __comp === 'object' && __comp ? __comp : {}
};`;
  }

  return {
    moduleCode,
    css: styles.join('\n'),
    template,
    filePath,
  };
}

export function extractSvelteParts(code = '') {
  let src = String(code || '');
  let script = '';
  let isTs = false;
  const styles = [];

  src = src.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs, body) => {
    if (/\blang\s*=\s*['"]ts['"]/i.test(attrs)) isTs = true;
    script += (script ? '\n' : '') + body;
    return '';
  });

  src = src.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_, _attrs, body) => {
    if (body && body.trim()) styles.push(body.trim());
    return '';
  });

  return {
    template: src.trim() || '<div></div>',
    script,
    isTs,
    styles,
  };
}

export function compileSvelteComponent(code = '', filePath = 'App.svelte') {
  const { template, script, isTs, styles } = extractSvelteParts(code);
  const cleanScript = stripVueOrSvelteImports(script)
    .replace(/^\s*export\s+let\s+/gm, 'let ')
    .replace(/^\s*\$:\s*([A-Za-z_$][\w$]*)\s*=\s*([^;\n]+);?/gm, 'const $1 = Object.assign(() => ($2), { __isComputed: true });');

  const bindings = extractTopLevelBindings(cleanScript);
  // Rewrite `let count = 0` or `const name = ...` into gettable/settable state object entries for reactive mutations
  let transformedScript = cleanScript;
  if (isTs && cleanScript.trim()) {
    try {
      transformedScript = transform(cleanScript, { transforms: ['typescript'] }).code;
    } catch {
      transformedScript = cleanScript;
    }
  }

  const stateMutators = bindings.map(
    (b) => `get ${b}() { return ${b}; }, set ${b}(v) { try { ${b} = v; } catch {} __schedule(); }`
  );

  // Convert Svelte reactive function assignments like `count += 1` inside event handlers by tracking state object
  const moduleCode = `
module.exports = {
  __codelabFramework: 'svelte',
  template: ${JSON.stringify(template)},
  setup(props, __schedule) {
    ${transformedScript}
    return {
      ${stateMutators.join(',\n      ')}
    };
  }
};`;

  return {
    moduleCode,
    css: styles.join('\n'),
    template,
    filePath,
  };
}

function findMatchingBrace(src, openIndex) {
  let depth = 0;
  let quote = null;
  for (let i = openIndex; i < src.length; i += 1) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '\'' || ch === '"' || ch === '`') {
      quote = ch;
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

export function preprocessAngularCode(code = '') {
  const src = String(code || '');
  if (!/@Component\s*\(\s*\{/.test(src)) return src;

  let out = src
    .replace(/^\s*import\s+[^;]*\bfrom\s+['"]@angular\/[^'"]+['"];?\s*$/gm, '')
    .replace(/@Injectable\s*\([^)]*\)\s*/g, '')
    .replace(/@Input\s*\([^)]*\)\s*/g, '')
    .replace(/@Output\s*\([^)]*\)\s*/g, '');

  const decoratorRe = /@Component\s*\(\s*\{/g;
  const attachedMeta = [];
  let cursor = 0;
  let rewritten = '';
  let match;
  while ((match = decoratorRe.exec(out)) !== null) {
    const openBraceIdx = match.index + match[0].length - 1;
    const closeBraceIdx = findMatchingBrace(out, openBraceIdx);
    if (closeBraceIdx === -1) break;
    const afterParen = out.slice(closeBraceIdx + 1).match(/^\s*\)\s*(export\s+)?class\s+([A-Za-z_$][\w$]*)/);
    if (!afterParen) continue;

    const metaObj = out.slice(openBraceIdx, closeBraceIdx + 1);
    const expKw = afterParen[1] || '';
    const clsName = afterParen[2];
    rewritten += out.slice(cursor, match.index) + `${expKw}class ${clsName}`;
    attachedMeta.push(`${clsName}.__ngComponent = ${metaObj};`);
    cursor = closeBraceIdx + 1 + afterParen[0].length;
    decoratorRe.lastIndex = cursor;
  }

  if (attachedMeta.length > 0) {
    rewritten += out.slice(cursor) + '\n' + attachedMeta.join('\n') + '\n';
    return rewritten;
  }

  return out;
}

// Browser-side lightweight framework runtime for Vue SFCs, Svelte components, and Angular @Component classes
export const MINI_FRAMEWORK_RUNTIME = String.raw`<script data-codelab-frameworks="true">(()=>{
  if (window.__codelabFrameworkRuntime) return;

  function makeSignal(initial) {
    let val = initial;
    const subs = new Set();
    return {
      __isRef: true,
      get value() { return val; },
      set value(next) {
        if (!Object.is(val, next)) {
          val = next;
          subs.forEach((fn) => fn());
        }
      },
      _sub(fn) { subs.add(fn); }
    };
  }

  function convertSvelteBlocks(tpl) {
    let out = String(tpl || '');
    // {#each items as item, idx} ... {/each}
    out = out.replace(/\{#each\s+([^\s}]+)\s+as\s+([A-Za-z_$][\w$]*)(?:\s*,\s*([A-Za-z_$][\w$]*))?\s*\}([\s\S]*?)\{\/each\}/g,
      (_, listExpr, itemVar, idxVar, inner) => {
        const forExpr = idxVar ? '(' + itemVar + ', ' + idxVar + ') in ' + listExpr : itemVar + ' in ' + listExpr;
        return '<div data-cl-fragment="1" v-for="' + forExpr.replace(/"/g, '&quot;') + '">' + inner + '</div>';
      }
    );
    // {#if cond} ... {:else} ... {/if}
    out = out.replace(/\{#if\s+([^}]+)\}([\s\S]*?)\{:else\}([\s\S]*?)\{\/if\}/g,
      (_, cond, yesBranch, noBranch) => {
        return '<div data-cl-fragment="1" v-if="' + cond.replace(/"/g, '&quot;') + '">' + yesBranch + '</div>' +
               '<div data-cl-fragment="1" v-else>' + noBranch + '</div>';
      }
    );
    out = out.replace(/\{#if\s+([^}]+)\}([\s\S]*?)\{\/if\}/g,
      (_, cond, yesBranch) => '<div data-cl-fragment="1" v-if="' + cond.replace(/"/g, '&quot;') + '">' + yesBranch + '</div>'
    );
    // on:click={fn} -> @click="fn()" or inline
    out = out.replace(/\bon:([a-zA-Z]+)=\{([^}]+)\}/g, (_, ev, expr) => '@' + ev + '="' + expr.trim().replace(/"/g, '&quot;') + '"');
    // bind:value={name} -> v-model="name"
    out = out.replace(/\bbind:value=\{([^}]+)\}/g, (_, name) => 'v-model="' + name.trim() + '"');
    // {expr} -> {{ expr }} (skip already doubled {{expr}})
    out = out.replace(/(?<!\{)\{([^{}]+)\}(?!\})/g, '{{ $1 }}');
    return out;
  }

  function unwrapValue(v) {
    if (v && typeof v === 'object' && v.__isRef) return v.value;
    return v;
  }

  function buildEvalScope(rawScope, locals) {
    const merged = Object.assign({}, locals || {});
    const target = Object.create(null);
    const keys = rawScope ? Object.keys(rawScope) : [];
    for (const k of keys) {
      Object.defineProperty(target, k, {
        enumerable: true,
        configurable: true,
        get() {
          const val = rawScope[k];
          if (val && typeof val === 'object' && val.__isRef) return val.value;
          if (typeof val === 'function' && val.__isComputed) return val();
          return val;
        },
        set(next) {
          const cur = rawScope[k];
          if (cur && typeof cur === 'object' && cur.__isRef) cur.value = next;
          else rawScope[k] = next;
        }
      });
    }
    if (merged) {
      for (const [lk, lv] of Object.entries(merged)) {
        Object.defineProperty(target, lk, { enumerable: true, configurable: true, value: lv, writable: true });
      }
    }
    return target;
  }

  function evalExpr(expr, rawScope, locals, extraVars) {
    try {
      const scope = buildEvalScope(rawScope, locals);
      const argNames = [];
      const argVals = [];
      for (const k of Object.keys(scope)) {
        if (/^[A-Za-z_$][\w$]*$/.test(k)) {
          argNames.push(k);
          argVals.push(scope[k]);
        }
      }
      if (extraVars) {
        for (const [ek, ev] of Object.entries(extraVars)) {
          argNames.push(ek);
          argVals.push(ev);
        }
      }
      const fn = new Function(...argNames, 'return (' + expr + ');');
      return fn(...argVals);
    } catch {
      return undefined;
    }
  }

  function execHandler(code, rawScope, locals, eventObj) {
    const trimmed = String(code || '').trim();
    if (!trimmed) return;
    // Direct method name like @click="increment" or @click="increment()"
    const scope = buildEvalScope(rawScope, locals);
    if (/^[A-Za-z_$][\w$]*$/.test(trimmed) && typeof scope[trimmed] === 'function') {
      scope[trimmed](eventObj);
      return;
    }
    const argNames = [];
    const argVals = [];
    for (const k of Object.keys(scope)) {
      if (/^[A-Za-z_$][\w$]*$/.test(k)) {
        argNames.push(k);
        argVals.push(scope[k]);
      }
    }
    argNames.push('$event');
    argVals.push(eventObj);

    // Allow inline assignments like count++ or count = count + 1 to write back to rawScope
    const writeBack = Object.keys(rawScope || {})
      .filter((k) => /^[A-Za-z_$][\w$]*$/.test(k))
      .map((k) => 'if (typeof ' + k + ' !== "undefined" && typeof ' + k + ' !== "function") { __setScope(' + JSON.stringify(k) + ', ' + k + '); }')
      .join('\n');

    try {
      const bodyStmt = /^(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/.test(trimmed)
        ? '(' + trimmed + ')($event);'
        : trimmed + ';';
      const fn = new Function(...argNames, '__setScope', bodyStmt + '\n' + writeBack);
      fn(...argVals, (k, v) => {
        const cur = rawScope[k];
        if (cur && typeof cur === 'object' && cur.__isRef) cur.value = v;
        else rawScope[k] = v;
      });
    } catch (err) {
      console.error('Template event error:', err);
    }
  }

  function interpolateText(str, rawScope, locals) {
    return String(str || '').replace(/\{\{([\s\S]+?)\}\}/g, (_, expr) => {
      const v = evalExpr(expr.trim(), rawScope, locals);
      if (v === undefined || v === null) return '';
      if (typeof v === 'object') {
        try { return JSON.stringify(v); } catch { return String(v); }
      }
      return String(v);
    });
  }

  function renderDomTree(templateHtml, container, rawScope, scheduleRender) {
    const tplEl = document.createElement('template');
    tplEl.innerHTML = templateHtml;
    const frag = document.createDocumentFragment();
    let prevIfMatched = false;

    function cloneChildList(nodeList, locals) {
      const out = document.createDocumentFragment();
      let localPrevIf = false;
      Array.from(nodeList).forEach((child) => {
        if (child.nodeType === 3) {
          out.appendChild(document.createTextNode(interpolateText(child.nodeValue, rawScope, locals)));
          return;
        }
        if (child.nodeType !== 1) return;

        // v-if / *ngIf / v-else
        const vIf = child.getAttribute('v-if') || child.getAttribute('*ngIf') || child.getAttribute('*ngif');
        const hasElse = child.hasAttribute('v-else');
        if (vIf !== null) {
          const cond = Boolean(evalExpr(vIf, rawScope, locals));
          localPrevIf = cond;
          if (!cond) return;
        } else if (hasElse) {
          if (localPrevIf) return;
          localPrevIf = false;
        } else {
          localPrevIf = false;
        }

        // v-for="(item, idx) in list" or *ngFor="let item of list"
        const vFor = child.getAttribute('v-for') || child.getAttribute('*ngFor') || child.getAttribute('*ngfor');
        if (vFor) {
          let m = vFor.match(/^\s*(?:\(\s*([A-Za-z_$][\w$]*)\s*(?:,\s*([A-Za-z_$][\w$]*))?\s*\)|([A-Za-z_$][\w$]*))\s+(?:in|of)\s+(.+)$/);
          if (!m) m = vFor.match(/^\s*let\s+([A-Za-z_$][\w$]*)\s+of\s+(.+)$/);
          let itemName = 'item';
          let idxName = null;
          let listExpr = '[]';
          if (m) {
            if (m.length === 3) {
              itemName = m[1];
              listExpr = m[2];
            } else {
              itemName = m[1] || m[3];
              idxName = m[2] || null;
              listExpr = m[4];
            }
          }
          const listVal = evalExpr(listExpr.trim(), rawScope, locals);
          const arr = Array.isArray(listVal) ? listVal : typeof listVal === 'number' ? Array.from({ length: listVal }, (_, n) => n + 1) : [];
          arr.forEach((entry, idx) => {
            const nextLocals = Object.assign({}, locals, { [itemName]: entry });
            if (idxName) nextLocals[idxName] = idx;
            const single = child.cloneNode(true);
            single.removeAttribute('v-for');
            single.removeAttribute('*ngFor');
            single.removeAttribute('*ngfor');
            renderSingleElement(single, nextLocals, out);
          });
          return;
        }

        const cloned = child.cloneNode(false);
        renderSingleElement(child, locals, out);
      });
      return out;
    }

    function renderSingleElement(origEl, locals, targetParent) {
      if (origEl.getAttribute('data-cl-fragment') === '1') {
        targetParent.appendChild(cloneChildList(origEl.childNodes, locals));
        return;
      }
      const el = document.createElement(origEl.tagName.toLowerCase());
      Array.from(origEl.attributes).forEach((attr) => {
        const name = attr.name;
        const val = attr.value;
        if (name === 'v-if' || name === 'v-else' || name === 'v-for' || name === '*ngif' || name === '*ngfor' || name === '*ngIf' || name === '*ngFor') return;

        // Event bindings: @click, v-on:click, (click)
        if (name.startsWith('@') || name.startsWith('v-on:') || (name.startsWith('(') && name.endsWith(')'))) {
          const evName = name.startsWith('@')
            ? name.slice(1).split('.')[0]
            : name.startsWith('v-on:')
              ? name.slice(5).split('.')[0]
              : name.slice(1, -1);
          el.addEventListener(evName, (ev) => {
            execHandler(val, rawScope, locals, ev);
            scheduleRender();
          });
          return;
        }

        // Two-way bindings: v-model / [(ngModel)]
        if (name === 'v-model' || name === '[(ngmodel)]' || name === '[(ngModel)]') {
          const curVal = unwrapValue(evalExpr(val, rawScope, locals));
          if (el.type === 'checkbox') el.checked = Boolean(curVal);
          else el.value = curVal == null ? '' : String(curVal);
          el.addEventListener('input', (ev) => {
            const nextVal = el.type === 'checkbox' ? Boolean(el.checked) : el.value;
            const cur = rawScope[val];
            if (cur && typeof cur === 'object' && cur.__isRef) cur.value = nextVal;
            else rawScope[val] = nextVal;
            scheduleRender();
          });
          return;
        }

        // Dynamic attribute: :class, v-bind:src, [class.active], [disabled]
        if (name.startsWith(':') || name.startsWith('v-bind:') || (name.startsWith('[') && name.endsWith(']'))) {
          const propName = name.startsWith(':')
            ? name.slice(1)
            : name.startsWith('v-bind:')
              ? name.slice(7)
              : name.slice(1, -1);
          const evaluated = evalExpr(val, rawScope, locals);
          if (propName.startsWith('class.')) {
            const cls = propName.slice(6);
            if (evaluated) el.classList.add(cls);
          } else if (propName === 'class' && typeof evaluated === 'object' && evaluated) {
            const clsStr = Object.entries(evaluated).filter(([, on]) => Boolean(on)).map(([c]) => c).join(' ');
            el.setAttribute('class', (el.getAttribute('class') ? el.getAttribute('class') + ' ' : '') + clsStr);
          } else if (typeof evaluated === 'boolean') {
            if (evaluated) el.setAttribute(propName, '');
            if (propName in el) el[propName] = evaluated;
          } else if (evaluated != null) {
            el.setAttribute(propName, String(evaluated));
          }
          return;
        }

        el.setAttribute(name, interpolateText(val, rawScope, locals));
      });

      el.appendChild(cloneChildList(origEl.childNodes, locals));
      targetParent.appendChild(el);
    }

    const active = document.activeElement;
    const activeId = active && active.id ? active.id : null;
    const activeIdx = !activeId && active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) && container.contains(active)
      ? Array.from(container.querySelectorAll('input,textarea,select')).indexOf(active)
      : -1;
    const selStart = active && typeof active.selectionStart === 'number' ? active.selectionStart : null;

    frag.appendChild(cloneChildList(tplEl.content.childNodes, {}));
    container.innerHTML = '';
    container.appendChild(frag);

    const focusTarget = activeId
      ? document.getElementById(activeId)
      : activeIdx >= 0
        ? container.querySelectorAll('input,textarea,select')[activeIdx]
        : null;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      focusTarget.focus();
      if (selStart !== null && typeof focusTarget.setSelectionRange === 'function') {
        try { focusTarget.setSelectionRange(selStart, selStart); } catch {}
      }
    }
  }

  window.__codelabFrameworkRuntime = {
    mountVue(comp, container) {
      if (!comp || !container) return;
      window.__codelabMounted = true;
      let scheduled = false;
      let scope = {};
      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        queueMicrotask(() => {
          scheduled = false;
          renderDomTree(comp.template || '', container, scope, schedule);
        });
      };
      const ctx = {
        ref: (v) => {
          const r = makeSignal(v);
          r._sub(schedule);
          return r;
        },
        reactive: (obj) => new Proxy(obj || {}, {
          set(t, k, v) { t[k] = v; schedule(); return true; }
        }),
        computed: (fn) => {
          const wrap = () => fn();
          wrap.__isComputed = true;
          return wrap;
        },
        onMounted: (fn) => { setTimeout(() => { try { fn(); } catch {} }, 0); }
      };
      if (typeof comp.setup === 'function') {
        scope = comp.setup({}, ctx) || {};
      } else if (comp.options) {
        const opts = comp.options;
        const dataObj = typeof opts.data === 'function' ? opts.data() : (opts.data || {});
        const stateProxy = new Proxy(Object.assign({}, dataObj), {
          set(t, k, v) { t[k] = v; schedule(); return true; }
        });
        scope = {};
        for (const k of Object.keys(dataObj)) {
          Object.defineProperty(scope, k, {
            enumerable: true,
            configurable: true,
            get() { return stateProxy[k]; },
            set(v) { stateProxy[k] = v; }
          });
        }
        if (opts.methods) {
          for (const [mk, mv] of Object.entries(opts.methods)) {
            if (typeof mv === 'function') scope[mk] = mv.bind(stateProxy);
          }
        }
        if (opts.computed) {
          for (const [ck, cv] of Object.entries(opts.computed)) {
            if (typeof cv === 'function') {
              const fn = cv.bind(stateProxy);
              fn.__isComputed = true;
              scope[ck] = fn;
            }
          }
        }
      }
      renderDomTree(comp.template || '', container, scope, schedule);
    },

    mountSvelte(comp, container) {
      if (!comp || !container) return;
      window.__codelabMounted = true;
      let scheduled = false;
      const tpl = convertSvelteBlocks(comp.template || '');
      let scope = {};
      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        queueMicrotask(() => {
          scheduled = false;
          renderDomTree(tpl, container, scope, schedule);
        });
      };
      if (typeof comp.setup === 'function') {
        const raw = comp.setup({}, schedule) || {};
        scope = {};
        for (const k of Object.keys(raw)) {
          const desc = Object.getOwnPropertyDescriptor(raw, k);
          if (desc && typeof desc.get === 'function') {
            Object.defineProperty(scope, k, {
              enumerable: true,
              configurable: true,
              get() {
                const v = desc.get();
                if (typeof v === 'function' && !v.__isComputed) {
                  return (...args) => {
                    const res = v(...args);
                    schedule();
                    return res;
                  };
                }
                return v;
              },
              set(val) {
                if (typeof desc.set === 'function') desc.set(val);
              }
            });
          } else {
            scope[k] = raw[k];
          }
        }
      }
      renderDomTree(tpl, container, scope, schedule);
    },

    mountAngular(Cls, container) {
      if (!Cls || !Cls.__ngComponent || !container) return;
      window.__codelabMounted = true;
      const meta = Cls.__ngComponent;
      const inst = new Cls();
      let scheduled = false;
      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        queueMicrotask(() => {
          scheduled = false;
          renderDomTree(meta.template || '', container, scope, schedule);
        });
      };
      const scope = {};
      for (const k of Object.keys(inst)) {
        Object.defineProperty(scope, k, {
          enumerable: true,
          configurable: true,
          get() { return inst[k]; },
          set(v) { inst[k] = v; schedule(); }
        });
      }
      const proto = Object.getPrototypeOf(inst);
      for (const mName of Object.getOwnPropertyNames(proto)) {
        if (mName !== 'constructor' && typeof proto[mName] === 'function') {
          scope[mName] = (...args) => {
            const out = proto[mName].apply(inst, args);
            schedule();
            return out;
          };
        }
      }
      if (typeof inst.ngOnInit === 'function') {
        try { inst.ngOnInit(); } catch {}
      }
      renderDomTree(meta.template || '', container, scope, schedule);
    }
  };
})();<` + `/script>`;
