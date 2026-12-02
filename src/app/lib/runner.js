// Code execution engine: Multi-file Web preview with media asset resolution, JS/TS/JSX worker, Pyodide + offline Python, C/C++/Java

import { transform } from 'sucrase';
import { isMediaEntry } from './storage';
import { renderMarkdownToHtml } from './markdownParser';
import { HMR_CLIENT_SCRIPT } from './hmrEngine';
import { resolveWorkspaceRouteTarget } from './simpleBrowser';
import { isAngularComponent } from './frameworkCompilers';
import {
  MINI_FRAMEWORK_RUNTIME,
  MINI_REACT_RUNTIME,
  TAILWIND_RUNTIME_SHIM,
  TAILWIND_SHIM_CSS,
  buildEmptyBodyObserver,
  compileWorkspaceBundle,
  detectJsxOrReact,
  detectTailwindUsage,
  escapeHtml,
  escapeInlineScript,
  isNonAppWorkspaceFile,
  isStyleFile,
  pickScriptEntry,
  preprocessCss,
  transpileClassicScript,
  transpileModuleCode,
} from './previewBundler';
import { injectInfiniteLoopGuards } from './loopGuard';
import { buildImportMapScriptTag, extractExternalSpecifiersFromCode } from './cdnResolver';
import { detectLang, getLangMeta } from './workspaces';
import {
  JS_TS_FAMILY_LANGS,
  PYTHON_FAMILY_LANGS,
  SQL_FAMILY_LANGS,
  buildTranspiledWebPreviewDoc,
  isDeclarativeWebLang,
  isStandaloneTranspilableLang,
  polyglotToStandardJs,
  transpileToWeb,
} from './webTranspiler';

const PRE =
  'let buf="";const __w=(...a)=>{buf+=a.join("")};const __l=(...a)=>{buf+=a.join("")+"\\n"};const console={log:(...a)=>{buf+=a.join(" ")+"\\n"},info:(...a)=>{buf+=a.join(" ")+"\\n"},warn:(...a)=>{buf+="[warn] "+a.join(" ")+"\\n"},error:(...a)=>{buf+="[error] "+a.join(" ")+"\\n"}};';

export function runMain(src, pre = PRE) {
  try {
    const safeSrc = injectInfiniteLoopGuards(src, { maxMs: 2500 });
    return { out: new Function(pre + safeSrc + '\nreturn buf;')() };
  } catch (e) {
    return { err: e.message };
  }
}

export function runWorker(src, ms = 3000, pre = PRE) {
  let safeSrc = src;
  try {
    safeSrc = injectInfiniteLoopGuards(src, { maxMs: Math.max(500, ms - 500) });
  } catch {
    safeSrc = src;
  }
  return new Promise((res) => {
    let w;
    let blobUrl = null;
    const cleanup = () => {
      if (blobUrl) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {}
        blobUrl = null;
      }
    };
    try {
      blobUrl = URL.createObjectURL(
        new Blob([
          `onmessage=()=>{try{postMessage({out:(new Function(${JSON.stringify(pre + safeSrc + '\nreturn buf;')}))()})}catch(e){postMessage({err:e.message})}}`,
        ])
      );
      w = new Worker(blobUrl);
    } catch {
      cleanup();
      return res(runMain(safeSrc, pre));
    }
    const t = setTimeout(() => {
      w.terminate();
      cleanup();
      res({ err: 'الكود يعمل بلا توقف (مهلة 3 ثوانٍ — حلقة لا نهائية؟)' });
    }, ms);
    w.onmessage = (e) => {
      clearTimeout(t);
      w.terminate();
      cleanup();
      res(e.data);
    };
    w.onerror = () => {
      clearTimeout(t);
      w.terminate();
      cleanup();
      res(runMain(src, pre));
    };
    w.postMessage(1);
  });
}

// Built-in Python-to-JS engine (instant offline fallback while Pyodide loads)
const buildPyPre = (files = {}) => {
  const textFiles = {};
  for (const [k, v] of Object.entries(files || {})) {
    if (typeof v === 'string') textFiles[k.replace(/^\/+/, '')] = v;
  }
  return (
    `const __files=${JSON.stringify(textFiles)};` +
    'let buf="";const __r=(x)=>typeof x==="string"?"\'"+x+"\'":__s(x);const __s=(x)=>x===true?"True":x===false?"False":x==null?"None":Array.isArray(x)?"["+x.map(__r).join(", ")+"]":typeof x==="object"?"{"+Object.entries(x).map(([k,v])=>__r(k)+": "+__r(v)).join(", ")+"}":String(x);const print=(...a)=>{buf+=a.map(__s).join(" ")+"\\n"};const __pe=(a,e)=>{buf+=a.map(__s).join(" ")+e};const range=(a,b,c=1)=>{if(b===undefined){b=a;a=0}const o=[];if(c>0)for(let i=a;i<b;i+=c)o.push(i);else for(let i=a;i>b;i+=c)o.push(i);return o};const len=(x)=>x.length;const str=__s;const int=(x)=>Math.trunc(Number(x));const float=Number;const abs=Math.abs;const round=(x,n=0)=>Number(x.toFixed(n));const max=(...a)=>Math.max(...(a.length===1?a[0]:a));const min=(...a)=>Math.min(...(a.length===1?a[0]:a));const sum=(a)=>a.reduce((x,y)=>x+y,0);const sorted=(a)=>[...a].sort((x,y)=>x>y?1:x<y?-1:0);const enumerate=(a)=>[...a].map((x,i)=>[i,x]);const __in=(a,b)=>Array.isArray(b)||typeof b==="string"?b.includes(a):a in b;const __fd=(a,b)=>Math.floor(a/b);const math={...Math,pi:Math.PI};const json={load:(f)=>JSON.parse(typeof f==="string"?f:f.read()),loads:(s)=>JSON.parse(String(s)),dumps:(v)=>JSON.stringify(v)};const open=(path,mode="r")=>{const clean=String(path||"").replace(/^\\.?\\//,"");if(!(clean in __files))throw new Error("FileNotFoundError: "+clean);const txt=__files[clean];return{read:()=>txt,readlines:()=>txt.split(/\\r?\\n/),close:()=>{},__enter__:function(){return this},__exit__:()=>{}}};const input=()=>{throw new Error("input() غير مدعوم في وضع التشغيل غير المتزامن")};'
  );
};

const PYPRE = buildPyPre({});

function tern(e) {
  let d = 0;
  let ifAt = -1;
  let elseAt = -1;
  for (let i = 0; i < e.length; i++) {
    const c = e[i];
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) d--;
    else if (d === 0 && ifAt < 0 && e.startsWith(' if ', i)) ifAt = i;
    else if (d === 0 && ifAt >= 0 && elseAt < 0 && e.startsWith(' else ', i)) elseAt = i;
  }
  if (ifAt >= 0 && elseAt > ifAt) {
    return `(${tern(e.slice(ifAt + 4, elseAt))}) ? (${tern(e.slice(0, ifAt))}) : (${tern(e.slice(elseAt + 6))})`;
  }
  return e.replace(/\(([^()]*)\)/g, (m, g) => '(' + tern(g) + ')');
}

function resolvePythonWorkspaceImports(src, files = {}, visited = new Set()) {
  if (!files || typeof files !== 'object') return src;
  const lines = src.replace(/\r/g, '').split('\n');
  const out = [];
  for (const line of lines) {
    const trimmed = line.trim();
    const fromMatch = trimmed.match(/^from\s+([A-Za-z_][\w.]*)\s+import\s+.+$/);
    const importMatch = trimmed.match(/^import\s+([A-Za-z_][\w.]*)(?:\s+as\s+\w+)?$/);
    const modName = fromMatch?.[1] || importMatch?.[1];
    if (modName) {
      const candidatePath = `${modName.replace(/\./g, '/')}.py`;
      const modSrc = files[candidatePath] ?? files[`./${candidatePath}`];
      if (typeof modSrc === 'string' && !visited.has(candidatePath)) {
        visited.add(candidatePath);
        out.push(resolvePythonWorkspaceImports(modSrc, files, visited));
        continue;
      }
    }
    out.push(line);
  }
  return out.join('\n');
}

function pyToJS(src, files = {}) {
  const mergedSrc = resolvePythonWorkspaceImports(src, files);
  const STR = /([fFrRbB]?(?:"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'))/g;
  const OP = '(?:[\\w.\\u0001\\u0002]+(?:\\([^()]*\\))?|\\([^()]*\\))';
  const O1 = '[\\w.\\u0001\\u0002]+';

  const conv = (e) => {
    const strs = [];
    let t = e.replace(STR, (m) => {
      strs.push(m);
      return '\u0001' + (strs.length - 1) + '\u0002';
    });

    // Basic list comprehensions: [expr for var in iter] or [expr for var in iter if cond]
    t = t.replace(/\[([^\[\]]+?)\s+for\s+([A-Za-z_]\w*)\s+in\s+([^\[\]]+?)(?:\s+if\s+([^\[\]]+?))?\]/g, (_, expr, v, iter, cond) => {
      const iterClean = iter.trim();
      const exprClean = expr.trim();
      return cond
        ? `(${iterClean}).filter((${v}) => (${cond.trim()})).map((${v}) => (${exprClean}))`
        : `(${iterClean}).map((${v}) => (${exprClean}))`;
    });

    t = t
      .replace(/\b(\w+)\s*\*\*\s*([\w.()]+)/g, 'Math.pow($1, $2)')
      .replace(new RegExp(`(${O1})\\s+not\\s+in\\s+(\\[[^\\]]*\\])`, 'g'), '!__in($1, $2)')
      .replace(new RegExp(`(${O1})\\s+in\\s+(\\[[^\\]]*\\])`, 'g'), '__in($1, $2)')
      .replace(new RegExp(`(${O1})\\s+not\\s+in\\s+(${O1})`, 'g'), '!__in($1, $2)')
      .replace(new RegExp(`(${O1})\\s+in\\s+(${O1})`, 'g'), '__in($1, $2)')
      .replace(/\bTrue\b/g, 'true')
      .replace(/\bFalse\b/g, 'false')
      .replace(/\bNone\b/g, 'null')
      .replace(/\bis\s+not\b/g, '!==')
      .replace(/\bis\b/g, '===')
      .replace(/\band\b/g, '&&')
      .replace(/\bor\b/g, '||')
      .replace(/\bnot\b/g, '!')
      .replace(new RegExp(`(${OP})\\s*//\\s*(${OP})`, 'g'), '__fd($1, $2)')
      .replace(/(\u0001\d+\u0002)\s*\*\s*([\w.]+)/g, '$1.repeat($2)')
      .replace(/([\w.]+)\s*\*\s*(\u0001\d+\u0002)/g, '$2.repeat($1)')
      .replace(/(\u0001\d+\u0002)\.join\(([^()]*)\)/g, '$2.join($1)')
      .replace(/\.append\(/g, '.push(')
      .replace(/\.upper\(\)/g, '.toUpperCase()')
      .replace(/\.lower\(\)/g, '.toLowerCase()')
      .replace(/\.strip\(\)/g, '.trim()')
      .replace(/\.startswith\(/g, '.startsWith(')
      .replace(/\.endswith\(/g, '.endsWith(')
      .replace(/\.replace\(/g, '.replaceAll(')
      .replace(/\.sort\(\)/g, '.sort((a,b)=>a>b?1:a<b?-1:0)')
      .replace(/([\w.]+)\.items\(\)/g, 'Object.entries($1)')
      .replace(/([\w.]+)\.keys\(\)/g, 'Object.keys($1)')
      .replace(/([\w.]+)\.values\(\)/g, 'Object.values($1)')
      .replace(/lambda\s*([\w,\s]*):\s*([^,)]+)/g, '(($1) => ($2))');
    t = tern(t);
    return t.replace(/\u0001(\d+)\u0002/g, (m, i) => {
      const x = strs[i];
      if (/^[fF]/.test(x)) {
        return (
          '`' +
          x
            .slice(2, -1)
            .replace(/`/g, '\\`')
            .replace(/\{([^{}:!]+)(?::\.(\d+)f)?\}/g, (mm, ex, n) =>
              n ? '${(' + conv(ex) + ').toFixed(' + n + ')}' : '${__s(' + conv(ex) + ')}'
            ) +
          '`'
        );
      }
      return /^[rRbB]/.test(x) ? x.slice(1) : x;
    });
  };
  const cutComment = (l) => {
    let q = '';
    let i = 0;
    for (; i < l.length; i++) {
      const c = l[i];
      if (q) {
        if (c === '\\') i++;
        else if (c === q) q = '';
      } else if (c === '"' || c === "'") q = c;
      else if (c === '#') break;
    }
    return l.slice(0, i);
  };
  const colon = (t) => {
    let d = 0;
    let q = '';
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '\\') i++;
        else if (c === q) q = '';
      } else if (c === '"' || c === "'") q = c;
      else if ('([{'.includes(c)) d++;
      else if (')]}'.includes(c)) d--;
      else if (c === ':' && d === 0) return i;
    }
    return -1;
  };
  const stmt = (t) => {
    let m;
    if ((m = t.match(/^print\((.*),\s*end\s*=\s*(".*?"|'.*?')\s*\)$/))) return `__pe([${conv(m[1])}], ${m[2]});`;
    if ((m = t.match(/^return\b\s*(.*)$/))) return `return ${m[1] ? conv(m[1]) : ''};`;
    if (t === 'pass') return ';';
    if (t === 'break' || t === 'continue') return t + ';';
    if (/^(import|from|global|nonlocal)\b/.test(t)) return '';
    if ((m = t.match(/^(\w+)\s*\/\/=\s*(.+)$/))) return `${m[1]} = __fd(${m[1]}, ${conv(m[2])});`;
    if ((m = t.match(/^([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*=(?!=)\s*(.+)$/))) {
      return m[1].includes(',') ? `var [${m[1]}] = [${conv(m[2])}];` : `var ${m[1]} = ${conv(m[2])};`;
    }
    return `${conv(t)};`;
  };
  // Strip Python triple-quoted strings cleanly so multi-line docstrings don't break indentation tracking
  const sanitized = mergedSrc
    .replace(/\r/g, '')
    .replace(/\t/g, '    ')
    .replace(/([rRbBfF]?(?:"""[\s\S]*?"""|'''[\s\S]*?'''))/g, (m) => {
      const linesCount = m.split('\n').length;
      return JSON.stringify(m.slice(m.indexOf(m[0] === '"' || m[0] === "'" ? m[0] : m[1]) + 3, -3)) + '\n'.repeat(Math.max(0, linesCount - 1));
    });

  const out = [];
  const stack = [0];
  let open = false;
  for (const raw of sanitized.split('\n')) {
    const ln = cutComment(raw).replace(/\s+$/, '');
    if (!ln.trim()) continue;
    const ind = ln.match(/^ */)[0].length;
    const t = ln.trim();
    if (open) {
      if (ind <= stack[stack.length - 1]) throw new Error('IndentationError: يجب إزاحة السطر بعد النقطتين');
      stack.push(ind);
      open = false;
    }
    while (ind < stack[stack.length - 1]) {
      stack.pop();
      out.push('}');
    }
    if (ind !== stack[stack.length - 1]) throw new Error('IndentationError: إزاحة غير متناسقة');
    const m = t.match(/^(if|elif|else|while|for|def|try|except|finally|with)\b/);
    if (!m) {
      out.push(stmt(t));
      continue;
    }
    const ci = colon(t);
    if (ci < 0) throw new Error('SyntaxError: ينقص : في نهاية السطر');
    const head = t.slice(0, ci).trim();
    const body = t.slice(ci + 1).trim();
    const kw = m[1];
    let js;
    if (kw === 'if') js = `if (${conv(head.slice(2))}) {`;
    else if (kw === 'elif') js = `else if (${conv(head.slice(4))}) {`;
    else if (kw === 'while') js = `while (${conv(head.slice(5))}) {`;
    else if (kw === 'else') js = 'else {';
    else if (kw === 'try') js = 'try {';
    else if (kw === 'finally') js = 'finally {';
    else if (kw === 'except') js = 'catch (__e) {';
    else if (kw === 'with') {
      const wm = head.match(/^with\s+(.+?)(?:\s+as\s+([A-Za-z_]\w*))?$/);
      if (!wm) throw new Error('SyntaxError: صيغة with غير صحيحة');
      const exprJs = conv(wm[1].replace(/\bopen\(([^)]*),\s*encoding\s*=\s*[^,)]+([^)]*)\)/g, 'open($1$2)'));
      js = wm[2] ? `{ var ${wm[2]} = ${exprJs};` : `{ ${exprJs};`;
    } else if (kw === 'def') {
      const d = head.match(/^def\s+(\w+)\s*\((.*)\)(?:\s*->\s*[\s\S]+)?$/);
      if (!d) throw new Error('SyntaxError: تعريف دالة غير صحيح');
      const cleanParams = d[2]
        .split(',')
        .map((p) => p.trim().replace(/\s*:\s*[^=]+/, '').trim())
        .join(', ');
      js = `function ${d[1]}(${cleanParams}) {`;
    } else {
      const f = head.match(/^for\s+(.+?)\s+in\s+(.+)$/);
      if (!f) throw new Error('SyntaxError: حلقة for غير صحيحة');
      js = `for (var ${f[1].includes(',') ? '[' + f[1] + ']' : f[1]} of ${conv(f[2])}) {`;
    }
    if (/^(elif|else|except|finally)$/.test(kw) && out[out.length - 1] === '}') {
      out.pop();
      js = '} ' + js;
    }
    out.push(js);
    if (body) {
      body
        .split(/;\s*/)
        .filter(Boolean)
        .forEach((b) => out.push(stmt(b)));
      out.push('}');
    } else open = true;
  }
  if (open) throw new Error('IndentationError: ينقص محتوى بعد النقطتين');
  while (stack.length > 1) {
    stack.pop();
    out.push('}');
  }
  return out.join('\n');
}

let pyo = null;
let pyLoading = null;
const PYO = [
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  'https://cdn.jsdelivr.net/npm/pyodide@0.26.4/',
  'https://pyodide-cdn2.iodide.io/v0.26.4/full/',
];
const loadScript = (src) =>
  new Promise((res, rej) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = res;
    el.onerror = () => rej(new Error('تعذر تحميل ' + src));
    document.head.appendChild(el);
  });

export function isPyodideReady() {
  return !!pyo;
}

export async function getPy() {
  if (pyo) return pyo;
  pyLoading ||= (async () => {
    let last;
    for (const base of PYO) {
      try {
        if (!window.loadPyodide) await loadScript(base + 'pyodide.js');
        return await window.loadPyodide({ indexURL: base });
      } catch (e) {
        last = e;
      }
    }
    throw last;
  })();
  try {
    pyo = await pyLoading;
  } catch (e) {
    pyLoading = null;
    throw e;
  }
  return pyo;
}

function syncWorkspaceToPyodide(py, files = {}) {
  try {
    for (const [path, content] of Object.entries(files)) {
      if (isMediaEntry(content)) continue;
      if (typeof content !== 'string') continue;
      const parts = path.split('/').filter(Boolean);
      let cur = '';
      for (let i = 0; i < parts.length - 1; i++) {
        cur += '/' + parts[i];
        try {
          py.FS.mkdir(cur);
        } catch {}
      }
      py.FS.writeFile('/' + parts.join('/'), content);
    }
    try {
      py.FS.chdir('/');
    } catch {}
  } catch {}
}

export async function runPy(code, files = {}) {
  if (pyo) {
    try {
      syncWorkspaceToPyodide(pyo, files);
      let o = '';
      let errBuf = '';
      pyo.setStdout({ batched: (x) => (o += x + '\n') });
      pyo.setStderr({ batched: (x) => (errBuf += x + '\n') });
      await pyo.runPythonAsync(code);
      return { out: o, stderr: errBuf.trim() };
    } catch (e) {
      return { err: String(e.message).split('\n').filter(Boolean).slice(-1)[0] };
    }
  }
  if (typeof document !== 'undefined') {
    getPy().catch(() => {});
  }
  let js;
  try {
    js = pyToJS(code, files);
  } catch (e) {
    return { noRun: true, err: e.message };
  }
  return { ...(await runWorker(js, 3000, buildPyPre(files))), internal: true };
}

function stripOuterJavaClass(src) {
  const m = src.match(/public\s+class\s+\w+\s*\{/) || src.match(/class\s+\w+\s*\{/);
  if (!m || m.index === undefined) return src;
  const openIdx = m.index + m[0].length - 1;
  let depth = 1;
  let inStr = '';
  let closeIdx = -1;
  for (let i = openIdx + 1; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = '';
    } else if (ch === '"' || ch === "'") {
      inStr = ch;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        closeIdx = i;
        break;
      }
    }
  }
  if (closeIdx === -1) return src.slice(0, m.index) + src.slice(openIdx + 1);
  return src.slice(0, m.index) + src.slice(openIdx + 1, closeIdx) + src.slice(closeIdx + 1);
}

export function toJS(code, lang) {
  const strs = [];
  let s = code
    .replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, (m) => {
      strs.push(m);
      return `__STR_${strs.length - 1}__`;
    })
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    .replace(/#include.*|using namespace.*|^\s*import .*;|^\s*package .*;/gm, '')
    .replace(/std::/g, '');
  if (lang === 'java') {
    s = stripOuterJavaClass(s).replace(/(public\s+)?static\s+void\s+main\s*\([^)]*\)/, 'function main()');
  } else {
    s = s.replace(/int\s+main\s*\(\s*\)/, 'function main()');
  }
  const T = 'int|long|double|float|bool|boolean|String|string';
  s = s.replace(
    new RegExp(`\\b(?:static\\s+)?(?:${T}|void)\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*\\{`, 'g'),
    (m, n, p) => `function ${n}(${p.replace(new RegExp(`\\b(?:${T})\\s+`, 'g'), '')}) {`
  );
  s = s.replace(new RegExp(`\\b(?:${T}|auto)\\s+(\\w+)\\s*(=|;)`, 'g'), 'let $1 $2');
  s = s.replace(/cout\s*((?:<<[^;]+)+);/g, (m, ch) =>
    `__w(${ch
      .split('<<')
      .slice(1)
      .map((x) => (x.trim() === 'endl' ? '"\\n"' : x.trim()))
      .join(', ')});`
  );
  s = s.replace(/System\.out\.println\(/g, '__l(').replace(/System\.out\.print\(/g, '__w(');
  s = s.replace(/(?<![.\w])(\d+|[A-Za-z_]\w*)\s*\/\s*(\d+|[A-Za-z_]\w*)(?![.\w])/g, (m, a, b) => {
    return /^\d+$/.test(a) || /^\d+$/.test(b) ? `Math.trunc(${a} / ${b})` : `(${a} / ${b})`;
  });
  s = s.replace(/__STR_(\d+)__/g, (_, idx) => strs[Number(idx)] ?? '');
  return /function main\(/.test(s) ? s + '\nmain();' : s;
}

export function transpileTSOrJSX(code, lang) {
  const transforms = lang === 'jsx' ? ['jsx'] : ['typescript', 'jsx'];
  return transform(code, { transforms }).code;
}

// Local JSON validator & formatter runner
export function runJson(code) {
  try {
    const parsed = JSON.parse(code);
    const kind = Array.isArray(parsed)
      ? `Array (${parsed.length} items)`
      : parsed !== null && typeof parsed === 'object'
        ? `Object (${Object.keys(parsed).length} keys)`
        : typeof parsed;
    return { out: `[JSON Valid · ${kind}]\n${JSON.stringify(parsed, null, 2)}` };
  } catch (e) {
    return { err: `صيغة JSON غير صالحة: ${e.message}` };
  }
}

// Lightweight local in-memory SQL engine (offline)
function splitSqlArgs(str) {
  const res = [];
  let cur = '';
  let q = '';
  let depth = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (q) {
      cur += ch;
      if (ch === q && str[i - 1] !== '\\') q = '';
      continue;
    }
    if (ch === "'" || ch === '"') {
      q = ch;
      cur += ch;
      continue;
    }
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      res.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) res.push(cur.trim());
  return res;
}

function parseSqlLiteral(raw) {
  const t = String(raw || '').trim();
  if (/^null$/i.test(t)) return null;
  if (/^true$/i.test(t)) return true;
  if (/^false$/i.test(t)) return false;
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    return t.slice(1, -1).replace(/\\'/g, "'").replace(/''/g, "'");
  }
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  return t;
}

function evalSqlWhere(row, whereClause) {
  if (!whereClause) return true;
  const orParts = whereClause.split(/\s+OR\s+/i);
  return orParts.some((orPart) => {
    const andParts = orPart.split(/\s+AND\s+/i);
    return andParts.every((cond) => {
      const c = cond.trim().replace(/^\(+|\)+$/g, '').trim();
      let m;
      if ((m = c.match(/^(\w+)\s+IS\s+NOT\s+NULL$/i))) return row[m[1]] !== null && row[m[1]] !== undefined;
      if ((m = c.match(/^(\w+)\s+IS\s+NULL$/i))) return row[m[1]] === null || row[m[1]] === undefined;
      if ((m = c.match(/^(\w+)\s+IN\s*\(([^)]+)\)$/i))) {
        const list = splitSqlArgs(m[2]).map(parseSqlLiteral);
        return list.includes(row[m[1]]);
      }
      if ((m = c.match(/^(\w+)\s+LIKE\s+(.+)$/i))) {
        const pat = String(parseSqlLiteral(m[2]) || '');
        const regex = new RegExp('^' + pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
        return regex.test(String(row[m[1]] ?? ''));
      }
      if ((m = c.match(/^(\w+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/))) {
        const lhs = row[m[1]];
        const op = m[2];
        const rhs = parseSqlLiteral(m[3]);
        if (op === '=') return lhs == rhs;
        if (op === '!=' || op === '<>') return lhs != rhs;
        if (op === '>') return Number(lhs) > Number(rhs);
        if (op === '<') return Number(lhs) < Number(rhs);
        if (op === '>=') return Number(lhs) >= Number(rhs);
        if (op === '<=') return Number(lhs) <= Number(rhs);
      }
      return true;
    });
  });
}

function formatSqlTable(columns, rows) {
  if (!rows.length) return `(0 rows)`;
  const cols = columns.length ? columns : Object.keys(rows[0]);
  const widths = cols.map((c) =>
    Math.max(c.length, ...rows.map((r) => String(r[c] ?? 'NULL').length))
  );
  const sep = '+' + widths.map((w) => '-'.repeat(w + 2)).join('+') + '+';
  const fmtRow = (vals) =>
    '| ' + vals.map((v, i) => String(v ?? 'NULL').padEnd(widths[i])).join(' | ') + ' |';
  return [sep, fmtRow(cols), sep, ...rows.map((r) => fmtRow(cols.map((c) => r[c]))), sep, `(${rows.length} rows)`].join('\n');
}

export function runSql(code, files = {}) {
  const tables = {};
  // Seed JSON array files in workspace as virtual tables
  for (const [path, entry] of Object.entries(files)) {
    if (typeof entry === 'string' && /\.json$/i.test(path)) {
      try {
        const data = JSON.parse(entry);
        if (Array.isArray(data) && data.length && typeof data[0] === 'object') {
          const tName = path.split('/').pop().replace(/\.json$/i, '').replace(/[^\w]/g, '_');
          tables[tName] = { columns: Object.keys(data[0]), rows: data.map((r) => ({ ...r })) };
        }
      } catch {}
    }
  }

  // Fallback sample users table if user immediately runs SELECT * FROM users
  const ensureFallbackUsers = () => {
    if (!tables.users) {
      tables.users = {
        columns: ['id', 'username', 'active', 'created_at'],
        rows: [
          { id: 1, username: 'ahmed', active: 1, created_at: '2026-01-10' },
          { id: 2, username: 'sara', active: 1, created_at: '2026-02-14' },
          { id: 3, username: 'omar', active: 0, created_at: '2026-03-01' },
        ],
      };
    }
  };

  // Strip SQL comments outside quotes and split by ;
  let cleaned = '';
  let q = '';
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (q) {
      cleaned += ch;
      if (ch === q && code[i - 1] !== '\\') q = '';
      continue;
    }
    if (ch === "'" || ch === '"') {
      q = ch;
      cleaned += ch;
      continue;
    }
    if (ch === '-' && code[i + 1] === '-') {
      while (i < code.length && code[i] !== '\n') i++;
      cleaned += '\n';
      continue;
    }
    if (ch === '/' && code[i + 1] === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 1;
      continue;
    }
    cleaned += ch;
  }

  const stmts = [];
  let cur = '';
  q = '';
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (q) {
      cur += ch;
      if (ch === q && cleaned[i - 1] !== '\\') q = '';
      continue;
    }
    if (ch === "'" || ch === '"') {
      q = ch;
      cur += ch;
      continue;
    }
    if (ch === ';') {
      if (cur.trim()) stmts.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) stmts.push(cur.trim());

  const out = [];
  try {
    for (const rawStmt of stmts) {
      const stmt = rawStmt.replace(/\s+/g, ' ').trim();
      let m;

      if (/^SHOW\s+TABLES$/i.test(stmt)) {
        const names = Object.keys(tables);
        out.push(formatSqlTable(['table_name'], names.map((n) => ({ table_name: n }))));
        continue;
      }

      if ((m = stmt.match(/^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?[`"']?(\w+)[`"']?$/i))) {
        delete tables[m[1]];
        out.push(`Table '${m[1]}' dropped.`);
        continue;
      }

      if ((m = stmt.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?(\w+)[`"']?\s*\((.+)\)$/i))) {
        const tName = m[1];
        const colDefs = splitSqlArgs(m[2]);
        const columns = colDefs
          .filter((d) => !/^(PRIMARY\s+KEY|FOREIGN\s+KEY|UNIQUE|CHECK|CONSTRAINT)\b/i.test(d))
          .map((d) => d.trim().split(/\s+/)[0].replace(/[`"']/g, ''));
        tables[tName] = { columns, rows: [] };
        out.push(`Table '${tName}' created (${columns.length} columns).`);
        continue;
      }

      if ((m = stmt.match(/^INSERT\s+INTO\s+[`"']?(\w+)[`"']?\s*(?:\(([^)]+)\))?\s*VALUES\s*(.+)$/i))) {
        const tName = m[1];
        const tbl = tables[tName];
        if (!tbl) return { err: `SQL Error: Table '${tName}' does not exist.` };
        const cols = m[2] ? splitSqlArgs(m[2]).map((c) => c.replace(/[`"']/g, '')) : tbl.columns;
        const tuples = [];
        let depth = 0;
        let start = -1;
        let tq = '';
        const valsStr = m[3];
        for (let i = 0; i < valsStr.length; i++) {
          const ch = valsStr[i];
          if (tq) {
            if (ch === tq && valsStr[i - 1] !== '\\') tq = '';
            continue;
          }
          if (ch === "'" || ch === '"') tq = ch;
          else if (ch === '(') {
            if (depth === 0) start = i + 1;
            depth++;
          } else if (ch === ')') {
            depth--;
            if (depth === 0 && start >= 0) {
              tuples.push(valsStr.slice(start, i));
              start = -1;
            }
          }
        }
        for (const tuple of tuples) {
          const vals = splitSqlArgs(tuple).map(parseSqlLiteral);
          const row = {};
          cols.forEach((c, idx) => {
            row[c] = vals[idx] !== undefined ? vals[idx] : null;
          });
          tbl.rows.push(row);
        }
        out.push(`Inserted ${tuples.length} row(s) into '${tName}'.`);
        continue;
      }

      if ((m = stmt.match(/^UPDATE\s+[`"']?(\w+)[`"']?\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i))) {
        const tName = m[1];
        if (tName === 'users') ensureFallbackUsers();
        const tbl = tables[tName];
        if (!tbl) return { err: `SQL Error: Table '${tName}' does not exist.` };
        const sets = splitSqlArgs(m[2]).map((s) => {
          const [col, ...rest] = s.split('=');
          return [col.trim().replace(/[`"']/g, ''), parseSqlLiteral(rest.join('='))];
        });
        let updated = 0;
        for (const r of tbl.rows) {
          if (evalSqlWhere(r, m[3])) {
            for (const [c, v] of sets) r[c] = v;
            updated++;
          }
        }
        out.push(`Updated ${updated} row(s) in '${tName}'.`);
        continue;
      }

      if ((m = stmt.match(/^DELETE\s+FROM\s+[`"']?(\w+)[`"']?(?:\s+WHERE\s+(.+))?$/i))) {
        const tName = m[1];
        if (tName === 'users') ensureFallbackUsers();
        const tbl = tables[tName];
        if (!tbl) return { err: `SQL Error: Table '${tName}' does not exist.` };
        const before = tbl.rows.length;
        tbl.rows = tbl.rows.filter((r) => !evalSqlWhere(r, m[2]));
        out.push(`Deleted ${before - tbl.rows.length} row(s) from '${tName}'.`);
        continue;
      }

      if ((m = stmt.match(/^SELECT\s+(DISTINCT\s+)?(.+?)\s+FROM\s+[`"']?(\w+)[`"']?(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i))) {
        const distinct = !!m[1];
        const selectPart = m[2].trim();
        const tName = m[3];
        if (tName === 'users') ensureFallbackUsers();
        const tbl = tables[tName];
        if (!tbl) return { err: `SQL Error: Table '${tName}' does not exist.` };

        let rows = tbl.rows.filter((r) => evalSqlWhere(r, m[4]));

        if (m[5]) {
          const [ordCol, ordDir] = m[5].trim().split(/\s+/);
          const desc = /^DESC$/i.test(ordDir || '');
          rows = [...rows].sort((a, b) => {
            const va = a[ordCol];
            const vb = b[ordCol];
            if (va === vb) return 0;
            if (va == null) return 1;
            if (vb == null) return -1;
            const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb));
            return desc ? -cmp : cmp;
          });
        }

        const selFields = splitSqlArgs(selectPart);
        const hasAgg = selFields.some((f) => /^(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(f));

        let resultCols = [];
        let resultRows = [];

        if (hasAgg) {
          const aggRow = {};
          for (const f of selFields) {
            const am = f.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*(\*|\w+)\s*\)(?:\s+AS\s+(\w+))?$/i);
            if (!am) continue;
            const fn = am[1].toUpperCase();
            const col = am[2];
            const alias = am[3] || `${fn}(${col})`;
            resultCols.push(alias);
            if (fn === 'COUNT') {
              aggRow[alias] = col === '*' ? rows.length : rows.filter((r) => r[col] !== null && r[col] !== undefined).length;
            } else {
              const nums = rows.map((r) => Number(r[col])).filter((n) => !Number.isNaN(n));
              if (fn === 'SUM') aggRow[alias] = nums.reduce((a, b) => a + b, 0);
              else if (fn === 'AVG') aggRow[alias] = nums.length ? Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)) : null;
              else if (fn === 'MIN') aggRow[alias] = nums.length ? Math.min(...nums) : null;
              else if (fn === 'MAX') aggRow[alias] = nums.length ? Math.max(...nums) : null;
            }
          }
          resultRows = [aggRow];
        } else {
          if (selectPart === '*') {
            resultCols = tbl.columns;
            resultRows = rows.map((r) => ({ ...r }));
          } else {
            const mappings = selFields.map((f) => {
              const asMatch = f.match(/^(\w+)\s+AS\s+(\w+)$/i);
              return asMatch ? [asMatch[1], asMatch[2]] : [f.replace(/[`"']/g, ''), f.replace(/[`"']/g, '')];
            });
            resultCols = mappings.map(([, alias]) => alias);
            resultRows = rows.map((r) => {
              const obj = {};
              for (const [src, alias] of mappings) obj[alias] = r[src];
              return obj;
            });
          }
        }

        if (distinct) {
          const seen = new Set();
          resultRows = resultRows.filter((r) => {
            const key = JSON.stringify(r);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        }

        if (m[6]) {
          resultRows = resultRows.slice(0, Number(m[6]));
        }

        out.push(formatSqlTable(resultCols, resultRows));
        continue;
      }

      return { err: `SQL Syntax Error: Unsupported or invalid statement "${stmt}"` };
    }
    return { out: out.join('\n\n') };
  } catch (e) {
    return { err: `SQL Error: ${e.message}` };
  }
}

// Built-in client-side PHP interpreter (offline WebWorker sandbox)
const PHPPRE =
  'let buf="";const __s=(x)=>x===true?"1":x===false?"":x==null?"":Array.isArray(x)||typeof x==="object"?JSON.stringify(x):String(x);const __echo=(...a)=>{buf+=a.map(__s).join("")};const print_r=(x)=>{buf+=JSON.stringify(x,null,2)+"\\n"};const var_dump=(x)=>{buf+=typeof x+"("+__s(x)+")\\n"};const count=(x)=>Array.isArray(x)?x.length:x&&typeof x==="object"?Object.keys(x).length:0;const strlen=(s)=>String(s).length;const strtoupper=(s)=>String(s).toUpperCase();const strtolower=(s)=>String(s).toLowerCase();const trim=(s)=>String(s).trim();const implode=(sep,arr)=>Array.isArray(arr)?arr.join(sep):Object.values(arr||{}).join(sep);const explode=(sep,s)=>String(s).split(sep);const array_push=(a,...v)=>{a.push(...v);return a.length};const array_map=(fn,a)=>a.map(fn);const array_filter=(a,fn)=>a.filter(fn||Boolean);const array_keys=(a)=>Object.keys(a||{});const array_values=(a)=>Object.values(a||{});const in_array=(v,a)=>Array.isArray(a)?a.includes(v):Object.values(a||{}).includes(v);const json_encode=(v)=>JSON.stringify(v);const json_decode=(s,assoc)=>JSON.parse(s);const range=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(i);return o};const round=Math.round;const abs=Math.abs;const max=Math.max;const min=Math.min;const is_array=(x)=>Array.isArray(x)||(x!==null&&typeof x==="object");const is_string=(x)=>typeof x==="string";const is_numeric=(x)=>!isNaN(Number(x));const isset=(...a)=>a.every((x)=>x!==undefined&&x!==null);const empty=(x)=>!x||(Array.isArray(x)&&x.length===0);const __entries=(x)=>Array.isArray(x)?x.map((v,i)=>[i,v]):Object.entries(x||{});const __vals=(x)=>Array.isArray(x)?x:Object.values(x||{});';

function phpToJS(code) {
  let src = code
    .replace(/<\?php\s*/gi, '')
    .replace(/<\?=\s*/g, 'echo ')
    .replace(/\?>/g, '');

  // Extract string literals & comments first so transforms don't corrupt text
  const tokens = [];
  let out = '';
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (ch === '#') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      let s = q;
      i++;
      while (i < src.length) {
        const c = src[i];
        s += c;
        if (c === '\\' && i + 1 < src.length) {
          i++;
          s += src[i];
        } else if (c === q) {
          i++;
          break;
        }
        i++;
      }
      if (q === '"') {
        const body = s.slice(1, -1);
        const hasInterpolation = /\{\$(\w+(?:\[[^\]]+\])?)\}|(?<!\\)\$(\w+)/.test(body);
        if (hasInterpolation) {
          const inner = body
            .replace(/`/g, '\\`')
            .replace(/\{\$(\w+(?:\[[^\]]+\])?)\}|(?<!\\)\$(\w+)/g, (_, braced, simple) => '${$' + (braced || simple) + '}');
          tokens.push('`' + inner + '`');
        } else {
          tokens.push(s.replace(/\r/g, '').replace(/\n/g, '\\n'));
        }
      } else {
        tokens.push(s.replace(/\r/g, '').replace(/\n/g, '\\n'));
      }
      out += `\u0001${tokens.length - 1}\u0002`;
      continue;
    }
    out += ch;
    i++;
  }

  // Convert PHP array(...) and associative [...] syntax
  out = out.replace(/\barray\s*\(/g, '[').replace(/\belseif\b/g, 'else if');

  // Convert [k => v, ...] to {k: v, ...}
  out = out.replace(/\[([^\[\]]*=>[^\[\]]*)\]/g, (_, body) => {
    return '{' + body.replace(/=>/g, ':') + '}';
  });
  // Second pass for nested associative arrays
  out = out.replace(/\[([^\[\]]*=>[^\[\]]*)\]/g, (_, body) => {
    return '{' + body.replace(/=>/g, ':') + '}';
  });

  // Convert foreach ($arr as $k => $v) and foreach ($arr as $v)
  out = out
    .replace(/foreach\s*\(\s*([^)]+?)\s+as\s+(\$\w+)\s*=>\s*(\$\w+)\s*\)/g, 'for (let [$2, $3] of __entries($1))')
    .replace(/foreach\s*\(\s*([^)]+?)\s+as\s+(\$\w+)\s*\)/g, 'for (let $2 of __vals($1))');

  // Convert .= and string concatenation . outside decimal numbers and object property access
  out = out
    .replace(/\.=/g, '+=')
    .replace(/->/g, '.')
    .replace(/\s+\.\s+/g, ' + ')
    .replace(/(\u0002|\))\s*\.\s*/g, '$1 + ')
    .replace(/\s*\.\s*(\u0001|\(|\$\w+)/g, ' + $1');

  // Convert echo / print statements
  out = out
    .replace(/\becho\s+([^;]+);/g, '__echo($1);')
    .replace(/\bprint\s+([^;]+);/g, '__echo($1);');

  // Restore string literals
  return out.replace(/\u0001(\d+)\u0002/g, (_, idx) => tokens[Number(idx)]);
}

export async function runPhp(code) {
  try {
    const js = phpToJS(code);
    return await runWorker(js, 3000, PHPPRE);
  } catch (e) {
    return { err: `PHP Error: ${e.message}` };
  }
}

export function transpileWorkspaceFileToWeb({ lang, code, files = {}, activeFile = '', locale = 'ar' } = {}) {
  const detectedLang = lang || detectLang(activeFile);
  return transpileToWeb({
    lang: detectedLang,
    code,
    files,
    activeFile,
    locale,
    helpers: { py2js: pyToJS, phpToJS, toJS, runSql },
  });
}

export async function runCode(lang, code, files = {}, locale = 'ar') {
  const customMeta = getLangMeta(lang);
  if (customMeta?.isCustom) {
    if (customMeta.runMode === 'js') return runWorker(code);
    if (customMeta.runMode === 'python') return runPy(code, files);
    if (customMeta.runMode === 'web') return { out: code };
    return {
      noRun: true,
      err:
        locale === 'en'
          ? `Custom language "${customMeta.label}" is configured as editor/reference-only.`
          : `اللغة المخصصة "${customMeta.label}" مضبوطة للكتابة والمرجع فقط بدون تشغيل مباشر.`,
    };
  }
  if (PYTHON_FAMILY_LANGS.has(lang)) return runPy(code, files);
  if (['json', 'json5', 'jsonc', 'jsonld', 'jupyter'].includes(lang)) return runJson(code);
  if (SQL_FAMILY_LANGS.has(lang)) return runSql(code, files);
  if (lang === 'php') return runPhp(code);
  if (JS_TS_FAMILY_LANGS.has(lang)) {
    if (lang === 'js') return runWorker(code);
    try {
      const mode =
        lang === 'jsx' || lang === 'preact' || lang === 'express' || lang === 'threejs'
          ? 'jsx'
          : lang === 'tsx' || lang === 'nextjs' || lang === 'solid' || lang === 'qwik' || lang === 'remix' || lang === 'reactnative'
            ? 'tsx'
            : 'ts';
      const js = transpileTSOrJSX(code, mode);
      return await runWorker(js);
    } catch (e) {
      return { err: e.message };
    }
  }
  if (lang === 'c' || lang === 'cpp' || lang === 'java' || lang === 'objcpp' || lang === 'cuda') {
    return runWorker(toJS(code, lang === 'java' ? 'java' : 'cpp'));
  }
  if (isStandaloneTranspilableLang(lang)) {
    if (isDeclarativeWebLang(lang)) {
      const web = transpileToWeb({ lang, code, files, activeFile: `main.${lang}`, locale, helpers: { py2js: pyToJS, phpToJS, toJS, runSql } });
      return { out: `[${lang.toUpperCase()} → HTML/CSS/JS]\n${web.html}` };
    }
    const js = polyglotToStandardJs(lang, code, files, { py2js: pyToJS, phpToJS, toJS });
    return await runWorker(js);
  }
  return {
    noRun: true,
    err:
      locale === 'en'
        ? 'Direct browser execution is not available for this language; use the editor for coding and formatting.'
        : 'التشغيل المباشر في المتصفح غير متاح لهذه اللغة؛ استخدم المحرر للكتابة والتنسيق.',
  };
}

export const CONSOLE_BRIDGE = `<script>(()=>{
  const post=(cl,payload)=>{try{parent.postMessage({cl,...payload},'*')}catch(e){}};
  const fmt=(a)=>a.map((x)=>{if(x instanceof Error)return x.stack||x.message;if(typeof x==='object'&&x!==null){try{return JSON.stringify(x,null,2)}catch(e){}}return String(x)}).join(' ');
  window.__codelabLogs=[];
  const pushLog=(level,m)=>{window.__codelabLogs.push({level,m});if(window.__codelabLogs.length>200)window.__codelabLogs.shift();};
  console.log=(...a)=>{const m=fmt(a);pushLog('log',m);post('log',{level:'log',m})};
  console.info=(...a)=>{const m=fmt(a);pushLog('info',m);post('log',{level:'info',m})};
  console.warn=(...a)=>{const m=fmt(a);pushLog('warn',m);post('log',{level:'warn',m})};
  console.error=(...a)=>{const m=fmt(a);pushLog('error',m);post('log',{level:'error',m})};
  console.clear=()=>{window.__codelabLogs=[];post('clear',{})};
  window.onerror=(m,u,l,c)=>{pushLog('error',String(m));post('err',{m:String(m),l:l||0,c:c||0})};
  window.onunhandledrejection=(e)=>{const msg='Unhandled Promise: '+String(e.reason);pushLog('error',msg);post('err',{m:msg,l:0,c:0})};
  const makeMemStorage=()=>{const s=new Map();return{getItem:(k)=>s.has(String(k))?s.get(String(k)):null,setItem:(k,v)=>s.set(String(k),String(v)),removeItem:(k)=>s.delete(String(k)),clear:()=>s.clear(),key:(i)=>Array.from(s.keys())[i]??null,get length(){return s.size}}};
  try{const _t=window.localStorage;void _t.length}catch{try{Object.defineProperty(window,'localStorage',{value:makeMemStorage(),configurable:true})}catch{}}
  try{const _s=window.sessionStorage;void _s.length}catch{try{Object.defineProperty(window,'sessionStorage',{value:makeMemStorage(),configurable:true})}catch{}}
  try{
    const origPush=history.pushState.bind(history);
    const origReplace=history.replaceState.bind(history);
    history.pushState=(...a)=>{try{return origPush(...a)}catch{}};
    history.replaceState=(...a)=>{try{return origReplace(...a)}catch{}};
  }catch{}
})();<\/script>`;

const LOCAL_LOG_BUFFER = `<script>(()=>{
  const fmt=(a)=>a.map((x)=>{if(x instanceof Error)return x.stack||x.message;if(typeof x==='object'&&x!==null){try{return JSON.stringify(x,null,2)}catch(e){}}return String(x)}).join(' ');
  window.__codelabLogs=window.__codelabLogs||[];
  const pushLog=(level,m)=>{window.__codelabLogs.push({level,m});if(window.__codelabLogs.length>200)window.__codelabLogs.shift();};
  const orig={log:console.log,info:console.info,warn:console.warn,error:console.error};
  console.log=(...a)=>{pushLog('log',fmt(a));orig.log.apply(console,a)};
  console.info=(...a)=>{pushLog('info',fmt(a));orig.info.apply(console,a)};
  console.warn=(...a)=>{pushLog('warn',fmt(a));orig.warn.apply(console,a)};
  console.error=(...a)=>{pushLog('error',fmt(a));orig.error.apply(console,a)};
  window.addEventListener('error',(e)=>{pushLog('error',String(e.message||'Error'))});
  window.addEventListener('unhandledrejection',(e)=>{pushLog('error','Unhandled Promise: '+String(e.reason))});
})();<\/script>`;

export function detectHtmlResponse(text = '') {
  const s = String(text || '').trim();
  if (!s) return false;
  if (/^(?:<!doctype\s+html|<html\b|<head\b|<body\b|<main\b|<section\b|<article\b|<header\b|<footer\b|<nav\b|<div\b|<table\b|<form\b|<h[1-6]\b|<p\b|<ul\b|<ol\b|<svg\b|<style\b)/i.test(s)) {
    return true;
  }
  return /<\/(?:html|body|div|p|h[1-6]|table|ul|ol|section|main|form|button|span|a)>/i.test(s);
}

export function resolvePreviewTarget(files, activeFile = '', routePath = '/') {
  const safeFiles = files && typeof files === 'object' ? files : {};
  if (routePath && routePath !== '/') {
    const routeInfo = resolveWorkspaceRouteTarget(safeFiles, routePath, activeFile);
    if (routeInfo.matchedFile) return routeInfo.matchedFile;
    if (routeInfo.notFound) return routeInfo.route;
  }
  const activeExt = (activeFile || '').split('.').pop()?.toLowerCase() || '';
  const activeEntry = safeFiles[activeFile];
  if (isMediaEntry(activeEntry)) return activeFile;
  if (activeExt === 'svg' || activeExt === 'md' || activeExt === 'markdown') return activeFile;
  if (
    activeExt === 'vue' ||
    activeExt === 'svelte' ||
    (typeof activeEntry === 'string' && isAngularComponent(activeEntry, activeFile))
  ) {
    return activeFile;
  }
  const activeLang = detectLang(activeFile);
  if (isStandaloneTranspilableLang(activeLang) && typeof activeEntry === 'string') {
    return activeFile;
  }
  const htmlPath =
    activeExt === 'html' || activeExt === 'htm'
      ? activeFile
      : safeFiles['index.html'] !== undefined
        ? 'index.html'
        : Object.keys(safeFiles).find((k) => /^index\.html?$/i.test(k.split('/').pop())) ||
          Object.keys(safeFiles).find((k) => /\.(html|htm)$/i.test(k));
  if (htmlPath) return htmlPath;
  const scriptEntry = pickScriptEntry(safeFiles, activeFile);
  if (scriptEntry) return scriptEntry;
  return activeFile;
}

// Resolve local CSS, JS/TS/JSX/TSX/Vue/Svelte, Markdown, PHP/Python HTML, and Media assets against workspace files
export function buildWebPreviewDoc(files, activeFile = '', injectBridge = true, locale = 'ar', options = {}) {
  try {
    const dir = locale === 'en' ? 'ltr' : 'rtl';
    const isEn = locale === 'en';
    const safeFiles = files && typeof files === 'object' ? files : {};
    const hmrClient = injectBridge ? HMR_CLIENT_SCRIPT : '';
    const bridge = injectBridge ? CONSOLE_BRIDGE : LOCAL_LOG_BUFFER;
    const baseTag = options?.baseHref ? `<base href="${escapeHtml(options.baseHref)}">` : '';

    // Simple Browser explicit route resolution
    let effectiveActiveFile = activeFile;
    let currentRoute = options?.route || '/';
    if (options?.route && options.route !== '/') {
      const routeInfo = resolveWorkspaceRouteTarget(safeFiles, options.route, activeFile);
      currentRoute = routeInfo.route;
      if (routeInfo.notFound) {
        const title404 = isEn ? 'Route Not Found' : 'المسار غير موجود';
        const desc404 = isEn
          ? `No page or file matched "${routeInfo.route}" in this workspace.`
          : `لم يتم العثور على صفحة أو ملف يطابق المسار "${routeInfo.route}".`;
        const availLabel = isEn ? 'Available Workspace Routes:' : 'المسارات المتاحة في المشروع:';
        const linksHtml = routeInfo.availableRoutes
          .map((r) => `<li><a href="${escapeHtml(r)}">${escapeHtml(r)}</a></li>`)
          .join('');
        return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8">${bridge}${hmrClient}<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0}.card{max-width:480px;width:100%;background:#1e293b;border:1px solid #334155;border-radius:12px;padding:22px}.badge{display:inline-block;font-family:monospace;font-size:12px;padding:3px 10px;border-radius:6px;background:rgba(244,63,94,.16);color:#fda4af;margin-bottom:10px}h2{margin:0 0 8px;font-size:18px;color:#f8fafc}p{margin:0 0 16px;font-size:13px;color:#94a3b8;line-height:1.6}ul{margin:8px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}a{display:block;padding:8px 12px;border-radius:8px;background:#0f172a;border:1px solid #334155;color:#38bdf8;font-family:monospace;font-size:12.5px;text-decoration:none}a:hover{border-color:#38bdf8;background:#082f49}</style></head><body><div class="card"><span class="badge">404 · ${escapeHtml(routeInfo.route)}</span><h2>${title404}</h2><p>${escapeHtml(desc404)}</p><strong>${availLabel}</strong><ul dir="ltr">${linksHtml}</ul></div></body></html>`;
      }
      if (routeInfo.matchedFile) {
        effectiveActiveFile = routeInfo.matchedFile;
      }
    }

    const routeScript = `<script>window.__codelabRoute=${JSON.stringify(currentRoute)};<\/script>`;

    const resolveEntry = (refPath) => {
      if (!refPath || /^(https?:|data:|blob:|mailto:|#)/i.test(refPath)) return null;
      const clean = refPath.split('?')[0].split('#')[0].replace(/^\.\//, '').replace(/^\//, '');
      if (safeFiles[clean] !== undefined) return { path: clean, entry: safeFiles[clean] };
      const match = Object.keys(safeFiles).find((k) => k === clean || k.endsWith('/' + clean));
      return match ? { path: match, entry: safeFiles[match] } : null;
    };

    const resolveMediaUrl = (refPath) => {
      const found = resolveEntry(refPath);
      if (!found) return null;
      if (isMediaEntry(found.entry)) return found.entry.dataUrl;
      if (/\.svg$/i.test(found.path) && typeof found.entry === 'string') {
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(found.entry)}`;
      }
      return null;
    };

    const resolveCssUrls = (cssText) =>
      String(cssText || '').replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, q, ref) => {
        const url = resolveMediaUrl(ref);
        return url ? `url("${url}")` : full;
      });

    const activeExt = (effectiveActiveFile || '').split('.').pop()?.toLowerCase() || '';
    const activeEntry = safeFiles[effectiveActiveFile];

    // Direct preview when viewing a media file or SVG
    if (isMediaEntry(activeEntry)) {
      const kind = activeEntry.mime?.split('/')[0];
      const body =
        kind === 'image'
          ? `<img src="${activeEntry.dataUrl}" alt="${escapeHtml(effectiveActiveFile)}" style="max-width:100%;max-height:90vh;border-radius:8px;object-fit:contain;" />`
          : kind === 'video'
            ? `<video src="${activeEntry.dataUrl}" controls style="max-width:100%;max-height:90vh;border-radius:8px;"></video>`
            : `<audio src="${activeEntry.dataUrl}" controls style="width:100%;max-width:460px;"></audio>`;
      return `<!DOCTYPE html><html><head>${hmrClient}</head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#090d16;padding:24px;">${body}</body></html>`;
    }

    if (activeExt === 'svg' && typeof activeEntry === 'string') {
      return `<!DOCTYPE html><html><head>${hmrClient}</head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#090d16;padding:24px;">${activeEntry}</body></html>`;
    }

    // Rich Markdown-to-HTML background parser preview
    if ((activeExt === 'md' || activeExt === 'markdown') && typeof activeEntry === 'string') {
      const renderedMd = renderMarkdownToHtml(activeEntry, { resolveMediaUrl });
      const mdCss = `body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:0 auto;padding:28px 24px 48px;line-height:1.75;color:#0f172a;background:#ffffff}
h1,h2,h3,h4{margin-top:1.35em;margin-bottom:.5em;line-height:1.3;color:#0f172a}
h1{font-size:1.85rem;border-bottom:1px solid #e2e8f0;padding-bottom:.3em}
h2{font-size:1.45rem;border-bottom:1px solid #f1f5f9;padding-bottom:.25em}
p{margin:0 0 1em}
a{color:#0284c7;text-decoration:none}a:hover{text-decoration:underline}
code{background:#f1f5f9;color:#0f172a;padding:2px 6px;border-radius:4px;font-family:ui-monospace,monospace;font-size:.9em}
.md-code-block{margin:1.1em 0;border-radius:8px;overflow:hidden;border:1px solid #1e293b;background:#0f172a}
.md-code-lang{padding:4px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#94a3b8;background:#1e293b;border-bottom:1px solid #334155;text-transform:uppercase}
.md-code-block pre{margin:0;padding:14px;overflow:auto;color:#e2e8f0;font-family:ui-monospace,monospace;font-size:13px;line-height:1.55}
.md-code-block pre code{background:transparent;color:inherit;padding:0}
blockquote{margin:1em 0;padding:8px 16px;border-inline-start:4px solid #0ea5e9;background:#f8fafc;color:#334155;border-radius:4px}
blockquote p:last-child{margin-bottom:0}
ul,ol{padding-inline-start:24px;margin:0 0 1em}
li{margin:.25em 0}
li.md-task{list-style:none;margin-inline-start:-20px;display:flex;align-items:center;gap:8px}
.md-table-wrap{overflow:auto;margin:1.1em 0}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{border:1px solid #cbd5e1;padding:8px 12px}
th{background:#f1f5f9;font-weight:600}
img{max-width:100%;border-radius:8px;margin:.5em 0}
hr{border:0;border-top:1px solid #e2e8f0;margin:1.5em 0}`;
      return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8"><title>${escapeHtml(effectiveActiveFile)}</title>${bridge}${hmrClient}${routeScript}<style data-file="${escapeHtml(effectiveActiveFile)}">${mdCss}</style></head><body><article class="md-body">${renderedMd}</article></body></html>`;
    }

    // Explicit framework single-file entry (.vue / .svelte / Angular @Component) bypasses unrelated HTML siblings
    const isDirectFrameworkComponent =
      activeExt === 'vue' ||
      activeExt === 'svelte' ||
      (typeof activeEntry === 'string' && isAngularComponent(activeEntry, effectiveActiveFile));

    // Live execution output preview for backend/non-browser languages (HTML responses or runtime errors)
    const activeLangEarly = detectLang(effectiveActiveFile);
    if (
      options?.execResult &&
      !JS_TS_FAMILY_LANGS.has(activeLangEarly) &&
      !['vue', 'nuxt', 'svelte', 'sveltekit'].includes(activeLangEarly) &&
      !['js', 'ts', 'jsx', 'tsx', 'vue', 'svelte'].includes(activeExt)
    ) {
      const exec = options.execResult;
      const isErr = Boolean(exec.err);
      const rawOut = String(exec.out || '');
      const styleTagsForExec = Object.entries(safeFiles)
        .filter(([p, v]) => isStyleFile(p) && typeof v === 'string' && !isNonAppWorkspaceFile(p))
        .map(([p, v]) => `<style data-file="${escapeHtml(p)}">\n${resolveCssUrls(preprocessCss(v, p))}\n</style>`)
        .join('\n');
      if (!isErr && detectHtmlResponse(rawOut)) {
        const headInj = `${baseTag}${bridge}${hmrClient}${routeScript}${styleTagsForExec}`;
        if (/<html\b/i.test(rawOut) || /<!doctype\b/i.test(rawOut)) {
          if (/<head[^>]*>/i.test(rawOut)) return rawOut.replace(/<head[^>]*>/i, (m) => `${m}\n${headInj}`);
          if (/<html[^>]*>/i.test(rawOut)) return rawOut.replace(/<html[^>]*>/i, (m) => `${m}\n<head>${headInj}</head>`);
          return `<head>${headInj}</head>${rawOut}`;
        }
        return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8"><title>${escapeHtml(effectiveActiveFile)}</title>${headInj}<style>body{margin:0;padding:24px;font-family:system-ui,-apple-system,sans-serif;background:#ffffff;color:#0f172a;line-height:1.6}</style></head><body>${rawOut}</body></html>`;
      }

      if (isErr || !isDeclarativeWebLang(activeLangEarly)) {
        const badge = isErr
          ? isEn ? 'Execution Error' : 'خطأ في التنفيذ'
          : isEn ? 'Live Execution Output' : 'مخرجات التشغيل الحية';
        const outText = isErr
          ? String(exec.err)
          : rawOut.trimEnd() || (isEn ? '(Finished with no output)' : '(اكتمل التنفيذ بدون مخرجات)');
        return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8">${bridge}${hmrClient}${routeScript}<style>body{margin:0;padding:20px;font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0}.card{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:16px}.head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.tag{font-size:12px;padding:3px 10px;border-radius:999px;background:${isErr ? '#7f1d1d' : '#064e3b'};color:${isErr ? '#fecaca' : '#6ee7b7'}}pre{margin:0;padding:14px;border-radius:8px;background:#020617;border:1px solid #334155;font-family:ui-monospace,monospace;font-size:12.5px;line-height:1.6;overflow:auto;white-space:pre-wrap;color:${isErr ? '#fca5a5' : '#4ade80'}}</style></head><body><div class="card"><div class="head"><strong>${escapeHtml(effectiveActiveFile)}</strong><span class="tag">${escapeHtml(badge)}</span></div><pre dir="ltr">${escapeHtml(outText)}</pre></div></body></html>`;
      }
    }

    // Automatically translate any standalone non-web language (Python, PHP, Rust, Go, C++, Java, C#, SQL, XML, YAML, LaTeX, etc.) to standard Web (HTML/CSS/JS)
    const activeLang = detectLang(effectiveActiveFile);
    if (typeof activeEntry === 'string' && isStandaloneTranspilableLang(activeLang)) {
      return buildTranspiledWebPreviewDoc({
        lang: activeLang,
        code: activeEntry,
        files: safeFiles,
        activeFile: effectiveActiveFile,
        injectBridge,
        locale,
        options,
        helpers: { py2js: pyToJS, phpToJS, toJS, runSql, bridge, routeScript },
      });
    }

    const isExplicitHtmlRoute = options?.route && options.route !== '/' && (activeExt === 'html' || activeExt === 'htm');
    const htmlPath = isDirectFrameworkComponent
      ? null
      : activeExt === 'html' || activeExt === 'htm' || isExplicitHtmlRoute
        ? effectiveActiveFile
        : options?.route && options.route !== '/' && effectiveActiveFile !== activeFile
          ? null
          : safeFiles['index.html'] !== undefined
            ? 'index.html'
            : Object.keys(safeFiles).find((k) => /^index\.html?$/i.test(k.split('/').pop())) ||
              Object.keys(safeFiles).find((k) => /\.(html|htm)$/i.test(k));

    const hasTailwind = detectTailwindUsage(safeFiles);
    const tailwindCssTag = hasTailwind ? `<style data-codelab-tw="true">${TAILWIND_SHIM_CSS}</style>` : '';

    // No HTML file in workspace (or navigating to a specific non-HTML route): bundle frameworks/scripts/backend outputs directly
    if (!htmlPath) {
      const scriptEntry = pickScriptEntry(safeFiles, effectiveActiveFile);
      const emptyObserver = buildEmptyBodyObserver(scriptEntry || effectiveActiveFile || 'workspace', locale);

      // Collect workspace stylesheets with data-file attributes so HMR can patch each stylesheet cleanly in-place
      const styleEntries = Object.entries(safeFiles).filter(
        ([p, v]) => isStyleFile(p) && typeof v === 'string' && !isNonAppWorkspaceFile(p)
      );
      const workspaceStyleTags = styleEntries
        .map(([p, v]) => `<style data-file="${escapeHtml(p)}">\n${resolveCssUrls(preprocessCss(v, p))}\n</style>`)
        .join('\n');
      const workspaceStyles = styleEntries
        .map(([p, v]) => `/* ${p} */\n${resolveCssUrls(preprocessCss(v, p))}`)
        .join('\n');

      // Pure CSS/SCSS preview when no JS/TS/JSX/TSX/Vue/Svelte entry is active or present
      if (isStyleFile(effectiveActiveFile) && typeof activeEntry === 'string' && !scriptEntry) {
        const cssOnlyTags = workspaceStyleTags || `<style data-file="${escapeHtml(effectiveActiveFile)}">${resolveCssUrls(preprocessCss(activeEntry, effectiveActiveFile))}</style>`;
        const hTitle = isEn ? 'Live CSS Preview' : 'معاينة تنسيقات CSS الحية';
        const hSub = isEn
          ? 'All rules targeting body, headings, buttons, inputs, and .card update here in real time.'
          : 'تُطبّق قواعد CSS على العناصر هنا مباشرةً دون الحاجة إلى ملف HTML.';
        const btnA = isEn ? 'Primary Button' : 'زر أساسي';
        const btnB = isEn ? 'Secondary' : 'زر ثانوي';
        return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8">${bridge}${hmrClient}${routeScript}<style>body{font-family:system-ui,sans-serif;margin:0;padding:24px;background:#f8fafc;color:#0f172a}.card{max-width:520px;margin:0 auto;padding:24px;border-radius:12px;background:#fff;border:1px solid #e2e8f0;box-shadow:0 6px 20px rgba(15,23,42,.08)}.actions{display:flex;gap:10px;margin-top:16px}button{padding:9px 16px;border-radius:8px;border:0;background:#0ea5e9;color:#fff;font-weight:600;cursor:pointer}button.secondary{background:#e2e8f0;color:#0f172a}</style>${cssOnlyTags}</head><body><main class="card container"><h1>${hTitle}</h1><p>${hSub}</p><div class="actions"><button class="btn">${btnA}</button><button class="btn secondary">${btnB}</button></div></main></body></html>`;
      }

      // JSON structured preview when no JS/React/Vue/Svelte app exists
      if (activeExt === 'json' && typeof activeEntry === 'string' && !scriptEntry) {
        let badge = isEn ? 'Valid JSON' : 'JSON صالح';
        let bodyText = activeEntry;
        let isErr = false;
        try {
          const parsed = JSON.parse(activeEntry);
          bodyText = JSON.stringify(parsed, null, 2);
        } catch (e) {
          isErr = true;
          badge = isEn ? `Invalid JSON: ${e.message}` : `خطأ JSON: ${e.message}`;
        }
        return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8">${bridge}${hmrClient}${routeScript}<style>body{margin:0;padding:20px;font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0}.head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.tag{font-size:12px;padding:3px 10px;border-radius:999px;background:${isErr ? '#7f1d1d' : '#064e3b'};color:${isErr ? '#fecaca' : '#6ee7b7'}}pre{margin:0;padding:16px;border-radius:10px;background:#020617;border:1px solid #334155;overflow:auto;font-family:ui-monospace,monospace;font-size:12.5px;line-height:1.6}</style></head><body><div class="head"><strong>${escapeHtml(effectiveActiveFile)}</strong><span class="tag">${escapeHtml(badge)}</span></div><pre dir="ltr">${escapeHtml(bodyText)}</pre></body></html>`;
      }

      // React / Vue / Svelte / Angular / JS / TS multi-file app preview without an HTML file
      if (scriptEntry) {
        const { runtimeScript, preludeScript, extraCss, usesFrameworkRuntime, externalPackages } = compileWorkspaceBundle(
          safeFiles,
          scriptEntry,
          resolveMediaUrl,
          resolveCssUrls,
          { includeSiblingGlobals: true }
        );
        const needsReact =
          /\.(jsx|tsx)$/i.test(scriptEntry) ||
          Object.entries(safeFiles).some(([p, v]) => typeof v === 'string' && !isNonAppWorkspaceFile(p) && detectJsxOrReact(v, p));
        const reactScript = needsReact ? MINI_REACT_RUNTIME : '';
        const frameworkScript = usesFrameworkRuntime ? MINI_FRAMEWORK_RUNTIME : '';
        const importMapTag = buildImportMapScriptTag(externalPackages);
        const mergedCss = [workspaceStyles, extraCss].filter(Boolean).join('\n');
        const baseStyles = `body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#ffffff;color:#0f172a;min-height:100vh}*,*::before,*::after{box-sizing:border-box}`;

        return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8">${baseTag}<meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${escapeHtml(scriptEntry)}</title>${importMapTag}${bridge}${hmrClient}${routeScript}<style>${baseStyles}</style>${tailwindCssTag}${TAILWIND_RUNTIME_SHIM}${mergedCss ? `<style>${mergedCss}</style>` : ''}${reactScript}${frameworkScript}</head><body><div id="root"></div><div id="app"></div>${preludeScript ? preludeScript + '\n' : ''}${runtimeScript}${emptyObserver}</body></html>`;
      }

      const previewTitle = escapeHtml(effectiveActiveFile || (isEn ? 'Workspace Preview' : 'معاينة الملف'));
      const previewHint = isEn
        ? 'Previewing file source. Use Run (Ctrl+Enter) for live execution.'
        : 'معاينة محتوى الملف. استخدم زر التشغيل (Ctrl+Enter) لعرض ناتج التنفيذ مباشرة.';
      const contentText = typeof activeEntry === 'string' ? activeEntry : '';
      return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8">${bridge}${hmrClient}${routeScript}<style>body{margin:0;padding:20px;font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0}.card{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:16px}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13px}.hint{font-size:12px;color:#94a3b8;margin:0 0 12px}pre{margin:0;padding:14px;border-radius:8px;background:#020617;border:1px solid #334155;font-family:ui-monospace,monospace;font-size:12.5px;line-height:1.55;overflow:auto;white-space:pre-wrap}</style></head><body><div class="card"><div class="top"><strong>${previewTitle}</strong><span>${escapeHtml(activeExt.toUpperCase() || 'FILE')}</span></div><p class="hint">${previewHint}</p><pre dir="ltr">${escapeHtml(contentText)}</pre></div></body></html>`;
    }

    let html = typeof safeFiles[htmlPath] === 'string' ? safeFiles[htmlPath] : '';
    let needsReactRuntime = false;
    const bundledStyles = [];
    const linkedPaths = new Set([htmlPath]);
    const externalPkgSet = new Set();
    let hasLinkedLocalStylesheet = false;
    let hasAnyLocalOrInlineScript = false;
    const emptyObserver = buildEmptyBodyObserver(htmlPath || activeFile, locale);

    // Inline local <link rel="stylesheet" href="..."> regardless of attribute order
    html = html.replace(/<link\b([^>]*)>/gi, (full, attrs) => {
      if (!/rel=["']?stylesheet["']?/i.test(attrs)) return full;
      const hrefMatch = attrs.match(/href=["']([^"']+)["']/i);
      if (!hrefMatch) return full;
      const href = hrefMatch[1];
      if (/^https?:\/\//i.test(href)) return full;
      const found = resolveEntry(href);
      if (found && typeof found.entry === 'string') {
        hasLinkedLocalStylesheet = true;
        linkedPaths.add(found.path);
        return `<style data-file="${escapeHtml(href)}">\n${resolveCssUrls(preprocessCss(found.entry, found.path))}\n</style>`;
      }
      return full;
    });

    // Resolve inline <style> url(...) references
    html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (full, attrs, cssBody) => {
      return `<style${attrs}>${resolveCssUrls(cssBody)}</style>`;
    });

    // Resolve local media src attributes on img, video, audio, source, track
    html = html.replace(
      /<(img|video|audio|source|track)\b([^>]*?\s)src=["']([^"']+)["']([^>]*)>/gi,
      (full, tag, before, src, after) => {
        const mediaUrl = resolveMediaUrl(src);
        return mediaUrl ? `<${tag}${before}src="${mediaUrl}"${after}>` : full;
      }
    );

    // Resolve poster="..." on <video>
    html = html.replace(/<video\b([^>]*?\s)poster=["']([^"']+)["']([^>]*)>/gi, (full, before, poster, after) => {
      const mediaUrl = resolveMediaUrl(poster);
      return mediaUrl ? `<video${before}poster="${mediaUrl}"${after}>` : full;
    });

    // Inline local <script src="..."> (supports classic JS, ES modules, TS, JSX, TSX)
    const loopGuardState = { nextId: 1 };
    html = html.replace(/<script\b([^>]*)>\s*<\/script>/gi, (full, attrs) => {
      const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
      if (!srcMatch) return full;
      const src = srcMatch[1];
      if (/^https?:\/\//i.test(src)) return full;
      const found = resolveEntry(src);
      if (!found || typeof found.entry !== 'string') return full;

      hasAnyLocalOrInlineScript = true;
      linkedPaths.add(found.path);
      const code = found.entry;
      const isMod = /\btype=["']?(?:module|text\/babel|text\/jsx|text\/tsx|text\/typescript)["']?/i.test(attrs);
      const hasImportsOrJsx =
        isMod ||
        /\.(ts|tsx|jsx|mjs)$/i.test(found.path) ||
        /^\s*(?:import|export)\s+/m.test(code) ||
        detectJsxOrReact(code, found.path);

      if (hasImportsOrJsx) {
        if (detectJsxOrReact(code, found.path) || /\.(jsx|tsx)$/i.test(found.path)) {
          needsReactRuntime = true;
        }
        const { runtimeScript, extraCss, bundledPaths, externalPackages } = compileWorkspaceBundle(
          safeFiles,
          found.path,
          resolveMediaUrl,
          resolveCssUrls,
          { includeSiblingGlobals: false, loopGuardOptions: { _counterState: loopGuardState } }
        );
        if (bundledPaths) bundledPaths.forEach((p) => linkedPaths.add(p));
        if (Array.isArray(externalPackages)) externalPackages.forEach((pkg) => externalPkgSet.add(pkg));
        if (extraCss) bundledStyles.push(extraCss);
        return runtimeScript;
      }

      return `<script data-codelab-inlined="1" data-file="${escapeHtml(src)}">\n${escapeInlineScript(transpileClassicScript(code, found.path, { loopGuardOptions: { _counterState: loopGuardState } }))}\n<\/script>`;
    });

    // Transpile inline <script> blocks if they use module/JSX/TS syntax, and inject infinite loop guards
    html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (full, attrs, body) => {
      if (/\bsrc=/i.test(attrs) || !body.trim()) return full;
      if (/\btype=["']?(?:importmap|application\/(?:ld\+)?json|text\/template|text\/html)["']?/i.test(attrs)) {
        return full;
      }
      if (/data-codelab-/i.test(attrs) || /\bdata-file=/i.test(attrs)) return full;
      hasAnyLocalOrInlineScript = true;
      for (const extPkg of extractExternalSpecifiersFromCode(body)) {
        externalPkgSet.add(extPkg);
      }
      const isModuleTag = /\btype=["']?module["']?/i.test(attrs);
      const explicitBabelOrTs = /\btype=["']?(?:text\/babel|text\/jsx|text\/tsx|text\/typescript)["']?/i.test(attrs);
      const hasModuleImports = /^\s*(?:import|export)\s+/m.test(body);
      const hasLocalImport = /(?:from\s+|import\s*\(?\s*)['"](?:\.\.?\/|@\/)/.test(body);
      const hasJsxOrTsSyntax = explicitBabelOrTs || detectJsxOrReact(body, 'inline.js');

      if (isModuleTag && !hasJsxOrTsSyntax && !hasLocalImport) {
        const guarded = injectInfiniteLoopGuards(body, { _counterState: loopGuardState });
        return `<script${attrs}>${escapeInlineScript(guarded)}<\/script>`;
      }

      if (!explicitBabelOrTs && !isModuleTag && !hasModuleImports) {
        const guarded = injectInfiniteLoopGuards(body, { _counterState: loopGuardState });
        return `<script${attrs}>${escapeInlineScript(guarded)}<\/script>`;
      }

      if (detectJsxOrReact(body, 'inline.js') || /text\/(?:babel|jsx|tsx)/i.test(attrs)) {
        needsReactRuntime = true;
      }
      const transpiled = transpileModuleCode(body, explicitBabelOrTs || isModuleTag ? 'inline.tsx' : 'inline.js', {
        loopGuardOptions: { _counterState: loopGuardState },
      });
      return `<script data-codelab-inlined="1">(()=>{const module={exports:{}};const exports=module.exports;const require=(s)=>s==='react'||s==='react/jsx-runtime'?window.React:s==='react-dom'||s==='react-dom/client'?window.ReactDOM:{};\n${escapeInlineScript(transpiled)}\n})();<\/script>`;
    });

    // Auto-link workspace CSS when index.html has no local stylesheet link yet
    const autoStyleTags = [];
    if (!hasLinkedLocalStylesheet) {
      for (const [p, v] of Object.entries(safeFiles)) {
        if (linkedPaths.has(p) || typeof v !== 'string' || !isStyleFile(p) || isNonAppWorkspaceFile(p)) continue;
        autoStyleTags.push(`<style data-file="${escapeHtml(p)}">\n${resolveCssUrls(preprocessCss(v, p))}\n</style>`);
      }
    }

    // Auto-link workspace scripts when HTML file has no <script> tags yet
    let autoBodyScripts = '';
    let usesFrameworkRuntime = false;
    if (!hasAnyLocalOrInlineScript) {
      const scriptEntry = pickScriptEntry(safeFiles, '');
      if (scriptEntry) {
        const { runtimeScript, preludeScript, extraCss, usesFrameworkRuntime: fwUsed, externalPackages } = compileWorkspaceBundle(
          safeFiles,
          scriptEntry,
          resolveMediaUrl,
          resolveCssUrls,
          { includeSiblingGlobals: true }
        );
        if (Array.isArray(externalPackages)) externalPackages.forEach((pkg) => externalPkgSet.add(pkg));
        usesFrameworkRuntime = Boolean(fwUsed);
        if (
          /\.(jsx|tsx)$/i.test(scriptEntry) ||
          Object.entries(safeFiles).some(([p, v]) => typeof v === 'string' && !isNonAppWorkspaceFile(p) && detectJsxOrReact(v, p))
        ) {
          needsReactRuntime = true;
        }
        if (extraCss) bundledStyles.push(extraCss);
        autoBodyScripts = [preludeScript, runtimeScript].filter(Boolean).join('\n');
      }
    }

    const usesRemoteTailwind = /cdn\.tailwindcss\.com/i.test(html);
    const hasCustomImportMap = /<script\b[^>]*type=["']?importmap["']?/i.test(html);
    const importMapTag = !hasCustomImportMap ? buildImportMapScriptTag(Array.from(externalPkgSet)) : '';
    const headInjections = [
      baseTag,
      importMapTag,
      bridge,
      hmrClient,
      routeScript,
      hasTailwind && !usesRemoteTailwind ? tailwindCssTag : '',
      !usesRemoteTailwind && (hasTailwind || needsReactRuntime) ? TAILWIND_RUNTIME_SHIM : '',
      ...autoStyleTags,
      bundledStyles.length ? `<style>${bundledStyles.join('\n')}</style>` : '',
      needsReactRuntime ? MINI_REACT_RUNTIME : '',
      usesFrameworkRuntime ? MINI_FRAMEWORK_RUNTIME : '',
    ]
      .filter(Boolean)
      .join('\n');

    const bodyEndInjections = [autoBodyScripts, emptyObserver].filter(Boolean).join('\n');

    const hasHtmlTag = /<html\b/i.test(html);
    const hasBodyTag = /<body\b/i.test(html);

    if (!hasHtmlTag && !hasBodyTag) {
      html = `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8">${headInjections}</head><body>${html}${bodyEndInjections}</body></html>`;
      return html;
    }

    if (headInjections) {
      if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${headInjections}`);
      else if (/<html[^>]*>/i.test(html)) html = html.replace(/<html[^>]*>/i, (m) => `${m}\n<head>${headInjections}</head>`);
      else html = `<head>${headInjections}</head>${html}`;
    }

    const lowerHtml = html.toLowerCase();
    if (!hasBodyTag) {
      const closeHtmlIdx = lowerHtml.lastIndexOf('</html>');
      if (closeHtmlIdx !== -1) {
        html = `${html.slice(0, closeHtmlIdx)}<body>${bodyEndInjections}</body>${html.slice(closeHtmlIdx)}`;
      } else {
        html += `<body>${bodyEndInjections}</body>`;
      }
    } else if (bodyEndInjections) {
      const closeBodyIdx = lowerHtml.lastIndexOf('</body>');
      if (closeBodyIdx !== -1) {
        html = `${html.slice(0, closeBodyIdx)}${bodyEndInjections}\n${html.slice(closeBodyIdx)}`;
      } else {
        html += bodyEndInjections;
      }
    }

    return html;
  } catch (err) {
    const isEn = locale === 'en';
    const dir = isEn ? 'ltr' : 'rtl';
    const errMsg = escapeHtml(String(err?.message || err || 'Unknown preview build error'));
    const fileList = Object.keys(files || {}).map((f) => `<li>${escapeHtml(f)}</li>`).join('');
    return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="UTF-8"><style>body{margin:0;padding:24px;font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0}.card{max-width:640px;margin:40px auto;background:#1e293b;border:1px solid #ef4444;border-radius:12px;padding:20px}h2{color:#f87171;margin-top:0}pre{background:#020617;padding:12px;border-radius:8px;border:1px solid #334155;overflow:auto;font-size:12px;color:#fca5a5}ul{max-height:160px;overflow:auto;background:#020617;padding:12px;border-radius:8px;border:1px solid #334155}</style></head><body><div class="card"><h2>${isEn ? 'Preview Build Error' : 'تعذر بناء المعاينة'}</h2><pre dir="ltr">${errMsg}</pre><ul>${fileList}</ul></div></body></html>`;
  }
}
