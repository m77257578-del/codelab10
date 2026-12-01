// Safe AST-Based Step-by-Step Code Execution Visualizer & Memory Tracer
// Uses @codemirror/lang-javascript (Lezer AST) + Sucrase so multi-line objects,
// destructuring, braceless if/loops, return statements, ESM imports/exports,
// TypeScript/JSX, and Python/C/Java transpilation all trace accurately without syntax breaks.

import { javascriptLanguage } from '@codemirror/lang-javascript';
import { transform as sucraseTransform } from 'sucrase';
import { transpileWorkspaceFileToWeb, toJS, transpileTSOrJSX } from './runner';
import { JS_TS_FAMILY_LANGS, PYTHON_FAMILY_LANGS } from './webTranspiler';

const MAX_TRACE_STEPS = 250;

function serializeVal(val, depth = 0) {
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (typeof val === 'string') return val.length > 48 ? `"${val.slice(0, 45)}..."` : JSON.stringify(val);
  if (typeof val === 'number' || typeof val === 'boolean' || typeof val === 'bigint') return String(val);
  if (typeof val === 'function') return `fn ${val.name || 'anonymous'}()`;
  if (val instanceof Set) return `Set(${val.size})`;
  if (val instanceof Map) return `Map(${val.size})`;
  if (depth >= 2) return Array.isArray(val) ? `[Array(${val.length})]` : '{...}';
  if (Array.isArray(val)) {
    const items = val.slice(0, 6).map((x) => serializeVal(x, depth + 1));
    return `[${items.join(', ')}${val.length > 6 ? ', ...' : ''}]`;
  }
  if (typeof val === 'object') {
    const keys = Object.keys(val).slice(0, 5);
    const pairs = keys.map((k) => `${k}: ${serializeVal(val[k], depth + 1)}`);
    return `{ ${pairs.join(', ')}${Object.keys(val).length > 5 ? ', ...' : ''} }`;
  }
  return String(val);
}

function getLineNumberAt(lineStarts, offset) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= offset) lo = mid + 1;
    else hi = mid - 1;
  }
  return Math.max(1, hi + 1);
}

function computeLineStarts(text = '') {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

const RESERVED_GLOBAL_NAMES = new Set([
  'console',
  'document',
  'window',
  'globalThis',
  'self',
  'top',
  'parent',
  'name',
  'status',
  'length',
  'alert',
  '__clTrace',
  'exports',
  'require',
  'module',
]);

function collectAstBindings(tree, code) {
  const names = new Set();
  const cursor = tree.cursor();
  do {
    if (cursor.name === 'VariableDefinition') {
      const id = code.slice(cursor.from, cursor.to).trim();
      if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(id) && !RESERVED_GLOBAL_NAMES.has(id) && !id.startsWith('__cl')) {
        names.add(id);
      }
    }
  } while (cursor.next());
  return Array.from(names);
}

function instrumentWithAst(jsCode = '') {
  const code = String(jsCode || '');
  const tree = javascriptLanguage.parser.parse(code);
  const lineStarts = computeLineStarts(code);
  const varNames = collectAstBindings(tree, code);

  const snapshotExpr =
    varNames.length > 0
      ? `{ ${varNames
          .map(
            (n) =>
              `${n}: (() => { try { return typeof ${n} !== 'undefined' ? ${n} : undefined; } catch { return undefined; } })()`
          )
          .join(', ')} }`
      : '{}';

  const edits = []; // { from, to, insert, priority }
  const seenOffsets = new Set();
  const pushInsert = (offset, text, priority = 0) => {
    const key = `${offset}:${priority}:${text.slice(0, 12)}`;
    if (seenOffsets.has(key)) return;
    seenOffsets.add(key);
    edits.push({ from: offset, to: offset, insert: text, priority });
  };

  const cursor = tree.cursor();
  do {
    const nodeName = cursor.name;
    const node = cursor.node;
    const parentName = node.parent?.name || '';

    if (nodeName === 'VariableDeclaration' || nodeName === 'ExpressionStatement') {
      const slice = code.slice(node.from, node.to).trim();
      if (!slice || slice === ';') continue;

      if (parentName === 'Script' || parentName === 'Block' || parentName === 'SwitchBody') {
        const ln = getLineNumberAt(lineStarts, node.from);
        const needsSemi = !slice.endsWith(';');
        pushInsert(node.to, `${needsSemi ? ';' : ''}__clTrace(${ln}, ${snapshotExpr});`, 1);
      } else if (
        parentName === 'IfStatement' ||
        parentName === 'ForStatement' ||
        parentName === 'ForInStatement' ||
        parentName === 'ForOfStatement' ||
        parentName === 'WhileStatement' ||
        parentName === 'DoStatement'
      ) {
        // Wrap braceless single-statement body cleanly
        const ln = getLineNumberAt(lineStarts, node.from);
        const needsSemi = !slice.endsWith(';');
        edits.push({
          from: node.from,
          to: node.to,
          insert: `{ ${code.slice(node.from, node.to)}${needsSemi ? ';' : ''} __clTrace(${ln}, ${snapshotExpr}); }`,
          priority: 2,
        });
      }
    } else if (nodeName === 'ReturnStatement' || nodeName === 'ThrowStatement') {
      const ln = getLineNumberAt(lineStarts, node.from);
      if (parentName === 'Script' || parentName === 'Block' || parentName === 'SwitchBody') {
        pushInsert(node.from, `__clTrace(${ln}, ${snapshotExpr});`, 0);
      } else if (
        parentName === 'IfStatement' ||
        parentName === 'ForStatement' ||
        parentName === 'WhileStatement'
      ) {
        edits.push({
          from: node.from,
          to: node.to,
          insert: `{ __clTrace(${ln}, ${snapshotExpr}); ${code.slice(node.from, node.to)} }`,
          priority: 2,
        });
      }
    } else if (
      nodeName === 'ForStatement' ||
      nodeName === 'ForInStatement' ||
      nodeName === 'ForOfStatement' ||
      nodeName === 'WhileStatement' ||
      nodeName === 'DoStatement' ||
      nodeName === 'IfStatement'
    ) {
      // Trace entry into any Block child of control/loop statements
      let child = node.firstChild;
      while (child) {
        if (child.name === 'Block') {
          const ln = getLineNumberAt(lineStarts, node.from);
          pushInsert(child.from + 1, `__clTrace(${ln}, ${snapshotExpr});`, 3);
        }
        child = child.nextSibling;
      }
    }
  } while (cursor.next());

  // Apply edits in descending position order so offsets remain exact
  edits.sort((a, b) => {
    if (b.from !== a.from) return b.from - a.from;
    if (b.to !== a.to) return b.to - a.to;
    return b.priority - a.priority;
  });

  // Guard against overlapping edits
  let result = code;
  let lastAppliedFrom = Infinity;
  for (const ed of edits) {
    if (ed.to > lastAppliedFrom) continue;
    result = result.slice(0, ed.from) + ed.insert + result.slice(ed.to);
    lastAppliedFrom = ed.from;
  }
  return result;
}

function stripEsmModuleSyntax(code = '') {
  const src = String(code || '');
  if (!/^\s*(import|export)\b/m.test(src)) return src;
  try {
    const out = sucraseTransform(src, {
      transforms: ['imports'],
    });
    return out.code.replace(/^"use strict";\s*/, '');
  } catch {
    return src
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/^\s*export\s+default\s+/gm, '')
      .replace(/^\s*export\s+/gm, '');
  }
}

function createSafeVirtualDocument(logs) {
  const elements = new Map();
  const makeEl = (selector) => {
    if (elements.has(selector)) return elements.get(selector);
    let _text = '';
    let _html = '';
    const el = {
      style: {},
      classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
      addEventListener: () => {},
      removeEventListener: () => {},
      appendChild: (child) => child,
      setAttribute: () => {},
      getAttribute: () => '',
      value: '',
      get textContent() {
        return _text;
      },
      set textContent(v) {
        _text = String(v ?? '');
        logs.push(`[DOM ${selector}] ${ _text }`);
      },
      get innerText() {
        return _text;
      },
      set innerText(v) {
        _text = String(v ?? '');
        logs.push(`[DOM ${selector}] ${ _text }`);
      },
      get innerHTML() {
        return _html;
      },
      set innerHTML(v) {
        _html = String(v ?? '');
        logs.push(`[DOM ${selector}] innerHTML updated (${_html.length} chars)`);
      },
    };
    elements.set(selector, el);
    return el;
  };

  return {
    getElementById: (id) => makeEl(`#${id}`),
    querySelector: (sel) => makeEl(String(sel || 'el')),
    querySelectorAll: () => [],
    createElement: (tag) => makeEl(`<${tag}>`),
    body: makeEl('body'),
  };
}

export function traceCodeExecution(code = '', lang = 'js', files = {}, locale = 'ar') {
  const isEn = locale === 'en';
  const rawCode = String(code || '');
  const l = String(lang || 'js').toLowerCase();

  if (!rawCode.trim()) {
    return {
      ok: false,
      error: isEn
        ? 'Editor is empty — write some code first to trace execution.'
        : 'المحرر فارغ — اكتب كوداً أولاً لتتبع تنفيذه خطوة بخطوة.',
      steps: [],
      sourceLines: [],
      output: '',
    };
  }

  let jsToTrace = rawCode;
  let transpiledNotice = '';

  if (['css', 'scss', 'less', 'stylus', 'postcss', 'markdown', 'yaml', 'toml', 'sql', 'sqlite', 'postgresql', 'mysql'].includes(l)) {
    return {
      ok: false,
      error: isEn
        ? `${l.toUpperCase()} is declarative/query code without imperative JS steps. Open a JS, TS, Python, C++, Java, or HTML-with-script file to trace step-by-step.`
        : `لغة ${l.toUpperCase()} لغة تنسيق/استعلام ولا تتبع خطوات تنفيذ متغيرات. افتح ملف JS أو TS أو Python أو C++ أو Java لتتبعه خطوة بخطوة.`,
      steps: [],
      sourceLines: rawCode.split('\n'),
      output: '',
    };
  }

  if (['html', 'tailwind', 'bootstrap', 'alpine', 'htmx'].includes(l)) {
    const scripts = Array.from(rawCode.matchAll(/<script\b(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi))
      .map((m) => m[1].trim())
      .filter(Boolean);
    if (scripts.length > 0) {
      jsToTrace = scripts.join('\n\n');
      transpiledNotice = isEn
        ? 'Extracted inline <script> code from HTML for step-by-step tracing.'
        : 'تم استخراج كود JavaScript المضمن داخل HTML لتتبع تنفيذه خطوة بخطوة.';
    } else {
      const linkedJs = Object.entries(files || {}).find(
        ([path, val]) => /\.(js|mjs|ts)$/i.test(path) && typeof val === 'string' && val.trim()
      );
      if (linkedJs) {
        jsToTrace = linkedJs[1];
        transpiledNotice = isEn
          ? `HTML has no inline script — tracing workspace file ${linkedJs[0]}.`
          : `ملف HTML لا يحتوي سكريبتاً مضمناً — جارٍ تتبع ملف ${linkedJs[0]}.`;
      } else {
        return {
          ok: false,
          error: isEn
            ? 'No <script> code found in this HTML file to trace step by step.'
            : 'لا يوجد كود JavaScript داخل ملف HTML هذا لتتبعه خطوة بخطوة.',
          steps: [],
          sourceLines: rawCode.split('\n'),
          output: '',
        };
      }
    }
  } else if (l === 'js') {
    jsToTrace = stripEsmModuleSyntax(rawCode);
  } else if (JS_TS_FAMILY_LANGS.has(l)) {
    try {
      const mode = l === 'jsx' || l === 'preact' ? 'jsx' : l === 'tsx' || l === 'nextjs' ? 'tsx' : 'ts';
      jsToTrace = stripEsmModuleSyntax(transpileTSOrJSX(rawCode, mode));
      transpiledNotice = isEn
        ? `Compiled from ${l.toUpperCase()} to JavaScript for step-by-step tracing.`
        : `تم تحويل الكود من ${l.toUpperCase()} إلى JavaScript لتتبعه خطوة بخطوة.`;
    } catch (e) {
      return {
        ok: false,
        error: e?.message || String(e),
        steps: [],
        sourceLines: rawCode.split('\n'),
        output: '',
      };
    }
  } else if (l === 'c' || l === 'cpp' || l === 'java' || l === 'objcpp' || l === 'cuda') {
    jsToTrace = toJS(rawCode, l === 'java' ? 'java' : 'cpp');
    transpiledNotice = isEn
      ? `Converted from ${l.toUpperCase()} for step-by-step tracing.`
      : `تم تحويل الكود من ${l.toUpperCase()} لتتبع التنفيذ خطوة بخطوة.`;
  } else {
    try {
      const web = transpileWorkspaceFileToWeb({ lang: l, code: rawCode, files, activeFile: `main.${l}`, locale });
      if (web?.js && !web.js.trim().startsWith('// Compiled')) {
        jsToTrace = stripEsmModuleSyntax(web.js);
        transpiledNotice = isEn
          ? `Converted from ${l.toUpperCase()} for step-by-step tracing.`
          : `تم تحويل الكود من ${l.toUpperCase()} لتتبع التنفيذ خطوة بخطوة.`;
      } else if (PYTHON_FAMILY_LANGS.has(l)) {
        transpiledNotice = isEn
          ? 'Could not convert this Python snippet automatically.'
          : 'تعذر تحويل هذا المقطع من Python تلقائياً.';
      }
    } catch {}
  }

  const displayLines = jsToTrace.split('\n');
  const instrumented = instrumentWithAst(jsToTrace);
  const steps = [];
  const logs = [];
  const startTime = Date.now();
  let prevCleanVars = {};

  const __clTrace = (lineNum, varsObj) => {
    if (Date.now() - startTime > 1200) {
      throw new Error(isEn ? 'Execution step timeout (1.2s).' : 'تجاوز التنفيذ الحد الزمني الآمن (حلقات كثيرة).');
    }
    if (steps.length >= MAX_TRACE_STEPS) {
      throw new Error(
        isEn
          ? `Reached trace limit (${MAX_TRACE_STEPS} steps).`
          : `تم الوصول للحد الأقصى للتتبع (${MAX_TRACE_STEPS} خطوة).`
      );
    }
    const cleanVars = {};
    const changedKeys = [];
    for (const [k, v] of Object.entries(varsObj || {})) {
      if (v !== undefined) {
        const serialized = serializeVal(v);
        cleanVars[k] = serialized;
        if (prevCleanVars[k] !== serialized) {
          changedKeys.push(k);
        }
      }
    }
    prevCleanVars = cleanVars;
    steps.push({
      step: steps.length + 1,
      line: lineNum,
      sourceLine: displayLines[lineNum - 1]?.trim() || '',
      vars: cleanVars,
      changedKeys,
      outputSoFar: logs.join('\n'),
    });
  };

  const mockConsole = {
    log: (...args) =>
      logs.push(args.map((a) => (typeof a === 'object' && a !== null ? serializeVal(a) : String(a))).join(' ')),
    info: (...args) => logs.push(args.map(String).join(' ')),
    warn: (...args) => logs.push(`[warn] ${args.map(String).join(' ')}`),
    error: (...args) => logs.push(`[error] ${args.map(String).join(' ')}`),
  };

  const virtualDocument = createSafeVirtualDocument(logs);
  const mockAlert = (msg) => logs.push(`[alert] ${String(msg ?? '')}`);
  const fakeExports = {};
  const fakeModule = { exports: fakeExports };

  let runtimeError = '';
  try {
    const runner = new Function(
      '__clTrace',
      'console',
      'document',
      'alert',
      'exports',
      'module',
      `"use strict";\n${instrumented}`
    );
    runner(__clTrace, mockConsole, virtualDocument, mockAlert, fakeExports, fakeModule);
  } catch (err) {
    runtimeError = err?.message || String(err);
  }

  return {
    ok: !runtimeError || steps.length > 0,
    error: runtimeError,
    transpiledNotice,
    sourceLines: displayLines,
    steps,
    output: logs.join('\n'),
  };
}
