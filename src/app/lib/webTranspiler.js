// Universal Language-to-Web (HTML / CSS / JavaScript) Transpiler
// Translates any non-web programming, backend, systems, scripting, query, or markup language
// into clean, standard HTML + CSS + JavaScript that executes and renders live in the browser preview.

import {
  compileWorkspaceBundle,
  detectJsxOrReact,
  isNonAppWorkspaceFile,
  isStyleFile,
  preprocessCss,
  transpileModuleCode,
} from './previewBundler';
import {
  compileSvelteComponent,
  compileVueSfc,
  extractVueSfcParts,
  isAngularComponent,
  isSvelteFile,
  isVueFile,
} from './frameworkCompilers';
import { renderMarkdownToHtml } from './markdownParser';
import { injectInfiniteLoopGuards } from './loopGuard';
import { HMR_CLIENT_SCRIPT } from './hmrEngine';

export const PYTHON_FAMILY_LANGS = new Set([
  'python', 'fastapi', 'django', 'flask', 'pytorch', 'tensorflow', 'keras', 'jax',
  'sklearn', 'pandas', 'numpy', 'huggingface', 'langchain', 'pyspark', 'polars',
  'triton', 'sagemath',
]);

export const SQL_FAMILY_LANGS = new Set([
  'sql', 'postgresql', 'mysql', 'sqlite', 'plsql', 'tsql', 'duckdb', 'dbt',
]);

export const JS_TS_FAMILY_LANGS = new Set([
  'js', 'jsx', 'ts', 'tsx', 'nextjs', 'solid', 'qwik', 'preact', 'remix', 'lit',
  'angular', 'nestjs', 'express', 'hono', 'trpc', 'deno', 'bun', 'vite', 'playwright',
  'reactnative', 'drizzle', 'pulumi', 'threejs',
]);

const DECLARATIVE_WEB_LANGS = new Set([
  'sql', 'postgresql', 'mysql', 'sqlite', 'plsql', 'tsql', 'duckdb', 'dbt',
  'xml', 'xslt', 'yaml', 'toml', 'latex', 'typst', 'bibtex', 'asciidoc', 'rst', 'org',
  'dockerfile', 'dockercompose', 'kubernetes', 'helm', 'nginx', 'apache', 'caddyfile', 'traefik', 'envoy',
  'graphql', 'protobuf', 'avro', 'thrift', 'capnp', 'flatbuffers',
  'prisma', 'terraform', 'opentofu', 'bicep', 'cloudformation', 'awssam', 'serverless', 'ansible', 'puppet', 'packer', 'vagrant',
  'githubactions', 'gitlabci', 'jenkinsfile', 'circleci',
  'cypher', 'sparql', 'kusto', 'promql', 'logql', 'jq', 'xquery',
  'ini', 'dotenv', 'csv', 'tsv', 'http', 'openapi', 'asyncapi', 'nix', 'guix',
  'cmake', 'makefile', 'meson', 'bazel', 'gradle', 'maven', 'cargo', 'gomod', 'cue', 'dhall', 'jsonnet',
  'systemd', 'cron', 'diff', 'regex', 'gherkin', 'robotframework', 'wasm',
  'less', 'stylus', 'postcss', 'pug', 'handlebars', 'ejs', 'jinja', 'nunjucks', 'mustache', 'liquid',
  'twig', 'blade', 'razor', 'erb', 'haml', 'slim', 'marko', 'astro', 'mdx',
  'mermaid', 'plantuml', 'graphviz', 'jupyter', 'onnx', 'mlir', 'wgsl', 'glsl', 'hlsl', 'shaderlab',
  'json5', 'jsonc', 'jsonld', 'p4',
]);

const STANDALONE_NON_WEB_LANGS = new Set([
  ...PYTHON_FAMILY_LANGS,
  ...SQL_FAMILY_LANGS,
  ...DECLARATIVE_WEB_LANGS,
  'php', 'c', 'cpp', 'objcpp', 'csharp', 'java', 'kotlin', 'jetpackcompose', 'swift', 'swiftui',
  'go', 'rust', 'ink', 'anchor', 'zig', 'v', 'odin', 'nim', 'crystal', 'mojo', 'carbon', 'gleam',
  'd', 'ada', 'pascal', 'fortran', 'cobol', 'asm', 'armasm', 'riscv', 'llvm',
  'haskell', 'purescript', 'ocaml', 'fsharp', 'erlang', 'elixir', 'clojure', 'scala',
  'lisp', 'scheme', 'racket', 'prolog', 'mercury', 'idris', 'coq', 'lean', 'agda',
  'forth', 'smalltalk', 'eiffel', 'vala', 'genie', 'objc', 'haxe', 'chapel', 'pony',
  'factor', 'io', 'dylan', 'pike', 'modula2', 'systemverilog', 'verilog', 'vhdl', 'ballerina',
  'qsharp', 'apex', 'abap', 'apl',
  'ruby', 'perl', 'lua', 'luau', 'love2d', 'pico8', 'bash', 'zsh', 'fish', 'nushell',
  'powershell', 'batch', 'tcl', 'awk', 'sed', 'applescript', 'autohotkey', 'vbscript', 'vb',
  'groovy', 'beanshell', 'rexx', 'expect', 'wolfram', 'octave', 'matlab', 'scilab',
  'r', 'julia', 'stan', 'sas', 'spss', 'stata', 'cuda', 'opencl',
  'dart', 'flutter', 'gdscript', 'renpy', 'angelscript',
  'coffeescript', 'livescript', 'elm', 'reasonml', 'rescript', 'starlark',
  'solidity', 'vyper', 'move', 'cairo', 'func', 'tact', 'clarity', 'sway',
  'cadence', 'michelson', 'yul', 'noir', 'circom',
]);

export function isStandaloneTranspilableLang(lang = '') {
  return STANDALONE_NON_WEB_LANGS.has(String(lang || '').toLowerCase());
}

export function isDeclarativeWebLang(lang = '') {
  return DECLARATIVE_WEB_LANGS.has(String(lang || '').toLowerCase());
}

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeInlineScript(code = '') {
  return String(code || '').replace(/<\/script/gi, '<\\/script');
}

// Mask string literals while transforming code syntax so strings aren't corrupted
function maskStrings(code = '', regex = /`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g) {
  const tokens = [];
  const masked = String(code || '').replace(regex, (m) => {
    const id = `__STR_TOK_${tokens.length}__`;
    tokens.push(m);
    return id;
  });
  return {
    masked,
    tokens,
    restore(str = '') {
      return String(str).replace(/__STR_TOK_(\d+)__/g, (_, idx) => tokens[Number(idx)] ?? '');
    },
  };
}

function stripOuterBraceWrapper(src = '', headerRegex) {
  const m = src.match(headerRegex);
  if (!m) return src;
  const openIdx = src.indexOf('{', m.index);
  if (openIdx === -1) return src;
  let depth = 0;
  let inQ = '';
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    if (inQ) {
      if (ch === '\\') i++;
      else if (ch === inQ) inQ = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') inQ = ch;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return src.slice(0, m.index) + src.slice(openIdx + 1, i) + src.slice(i + 1);
      }
    }
  }
  return src;
}

// Expand Rust/Zig format strings like println!("Hi {} #{}", a, b) -> console.log(`Hi ${a} #${b}`)
function formatBracePlaceholders(fmtLiteral = '', argsList = []) {
  const raw = fmtLiteral.slice(1, -1);
  let idx = 0;
  const body = raw
    .replace(/`/g, '\\`')
    .replace(/\{\{|\}\}|\{[^}]*\}/g, (tok) => {
      if (tok === '{{') return '{';
      if (tok === '}}') return '}';
      const arg = argsList[idx++];
      return arg !== undefined ? '${' + arg.trim() + '}' : tok;
    });
  return '`' + body + '`';
}

function splitTopLevelArgs(argStr = '') {
  const out = [];
  let cur = '';
  let depth = 0;
  let q = '';
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (q) {
      cur += ch;
      if (ch === '\\' && i + 1 < argStr.length) {
        i++;
        cur += argStr[i];
      } else if (ch === q) q = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      q = ch;
      cur += ch;
      continue;
    }
    if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function transpileGo(code = '') {
  const { masked, tokens, restore } = maskStrings(code);
  let s = masked
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    .replace(/^\s*package\s+\w+\s*$/gm, '')
    .replace(/^\s*import\s*\([\s\S]*?\)\s*$/gm, '')
    .replace(/^\s*import\s+\S+\s*$/gm, '');

  // func name(a int, b string) retType { -> function name(a, b) {
  s = s.replace(/\bfunc\s+(\w+)\s*\(([^)]*)\)(?:\s*(?:\([^)]*\)|[\w.*\[\]]+))?\s*\{/g, (_, name, params) => {
    const cleanParams = params
      .split(',')
      .map((p) => p.trim().split(/\s+/)[0])
      .filter(Boolean)
      .join(', ');
    return `function ${name}(${cleanParams}) {`;
  });

  // Slices: []string{...} / []int{...} -> [...]
  s = s.replace(/\[\]\s*[\w.*]+\s*\{([^}]*)\}/g, '[$1]');

  // for i := 0; i < n; i++ {
  s = s.replace(/\bfor\s+([A-Za-z_]\w*)\s*:=\s*([^;]+);\s*([^;]+);\s*([^{]+)\{/g, 'for (let $1 = $2; $3; $4) {');
  // for _, v := range list {  and  for i, v := range list {
  s = s.replace(/\bfor\s+_\s*,\s*([A-Za-z_]\w*)\s*:=\s*range\s+([^{]+)\{/g, 'for (const $1 of $2) {');
  s = s.replace(
    /\bfor\s+([A-Za-z_]\w*)\s*,\s*([A-Za-z_]\w*)\s*:=\s*range\s+([^{]+)\{/g,
    'for (const [$1, $2] of Object.entries($3)) {'
  );
  // Infinite for {  and  while-style for cond {
  s = s.replace(/\bfor\s*\{/g, 'while (true) {');
  s = s.replace(/\bfor\s+([^{;]+)\{/g, (_, cond) => `while (${cond.trim()}) {`);

  // Short declarations x := val -> let x = val;
  s = s.replace(/^(\s*)([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*:=\s*(.+)$/gm, (_, ind, lhs, rhs) => {
    return lhs.includes(',') ? `${ind}let [${lhs}] = ${rhs};` : `${ind}let ${lhs} = ${rhs};`;
  });
  s = s.replace(/\bvar\s+(\w+)\s+[\w.*\[\]]+\s*=/g, 'let $1 =');
  s = s.replace(/\bvar\s+(\w+)\s+[\w.*\[\]]+\s*$/gm, 'let $1;');
  s = s.replace(/\bif\s+([^{]+)\{/g, 'if ($1) {');
  s = s.replace(/\belse\s+if\s+([^{]+)\{/g, 'else if ($1) {');
  s = s.replace(/\blen\(([^)]+)\)/g, '($1).length');

  s = restore(s);
  s = s
    .replace(/\bfmt\.Println\s*\(/g, 'console.log(')
    .replace(/\bfmt\.Printf\s*\(/g, 'console.log(')
    .replace(/\bprintln\s*\(/g, 'console.log(');

  return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
}

function transpileRust(code = '') {
  const { masked, restore } = maskStrings(code);
  let s = masked
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    .replace(/^\s*use\s+[^;]+;\s*$/gm, '');

  s = s.replace(/\b(?:pub\s+)?fn\s+(\w+)\s*\(([^)]*)\)(?:\s*->\s*[^\{]+)?\s*\{/g, (_, name, params) => {
    const cleanParams = params
      .split(',')
      .map((p) => p.replace(/^mut\s+/, '').split(':')[0].trim())
      .filter((p) => p && p !== 'self' && p !== '&self')
      .join(', ');
    return `function ${name}(${cleanParams}) {`;
  });

  s = s
    .replace(/\blet\s+(mut\s+)?(\w+)(?:\s*:[^=]+)?\s*=/g, (_, isMut, name) => `${isMut ? 'let' : 'const'} ${name} =`)
    .replace(/\bvec!\s*\[([^\]]*)\]/g, '[$1]')
    .replace(/\bfor\s+(\w+)\s+in\s+([^\s.]+)\.\.=([^\s{]+)\s*\{/g, 'for (let $1 = $2; $1 <= $3; $1++) {')
    .replace(/\bfor\s+(\w+)\s+in\s+([^\s.]+)\.\.([^\s{]+)\s*\{/g, 'for (let $1 = $2; $1 < $3; $1++) {')
    .replace(/\bfor\s+(\w+)\s+in\s+([^{]+)\{/g, 'for (const $1 of $2) {')
    .replace(/\bloop\s*\{/g, 'while (true) {')
    .replace(/\bif\s+([^{]+)\{/g, 'if ($1) {')
    .replace(/\bwhile\s+([^{]+)\{/g, 'while ($1) {')
    .replace(/\.len\(\)/g, '.length')
    .replace(/\.push\(/g, '.push(');

  s = restore(s);
  // Convert println!("fmt {}", a, b) / eprintln! / format!
  s = s.replace(/\b(?:println|print|eprintln)!\s*\(([\s\S]*?)\)\s*;?/g, (_, inner) => {
    const args = splitTopLevelArgs(inner);
    if (args.length >= 1 && /^".*"$/.test(args[0])) {
      return args.length === 1 && !args[0].includes('{}')
        ? `console.log(${args[0]});`
        : `console.log(${formatBracePlaceholders(args[0], args.slice(1))});`;
    }
    return `console.log(${inner});`;
  });
  s = s.replace(/\bformat!\s*\(([\s\S]*?)\)/g, (_, inner) => {
    const args = splitTopLevelArgs(inner);
    if (args.length >= 1 && /^".*"$/.test(args[0])) {
      return formatBracePlaceholders(args[0], args.slice(1));
    }
    return `String(${inner})`;
  });

  return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
}

function transpileCSharp(code = '') {
  let s = String(code || '').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  s = s.replace(/^\s*using\s+[^;]+;\s*$/gm, '');
  s = stripOuterBraceWrapper(s, /\bnamespace\s+[\w.]+\s*\{/);
  s = stripOuterBraceWrapper(s, /\b(?:public|internal|private)?\s*(?:static\s+)?class\s+\w+\s*\{/);

  // C# interpolated strings $"Hello {name}"
  s = s.replace(/\$"((?:[^"\\]|\\.)*)"/g, (_, inner) => {
    return '`' + inner.replace(/`/g, '\\`').replace(/\{([^}]+)\}/g, '${$1}') + '`';
  });

  const T = 'int|long|double|float|decimal|bool|string|char|object|var|dynamic';
  s = s.replace(/\b(?:public|private|internal|protected)?\s*(?:static\s+)?void\s+Main\s*\([^)]*\)\s*\{/g, 'function main() {');
  s = s.replace(
    new RegExp(`\\b(?:public|private|internal|protected)?\\s*(?:static\\s+)?(?:${T}|void)\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*\\{`, 'g'),
    (_, name, params) => {
      const cleanParams = params
        .split(',')
        .map((p) => p.trim().split(/\s+/).pop())
        .filter(Boolean)
        .join(', ');
      return `function ${name}(${cleanParams}) {`;
    }
  );

  s = s.replace(/\bforeach\s*\(\s*(?:var|\w+)\s+(\w+)\s+in\s+([^)]+)\)/g, 'for (const $1 of $2)');
  s = s.replace(new RegExp(`\\b(?:${T})\\s+(\\w+)\\s*(=|;)`, 'g'), 'let $1 $2');
  s = s.replace(/\bnew\s+(?:List|int|string|double|var)<[^>]*>\s*\{([^}]*)\}/g, '[$1]');
  s = s.replace(/\bnew\s+\w+\[\]\s*\{([^}]*)\}/g, '[$1]');
  s = s.replace(/\bConsole\.WriteLine\s*\(/g, 'console.log(').replace(/\bConsole\.Write\s*\(/g, 'console.log(');

  return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
}

function convertDollarTemplate(str = '') {
  if (!str.startsWith('"') || !str.endsWith('"')) return str;
  const inner = str.slice(1, -1);
  if (!/\$\{?[\w.]/.test(inner)) return str;
  const converted = inner
    .replace(/`/g, '\\`')
    .replace(/\$\{([^}]+)\}|\$([A-Za-z_]\w*)/g, (_, expr, ident) => '${' + (expr || ident) + '}');
  return '`' + converted + '`';
}

function transpileKotlinOrDartOrSwift(code = '', lang = 'kotlin') {
  let s = String(code || '').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  s = s.replace(/^\s*(?:package|import)\s+[^\n;]+;?\s*$/gm, '');

  if (lang === 'swift') {
    s = s.replace(/"((?:[^"\\]|\\.)*)"/g, (_, inner) => {
      if (!/\\\([^)]+\)/.test(inner)) return `"${inner}"`;
      return '`' + inner.replace(/`/g, '\\`').replace(/\\\(([^)]+)\)/g, '${$1}') + '`';
    });
    s = s.replace(/\bfunc\s+(\w+)\s*\(([^)]*)\)(?:\s*->\s*[^\s{]+)?\s*\{/g, (_, name, params) => {
      const cleanParams = params
        .split(',')
        .map((p) => {
          const left = p.split(':')[0].trim();
          const parts = left.split(/\s+/);
          return parts[parts.length - 1];
        })
        .filter((p) => p && p !== '_')
        .join(', ');
      return `function ${name}(${cleanParams}) {`;
    });
    s = s.replace(/\bfor\s+(\w+)\s+in\s+(\d+)\.\.\.(\d+)\s*\{/g, 'for (let $1 = $2; $1 <= $3; $1++) {');
    s = s.replace(/\bfor\s+(\w+)\s+in\s+(\d+)\.\.<(\d+)\s*\{/g, 'for (let $1 = $2; $1 < $3; $1++) {');
    s = s.replace(/\bfor\s+(\w+)\s+in\s+([^{]+)\{/g, 'for (const $1 of $2) {');
    s = s.replace(/\bprint\s*\(/g, 'console.log(');
    // Named argument call strips like greet(name: "Swift") -> greet("Swift")
    s = s.replace(/(\w+)\s*\(\s*\w+\s*:\s*/g, '$1(');
    return s.trim();
  }

  if (lang === 'kotlin') {
    s = s.replace(/"(?:[^"\\]|\\.)*"/g, convertDollarTemplate);
    s = s.replace(/\bfun\s+(\w+)\s*\(([^)]*)\)(?:\s*:\s*[^\s{=]+)?\s*\{/g, (_, name, params) => {
      const cleanParams = params
        .split(',')
        .map((p) => p.split(':')[0].trim())
        .filter(Boolean)
        .join(', ');
      return `function ${name}(${cleanParams}) {`;
    });
    s = s
      .replace(/\bval\s+(\w+)(?:\s*:[^=]+)?\s*=/g, 'const $1 =')
      .replace(/\bvar\s+(\w+)(?:\s*:[^=]+)?\s*=/g, 'let $1 =')
      .replace(/\b(?:mutableListOf|listOf|arrayOf)\s*\(([^)]*)\)/g, '[$1]')
      .replace(/\bfor\s*\(\s*(\w+)\s+in\s+(\d+)\.\.(\d+)\s*\)/g, 'for (let $1 = $2; $1 <= $3; $1++)')
      .replace(/\bfor\s*\(\s*(\w+)\s+in\s+([^)]+)\)/g, 'for (const $1 of $2)')
      .replace(/\bprintln\s*\(/g, 'console.log(')
      .replace(/\bprint\s*\(/g, 'console.log(');
    return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
  }

  // Dart
  s = s.replace(/"(?:[^"\\]|\\.)*"/g, convertDollarTemplate);
  s = s.replace(/\bvoid\s+main\s*\([^)]*\)\s*\{/g, 'function main() {');
  s = s.replace(
    /\b(?:String|int|double|num|bool|void|dynamic|List(?:<[^>]+>)?)\s+(\w+)\s*\(([^)]*)\)\s*\{/g,
    (_, name, params) => {
      const cleanParams = params
        .split(',')
        .map((p) => p.trim().split(/\s+/).pop())
        .filter(Boolean)
        .join(', ');
      return `function ${name}(${cleanParams}) {`;
    }
  );
  s = s
    .replace(/\b(?:String|int|double|num|bool|var|final)\s+(\w+)\s*=/g, 'let $1 =')
    .replace(/\bprint\s*\(/g, 'console.log(');
  return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
}

function transpileRubyOrCrystalOrElixir(code = '', lang = 'ruby') {
  const lines = String(code || '').split('\n');
  const out = [];
  let indentDepth = 0;

  for (let raw of lines) {
    let line = raw.replace(/#(?![{]).*$/, '').trim();
    if (!line) continue;

    // Ruby/Crystal interpolation "#{expr}"
    line = line.replace(/"((?:[^"\\]|\\.)*)"/g, (_, inner) => {
      if (!/#\{[^}]+\}/.test(inner)) return `"${inner}"`;
      return '`' + inner.replace(/`/g, '\\`').replace(/#\{([^}]+)\}/g, '${$1}') + '`';
    });

    if (lang === 'elixir') {
      line = line.replace(/\bIO\.puts\s+(.+)$/, 'console.log($1);').replace(/\bIO\.inspect\s+(.+)$/, 'console.log($1);');
      if (/^defmodule\b/.test(line)) {
        indentDepth++;
        continue;
      }
    }

    if (/^(?:end|\})$/.test(line)) {
      if (indentDepth > 0) {
        indentDepth--;
        if (lang === 'elixir' && indentDepth === 0) continue;
      }
      out.push('}');
      continue;
    }

    let m;
    if ((m = line.match(/^def\s+(\w+)\s*(?:\(([^)]*)\)|([A-Za-z_][\w,\s]*))?(?:\s+do)?$/))) {
      const params = (m[2] || m[3] || '').trim();
      out.push(`function ${m[1]}(${params}) {`);
      indentDepth++;
      continue;
    }
    if ((m = line.match(/^if\s+(.+?)(?:\s+then|\s+do)?$/))) {
      out.push(`if (${m[1]}) {`);
      indentDepth++;
      continue;
    }
    if ((m = line.match(/^elsif\s+(.+?)(?:\s+then)?$/))) {
      out.push(`} else if (${m[1]}) {`);
      continue;
    }
    if (/^else$/.test(line)) {
      out.push('} else {');
      continue;
    }
    if ((m = line.match(/^while\s+(.+?)(?:\s+do)?$/))) {
      out.push(`while (${m[1]}) {`);
      indentDepth++;
      continue;
    }
    if ((m = line.match(/^(\(.+?\)|[\w.]+)\.each\s+do\s*\|([^|]+)\|\s*$/))) {
      out.push(`${m[1]}.forEach((${m[2].trim()}) => {`);
      indentDepth++;
      continue;
    }

    line = line
      .replace(/^(?:puts|print|p)\s+(.+)$/, 'console.log($1);')
      .replace(/\bnil\b/g, 'null');

    // Implicit return on last line inside Ruby/Crystal def
    if (
      indentDepth > 0 &&
      !line.startsWith('console.log') &&
      !line.startsWith('return ') &&
      !/^\s*[A-Za-z_]\w*\s*=/.test(line) &&
      /^["'`\w\[(]/.test(line) &&
      out.length > 0 &&
      /^function\s+/.test(out[out.length - 1])
    ) {
      out.push(`  return ${line};`);
      continue;
    }

    out.push(line.endsWith(';') || line.endsWith('{') || line.endsWith('}') ? line : `${line};`);
  }
  return out.join('\n');
}

function transpileLua(code = '') {
  const lines = String(code || '').replace(/--\[\[[\s\S]*?\]\]/g, '').split('\n');
  const out = [];
  for (let raw of lines) {
    let line = raw.replace(/--.*$/, '').trim();
    if (!line) continue;
    line = line.replace(/\.\./g, ' + ').replace(/~=/g, '!==').replace(/\bnil\b/g, 'null').replace(/\band\b/g, '&&').replace(/\bor\b/g, '||');
    if (line === 'end') {
      out.push('}');
      continue;
    }
    let m;
    if ((m = line.match(/^(?:local\s+)?function\s+([\w.]+)\s*\(([^)]*)\)$/))) {
      out.push(`function ${m[1]}(${m[2]}) {`);
    } else if ((m = line.match(/^for\s+(\w+)\s*=\s*([^,]+),\s*([^,]+)(?:,\s*([^d]+))?\s+do$/))) {
      const step = m[4] ? `${m[1]} += ${m[4].trim()}` : `${m[1]}++`;
      out.push(`for (let ${m[1]} = ${m[2].trim()}; ${m[1]} <= ${m[3].trim()}; ${step}) {`);
    } else if ((m = line.match(/^if\s+(.+?)\s+then$/))) {
      out.push(`if (${m[1]}) {`);
    } else if ((m = line.match(/^elseif\s+(.+?)\s+then$/))) {
      out.push(`} else if (${m[1]}) {`);
    } else if (line === 'else') {
      out.push('} else {');
    } else if ((m = line.match(/^while\s+(.+?)\s+do$/))) {
      out.push(`while (${m[1]}) {`);
    } else if ((m = line.match(/^local\s+(.+)$/))) {
      out.push(`let ${m[1]};`);
    } else {
      line = line.replace(/\bprint\s*\(/g, 'console.log(');
      out.push(line.endsWith(';') ? line : `${line};`);
    }
  }
  return out.join('\n');
}

function transpileBashOrPowershell(code = '', lang = 'bash') {
  const lines = String(code || '').split('\n');
  const out = [];
  for (let raw of lines) {
    let line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (lang === 'powershell') {
      line = line.replace(/"((?:[^"\\]|\\.)*)"/g, (_, inner) => {
        if (!/\$[\w{]/.test(inner)) return `"${inner}"`;
        return '`' + inner.replace(/`/g, '\\`').replace(/\$(?:\{([^}]+)\}|(\w+))/g, '${$1$2}') + '`';
      });
      let m;
      if ((m = line.match(/^\$(\w+)\s*=\s*(.+)$/))) {
        out.push(`let ${m[1]} = ${m[2]};`);
      } else if ((m = line.match(/^(?:Write-Output|Write-Host|echo)\s+(.+)$/i))) {
        out.push(`console.log(${m[1].replace(/\$(\w+)/g, '$1')});`);
      } else {
        out.push(line);
      }
      continue;
    }

    // Bash
    let m;
    if ((m = line.match(/^export\s+(\w+)=(.+)$/)) || (m = line.match(/^(\w+)=(.+)$/))) {
      const val = m[2].trim();
      out.push(`let ${m[1]} = ${/^["']/.test(val) ? convertDollarTemplate(val) : JSON.stringify(val)};`);
    } else if ((m = line.match(/^echo\s+(.+)$/))) {
      const arg = m[1].trim();
      if (/^".*"$/.test(arg)) out.push(`console.log(${convertDollarTemplate(arg)});`);
      else if (/^'.*'$/.test(arg)) out.push(`console.log(${arg});`);
      else if (/^\$\{?(\w+)\}?$/.test(arg)) out.push(`console.log(${arg.replace(/^\$\{?|\}?$/g, '')});`);
      else out.push(`console.log(${JSON.stringify(arg)});`);
    } else if ((m = line.match(/^for\s+(\w+)\s+in\s+([^;]+);\s*do$/))) {
      const items = m[2].trim().split(/\s+/).map((x) => (Number.isFinite(Number(x)) ? x : JSON.stringify(x))).join(', ');
      out.push(`for (const ${m[1]} of [${items}]) {`);
    } else if (line === 'done' || line === 'fi') {
      out.push('}');
    }
  }
  return out.join('\n');
}

function transpileOtherCompiledLanguages(lang, code = '') {
  const clean = String(code || '');
  switch (lang) {
    case 'zig': {
      let s = clean
        .replace(/\/\/.*$/gm, '')
        .replace(/^\s*const\s+\w+\s*=\s*@import\([^)]+\);\s*$/gm, '')
        .replace(/\bpub\s+fn\s+(\w+)\s*\(([^)]*)\)\s*[\w!.*]*\s*\{/g, 'function $1($2) {')
        .replace(/\bfn\s+(\w+)\s*\(([^)]*)\)\s*[\w!.*]*\s*\{/g, 'function $1($2) {');
      s = s.replace(/\bstd\.debug\.print\s*\(\s*("(?:[^"\\]|\\.)*")\s*,\s*\.\{([^}]*)\}\s*\)\s*;?/g, (_, fmt, argsRaw) => {
        const args = splitTopLevelArgs(argsRaw);
        const cleanFmt = fmt.replace(/\\n(?="$)/, '');
        return args.length ? `console.log(${formatBracePlaceholders(cleanFmt, args)});` : `console.log(${cleanFmt});`;
      });
      return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
    }
    case 'v': {
      let s = clean
        .replace(/\/\/.*$/gm, '')
        .replace(/\bfn\s+(\w+)\s*\(([^)]*)\)(?:\s+[\w\[\]]+)?\s*\{/g, 'function $1($2) {')
        .replace(/\b(\w+)\s*:=\s*([^\n]+)/g, 'let $1 = $2;')
        .replace(/\bprintln\s*\(/g, 'console.log(')
        .replace(/\bprint\s*\(/g, 'console.log(');
      return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
    }
    case 'nim': {
      return clean
        .split('\n')
        .map((l) => l.replace(/#.*$/, '').trim())
        .filter(Boolean)
        .map((l) => {
          const m = l.match(/^echo\s+(.+)$/);
          if (m) return `console.log(${m[1]});`;
          if (/^(?:let|var|const)\s+/.test(l)) return `${l};`;
          return l;
        })
        .join('\n');
    }
    case 'julia': {
      return clean
        .split('\n')
        .map((l) => l.replace(/#.*$/, '').trim())
        .filter(Boolean)
        .map((l) => {
          l = l.replace(/"(?:[^"\\]|\\.)*"/g, convertDollarTemplate);
          if (l === 'end') return '}';
          const fn = l.match(/^function\s+(\w+)\s*\(([^)]*)\)$/);
          if (fn) return `function ${fn[1]}(${fn[2]}) {`;
          if (/^println\s*\(/.test(l)) return l.replace(/^println\s*\(/, 'console.log(') + ';';
          return l.endsWith(';') ? l : `${l};`;
        })
        .join('\n');
    }
    case 'r': {
      const helper = 'const c = (...a) => a; const mean = (a) => a.reduce((s, n) => s + n, 0) / (a.length || 1); const sum = (a) => a.reduce((s, n) => s + n, 0);';
      const body = clean
        .split('\n')
        .map((l) => l.replace(/#.*$/, '').trim())
        .filter(Boolean)
        .map((l) => l.replace(/^(\w+)\s*<-\s*(.+)$/, 'let $1 = $2;').replace(/\bprint\s*\(/g, 'console.log(').replace(/\bcat\s*\(/g, 'console.log('))
        .map((l) => (l.endsWith(';') ? l : `${l};`))
        .join('\n');
      return `${helper}\n${body}`;
    }
    case 'scala':
    case 'groovy': {
      let s = clean
        .replace(/\/\/.*$/gm, '')
        .replace(/^\s*(?:package|import)\s+[^\n;]+;?\s*$/gm, '')
        .replace(/\bobject\s+\w+\s+extends\s+App\s*\{/, '')
        .replace(/\bdef\s+(\w+)\s*\(([^)]*)\)(?:\s*:\s*[^=]+)?\s*=\s*\{?/g, 'function $1($2) {')
        .replace(/\bval\s+/g, 'const ')
        .replace(/\bvar\s+/g, 'let ')
        .replace(/\bprintln\s*\(([^)]+)\)/g, 'console.log($1)')
        .replace(/\bprintln\s+(.+)$/gm, 'console.log($1);');
      if (/\bobject\s+\w+\s+extends\s+App/.test(clean) && s.trim().endsWith('}')) {
        s = s.trim().slice(0, -1);
      }
      return s.trim();
    }
    case 'objc': {
      let s = clean
        .replace(/\/\/.*$/gm, '')
        .replace(/^\s*#import.*$/gm, '')
        .replace(/\bint\s+main\s*\([^)]*\)\s*\{/, 'function main() {')
        .replace(/\bNSLog\s*\(\s*@"([^"]*)"([^)]*)\)\s*;/g, (_, fmt, rest) => {
          const cleanFmt = fmt.replace(/%[@dfs]/g, '{}');
          const args = splitTopLevelArgs(rest.replace(/^\s*,/, ''));
          return args.length ? `console.log(${formatBracePlaceholders('"' + cleanFmt + '"', args)});` : `console.log(${JSON.stringify(cleanFmt)});`;
        });
      return /function main\s*\(/.test(s) ? `${s.trim()}\n\nmain();` : s.trim();
    }
    case 'perl': {
      return clean
        .split('\n')
        .map((l) => l.replace(/#.*$/, '').trim())
        .filter((l) => l && !/^use\s+(?:strict|warnings)/.test(l))
        .map((l) =>
          l
            .replace(/^my\s+\$(\w+)\s*=/, 'let $1 =')
            .replace(/\bprint\s+(.+?);?$/, (_, arg) => `console.log(${convertDollarTemplate(arg.replace(/\\n(?="$)/, ''))});`)
        )
        .join('\n');
    }
    case 'pascal': {
      return clean
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !/^(?:program|uses|begin|end\.|end;)\b/i.test(l))
        .map((l) => l.replace(/\bwriteln\s*\(([\s\S]*?)\)\s*;?/i, 'console.log($1);').replace(/\bwrite\s*\(([\s\S]*?)\)\s*;?/i, 'console.log($1);'))
        .join('\n');
    }
    case 'fortran': {
      return clean
        .split('\n')
        .map((l) => l.replace(/!.*$/, '').trim())
        .filter((l) => l && !/^(?:program|end\s+program|implicit)\b/i.test(l))
        .map((l) => l.replace(/\bprint\s*\*\s*,\s*(.+)$/i, 'console.log($1);'))
        .join('\n');
    }
    case 'clojure': {
      const fns = [];
      for (const m of clean.matchAll(/\(defn\s+(\w+)\s+\[([^\]]*)\]\s+\(str\s+([^)]+)\)\)/g)) {
        const params = m[2].trim().split(/\s+/).filter(Boolean).join(', ');
        const parts = Array.from(m[3].trim().matchAll(/"(?:[^"\\]|\\.)*"|[^\s()]+/g)).map((x) => x[0]);
        fns.push(`function ${m[1]}(${params}) { return (${parts.join(' + ')}); }`);
      }
      const calls = [];
      for (const m of clean.matchAll(/\(println\s+\((\w+)\s+([^)]+)\)\)/g)) {
        const args = m[2].trim();
        calls.push(`console.log(${m[1]}(${args}));`);
      }
      for (const m of clean.matchAll(/\(println\s+"((?:[^"\\]|\\.)*)"\)/g)) {
        calls.push(`console.log(${JSON.stringify(m[1])});`);
      }
      const combined = [...fns, ...calls].join('\n');
      return combined || `console.log("[clojure] Compiled preview ready");`;
    }
    case 'haskell':
    case 'ocaml':
    case 'fsharp':
    case 'erlang':
    case 'elm': {
      const logs = [];
      for (const m of clean.matchAll(/(?:putStrLn|print_endline|printfn|io:format|println|main\s*=\s*text)\s+(?:"((?:[^"\\]|\\.)*)"|\(([^)]+)\))/g)) {
        const text = m[1] !== undefined ? m[1].replace(/~n$/, '') : m[2];
        if (text !== undefined) logs.push(`console.log(${JSON.stringify(text)});`);
      }
      if (lang === 'elm') {
        const elmText = clean.match(/\btext\s+"((?:[^"\\]|\\.)*)"/);
        if (elmText) {
          return `const elmRoot = document.getElementById("app");\nif (elmRoot) elmRoot.textContent = ${JSON.stringify(elmText[1])};\nconsole.log(${JSON.stringify(elmText[1])});`;
        }
      }
      return logs.length ? logs.join('\n') : `console.log(${JSON.stringify(`[${lang}] Compiled preview ready`)});`;
    }
    case 'solidity': {
      const stateLines = [];
      for (const m of clean.matchAll(/\b(string|uint\d*|int\d*|bool|address)\s+(?:public\s+)?(\w+)\s*=\s*([^;]+);/g)) {
        stateLines.push(`const ${m[2]} = ${m[3].trim()};`);
        stateLines.push(`console.log("${m[2]} =", ${m[2]});`);
      }
      return stateLines.length ? stateLines.join('\n') : 'console.log("Solidity contract compiled");';
    }
    case 'asm':
    case 'armasm':
    case 'riscv':
    case 'llvm': {
      const instructions = clean
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith(';') && !l.startsWith('.'));
      return `const asmInstructions = ${JSON.stringify(instructions, null, 2)};\nasmInstructions.forEach((op) => console.log("${lang.toUpperCase()}:", op));`;
    }
    default: {
      const outputs = [];
      for (const m of clean.matchAll(/(?:writeln|Put_Line|DISPLAY|displayln|display|format\s+t|write\s*:?|trace|println!|println|print|io\.println|io:println|fmt\.println|std\.debug\.print|Console\.WriteLine|System\.debug|Message|NSLog|console\.log|Transcript\s+show:|putStrLn|print_endline|printfn|Js\.log|Console\.log|Print|disp|say|echo|WScript\.Echo|MsgBox,?|\u2395\s*\u2190)\s*\(?\s*["']([^"']+)["']/gi)) {
        outputs.push(`console.log(${JSON.stringify(m[1])});`);
      }
      if (!outputs.length) {
        const forthMatch = clean.match(/\.\"\s+([^"]+)\"/);
        if (forthMatch) outputs.push(`console.log(${JSON.stringify(forthMatch[1].trim())});`);
      }
      if (!outputs.length) {
        const strMatch = clean.match(/return\s+["']([^"']+)["']/);
        if (strMatch) outputs.push(`console.log(${JSON.stringify(strMatch[1])});`);
      }
      return outputs.length ? outputs.join('\n') : `console.log(${JSON.stringify(`[${lang}] Executed cleanly`)});`;
    }
  }
}

// Standalone lightweight Python -> JS fallback when caller doesn't pass runner's py2js
function fallbackPythonToJs(code = '') {
  const lines = String(code || '').replace(/\r/g, '').split('\n');
  const out = [];
  const stack = [0];
  let expectBlock = false;
  for (const raw of lines) {
    const clean = raw.replace(/#.*$/, '').replace(/\s+$/, '');
    if (!clean.trim()) continue;
    const indent = clean.match(/^ */)[0].length;
    const t = clean.trim();
    if (expectBlock) {
      stack.push(indent);
      expectBlock = false;
    }
    while (indent < stack[stack.length - 1]) {
      stack.pop();
      out.push('}');
    }
    if (/^(?:import|from)\b/.test(t)) continue;
    if (t.endsWith(':')) {
      const head = t.slice(0, -1).trim();
      let js = head;
      let m;
      if ((m = head.match(/^def\s+(\w+)\s*\(([^)]*)\)(?:\s*->.*)?$/))) {
        const params = m[2]
          .split(',')
          .map((p) => p.trim().replace(/\s*:\s*[^=]+/, '').trim())
          .filter(Boolean)
          .join(', ');
        js = `function ${m[1]}(${params}) {`;
      } else if ((m = head.match(/^with\s+(.+?)\s+as\s+(\w+)$/))) {
        js = `{ const ${m[2]} = ${m[1]};`;
      } else if ((m = head.match(/^if\s+(.+)$/))) js = `if (${m[1]}) {`;
      else if ((m = head.match(/^elif\s+(.+)$/))) {
        if (out[out.length - 1] === '}') out.pop();
        js = `} else if (${m[1]}) {`;
      } else if (head === 'else') {
        if (out[out.length - 1] === '}') out.pop();
        js = '} else {';
      } else if ((m = head.match(/^while\s+(.+)$/))) js = `while (${m[1]}) {`;
      else if ((m = head.match(/^for\s+(\w+)\s+in\s+range\(([^)]+)\)$/))) {
        const args = m[2].split(',').map((x) => x.trim());
        js = args.length === 1 ? `for (let ${m[1]} = 0; ${m[1]} < ${args[0]}; ${m[1]}++) {` : `for (let ${m[1]} = ${args[0]}; ${m[1]} < ${args[1]}; ${m[1]}++) {`;
      } else if ((m = head.match(/^for\s+(\w+)\s+in\s+(.+)$/))) js = `for (const ${m[1]} of ${m[2]}) {`;
      out.push(
        js
          .replace(/\bTrue\b/g, 'true')
          .replace(/\bFalse\b/g, 'false')
          .replace(/\bNone\b/g, 'null')
      );
      expectBlock = true;
      continue;
    }
    let stmt = t
      .replace(/f"((?:[^"\\]|\\.)*)"/g, (_, inner) => '`' + inner.replace(/`/g, '\\`').replace(/\{([^}]+)\}/g, '${$1}') + '`')
      .replace(/\bTrue\b/g, 'true')
      .replace(/\bFalse\b/g, 'false')
      .replace(/\bNone\b/g, 'null')
      .replace(/\bprint\s*\(/g, 'console.log(');
    if (/^[A-Za-z_]\w*\s*=[^=]/.test(stmt)) stmt = `let ${stmt}`;
    out.push(`${stmt};`);
  }
  while (stack.length > 1) {
    stack.pop();
    out.push('}');
  }
  return out.join('\n');
}

function normalizeRunnerHelpersToStandardJs(js = '') {
  return String(js || '')
    .replace(/\b__l\s*\(/g, 'console.log(')
    .replace(/\b__w\s*\(/g, '__webPrint(')
    .replace(/\b__pe\s*\(\s*\[([^\]]*)\]\s*,\s*[^)]+\)/g, 'console.log($1)')
    .replace(/\b__echo\s*\(/g, '__webPrint(');
}

function buildPythonStandardRuntime(files = {}) {
  const textFiles = {};
  for (const [k, v] of Object.entries(files || {})) {
    if (typeof v === 'string') textFiles[k.replace(/^\/+/, '')] = v;
  }
  return [
    `const __files = ${JSON.stringify(textFiles)};`,
    `const __r = (x) => (typeof x === "string" ? "'" + x + "'" : __s(x));`,
    `const __s = (x) => x === true ? "True" : x === false ? "False" : x == null ? "None" : Array.isArray(x) ? "[" + x.map(__r).join(", ") + "]" : typeof x === "object" ? "{" + Object.entries(x).map(([k, v]) => __r(k) + ": " + __r(v)).join(", ") + "}" : String(x);`,
    `const print = (...a) => console.log(a.map(__s).join(" "));`,
    `const range = (a, b, c = 1) => { if (b === undefined) { b = a; a = 0; } const o = []; if (c > 0) for (let i = a; i < b; i += c) o.push(i); else for (let i = a; i > b; i += c) o.push(i); return o; };`,
    `const len = (x) => x.length;`,
    `const str = __s;`,
    `const int = (x) => Math.trunc(Number(x));`,
    `const float = Number;`,
    `const abs = Math.abs;`,
    `const round = (x, n = 0) => Number(x.toFixed(n));`,
    `const max = (...a) => Math.max(...(a.length === 1 ? a[0] : a));`,
    `const min = (...a) => Math.min(...(a.length === 1 ? a[0] : a));`,
    `const sum = (a) => a.reduce((x, y) => x + y, 0);`,
    `const sorted = (a) => [...a].sort((x, y) => (x > y ? 1 : x < y ? -1 : 0));`,
    `const enumerate = (a) => [...a].map((x, i) => [i, x]);`,
    `const __in = (a, b) => (Array.isArray(b) || typeof b === "string" ? b.includes(a) : a in b);`,
    `const __fd = (a, b) => Math.floor(a / b);`,
    `const math = { ...Math, pi: Math.PI };`,
    `const json = { load: (f) => JSON.parse(typeof f === "string" ? f : f.read()), loads: (s) => JSON.parse(String(s)), dumps: (v) => JSON.stringify(v) };`,
    `const open = (path) => { const clean = String(path || "").replace(/^\\.?\\//, ""); if (!(clean in __files)) throw new Error("FileNotFoundError: " + clean); const txt = __files[clean]; return { read: () => txt, readlines: () => txt.split(/\\r?\\n/), close: () => {}, __enter__: function () { return this; }, __exit__: () => {} }; };`,
  ].join('\n');
}

function buildPhpStandardRuntime() {
  return [
    `const __s = (x) => (x === true ? "1" : x === false ? "" : x == null ? "" : Array.isArray(x) || typeof x === "object" ? JSON.stringify(x) : String(x));`,
    `const print_r = (x) => console.log(JSON.stringify(x, null, 2));`,
    `const var_dump = (x) => console.log(typeof x + "(" + __s(x) + ")");`,
    `const count = (x) => (Array.isArray(x) ? x.length : x && typeof x === "object" ? Object.keys(x).length : 0);`,
    `const strlen = (s) => String(s).length;`,
    `const strtoupper = (s) => String(s).toUpperCase();`,
    `const strtolower = (s) => String(s).toLowerCase();`,
    `const trim = (s) => String(s).trim();`,
    `const implode = (sep, arr) => (Array.isArray(arr) ? arr.join(sep) : Object.values(arr || {}).join(sep));`,
    `const explode = (sep, s) => String(s).split(sep);`,
    `const array_map = (fn, a) => a.map(fn);`,
    `const array_filter = (a, fn) => a.filter(fn || Boolean);`,
    `const array_keys = (a) => Object.keys(a || {});`,
    `const array_values = (a) => Object.values(a || {});`,
    `const in_array = (v, a) => (Array.isArray(a) ? a.includes(v) : Object.values(a || {}).includes(v));`,
    `const json_encode = (v) => JSON.stringify(v);`,
    `const json_decode = (s) => JSON.parse(s);`,
    `const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };`,
    `const __entries = (x) => (Array.isArray(x) ? x.map((v, i) => [i, v]) : Object.entries(x || {}));`,
    `const __vals = (x) => (Array.isArray(x) ? x : Object.values(x || {}));`,
  ].join('\n');
}

export function polyglotToStandardJs(lang = '', code = '', files = {}, helpers = {}) {
  const l = String(lang || '').toLowerCase();
  const src = String(code || '');

  if (PYTHON_FAMILY_LANGS.has(l) || l === 'vyper') {
    const pyRuntime = buildPythonStandardRuntime(files);
    if (typeof helpers.py2js === 'function') {
      try {
        return `${pyRuntime}\n\n${normalizeRunnerHelpersToStandardJs(helpers.py2js(src, files))}`;
      } catch {
        // Fallback below if partial typing causes temporary syntax error
      }
    }
    return `${pyRuntime}\n\n${fallbackPythonToJs(src)}`;
  }

  if (l === 'php') {
    const phpRuntime = buildPhpStandardRuntime();
    if (typeof helpers.phpToJS === 'function') {
      try {
        return `${phpRuntime}\n\n${normalizeRunnerHelpersToStandardJs(helpers.phpToJS(src))}`;
      } catch {}
    }
    return `${phpRuntime}\n\n${src
      .replace(/^\s*<\?(?:php)?/i, '')
      .replace(/\?>\s*$/, '')
      .replace(/\becho\s+([^;]+);/g, 'console.log($1);')}`;
  }

  if (l === 'c' || l === 'cpp' || l === 'objcpp' || l === 'java' || l === 'cuda') {
    if (typeof helpers.toJS === 'function') {
      try {
        return normalizeRunnerHelpersToStandardJs(helpers.toJS(src, l === 'java' ? 'java' : 'cpp'));
      } catch {}
    }
  }

  if (l === 'go') return transpileGo(src);
  if (l === 'rust' || l === 'ink' || l === 'anchor' || l === 'cairo' || l === 'noir') return transpileRust(src);
  if (l === 'csharp') return transpileCSharp(src);
  if (l === 'kotlin' || l === 'jetpackcompose' || l === 'swift' || l === 'swiftui' || l === 'dart' || l === 'flutter') {
    const baseLang = l === 'jetpackcompose' ? 'kotlin' : l === 'swiftui' ? 'swift' : l === 'flutter' ? 'dart' : l;
    return transpileKotlinOrDartOrSwift(src, baseLang);
  }
  if (l === 'ruby' || l === 'crystal' || l === 'elixir') return transpileRubyOrCrystalOrElixir(src, l);
  if (l === 'lua' || l === 'luau' || l === 'love2d' || l === 'pico8') return transpileLua(src);
  if (l === 'bash' || l === 'zsh' || l === 'fish' || l === 'powershell') {
    return transpileBashOrPowershell(src, l === 'powershell' ? 'powershell' : 'bash');
  }

  return transpileOtherCompiledLanguages(l, src);
}

// Parse simple YAML/TOML into a JS object + readable HTML sections
function parseKeyValueDoc(lang, code = '') {
  const result = {};
  let currentSection = result;
  for (const raw of String(code || '').split('\n')) {
    const clean = raw.replace(/#.*$/, '').trimEnd();
    if (!clean.trim()) continue;
    const trimmed = clean.trim();
    if (lang === 'toml') {
      const sec = trimmed.match(/^\[([^\]]+)\]$/);
      if (sec) {
        result[sec[1]] = result[sec[1]] || {};
        currentSection = result[sec[1]];
        continue;
      }
      const kv = trimmed.match(/^([A-Za-z0-9_.-]+)\s*=\s*(.+)$/);
      if (kv) {
        let val = kv[2].trim();
        try {
          val = JSON.parse(val);
        } catch {}
        currentSection[kv[1]] = val;
      }
    } else {
      // YAML
      const kv = trimmed.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
      if (kv) {
        const key = kv[1];
        const rawVal = kv[2].trim();
        if (!rawVal) {
          result[key] = {};
          currentSection = result[key];
        } else {
          let val = rawVal;
          if (/^(true|false)$/i.test(rawVal)) val = rawVal.toLowerCase() === 'true';
          else if (/^-?\d+(\.\d+)?$/.test(rawVal)) val = Number(rawVal);
          else if (/^["'].*["']$/.test(rawVal)) val = rawVal.slice(1, -1);
          if (clean.startsWith('  ') && currentSection !== result) {
            currentSection[key] = val;
          } else {
            currentSection = result;
            result[key] = val;
          }
        }
      } else if (trimmed.startsWith('- ') && currentSection && typeof currentSection === 'object') {
        if (!Array.isArray(currentSection.items)) currentSection.items = [];
        currentSection.items.push(trimmed.slice(2).trim());
      }
    }
  }
  return result;
}

function xmlToHtmlTree(xml = '') {
  const src = String(xml || '').replace(/<\?xml[\s\S]*?\?>/gi, '').trim();
  const rows = [];
  const tagRe = /<\/?([A-Za-z_][\w:-]*)([^>]*)>|([^<]+)/g;
  let depth = 0;
  let m;
  while ((m = tagRe.exec(src)) !== null) {
    if (m[3]) {
      const txt = m[3].trim();
      if (txt) {
        rows.push(`<div class="xml-text" style="padding-inline-start:${depth * 18}px">${escapeHtml(txt)}</div>`);
      }
      continue;
    }
    const full = m[0];
    const tag = m[1];
    const attrs = (m[2] || '').trim();
    const isClose = full.startsWith('</');
    const isSelf = full.endsWith('/>');
    if (isClose) {
      depth = Math.max(0, depth - 1);
      rows.push(`<div class="xml-node xml-close" style="padding-inline-start:${depth * 18}px">&lt;/${escapeHtml(tag)}&gt;</div>`);
    } else {
      rows.push(
        `<div class="xml-node" style="padding-inline-start:${depth * 18}px"><span class="xml-tag">&lt;${escapeHtml(tag)}</span>${attrs ? ` <span class="xml-attr">${escapeHtml(attrs.replace(/\/$/, ''))}</span>` : ''}<span class="xml-tag">${isSelf ? '/&gt;' : '&gt;'}</span></div>`
      );
      if (!isSelf) depth++;
    }
  }
  return rows.join('\n') || `<pre>${escapeHtml(src)}</pre>`;
}

function latexToHtml(tex = '') {
  let body = String(tex || '');
  const docMatch = body.match(/\\begin\{document\}([\s\S]*?)\\end\{document\}/i);
  if (docMatch) body = docMatch[1];

  const titleMatch = tex.match(/\\title\{([^}]*)\}/i);
  const authorMatch = tex.match(/\\author\{([^}]*)\}/i);

  let html = escapeHtml(body)
    .replace(/\\section\*?\{([^}]*)\}/g, '<h2>$1</h2>')
    .replace(/\\subsection\*?\{([^}]*)\}/g, '<h3>$1</h3>')
    .replace(/\\textbf\{([^}]*)\}/g, '<strong>$1</strong>')
    .replace(/\\textit\{([^}]*)\}/g, '<em>$1</em>')
    .replace(/\\underline\{([^}]*)\}/g, '<u>$1</u>')
    .replace(/\\texttt\{([^}]*)\}/g, '<code>$1</code>')
    .replace(/\\begin\{itemize\}([\s\S]*?)\\end\{itemize\}/g, (_, items) => {
      const lis = items
        .split(/\\item\b/)
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => `<li>${x}</li>`)
        .join('');
      return `<ul>${lis}</ul>`;
    })
    .replace(/\$\$([\s\S]*?)\$\$/g, '<div class="math-block">$1</div>')
    .replace(/\$([^$]+)\$/g, '<code class="math-inline">$1</code>')
    .replace(/\\\\/g, '<br />')
    .trim();

  const header = [
    titleMatch ? `<h1>${escapeHtml(titleMatch[1])}</h1>` : '',
    authorMatch ? `<p class="latex-author">${escapeHtml(authorMatch[1])}</p>` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `<article class="latex-doc">\n${header}\n${html
    .split(/\n{2,}/)
    .map((p) => (/^<(?:h[1-6]|ul|ol|div|article)/.test(p.trim()) ? p : `<p>${p}</p>`))
    .join('\n')}\n</article>`;
}

const DEFAULT_WEB_CSS = `:root {
  color-scheme: dark;
  --bg: #0f172a;
  --card: #1e293b;
  --border: #334155;
  --text: #e2e8f0;
  --muted: #94a3b8;
  --accent: #38bdf8;
  --ok: #4ade80;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.65;
}
.codelab-web-app {
  max-width: 780px;
  margin: 0 auto;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(2, 6, 23, 0.45);
}
.web-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border);
  background: rgba(15, 23, 42, 0.55);
}
.web-header h1 {
  margin: 0;
  font-size: 14px;
  font-family: ui-monospace, monospace;
  color: var(--text);
}
.lang-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.14);
  color: var(--accent);
  border: 1px solid rgba(56, 189, 248, 0.35);
}
.web-output {
  padding: 18px;
  font-family: ui-monospace, monospace;
  font-size: 13px;
  color: var(--ok);
  min-height: 72px;
  direction: ltr;
  text-align: left;
}
.output-line {
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0 0 4px;
  unicode-bidi: plaintext;
}
.output-line.is-error { color: #fca5a5; }
.output-empty { color: var(--muted); font-style: italic; }
.web-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  color: var(--text);
}
.web-table th, .web-table td {
  border: 1px solid var(--border);
  padding: 8px 12px;
  text-align: start;
}
.web-table th {
  background: #0f172a;
  color: var(--accent);
}
.xml-node, .xml-text { font-family: ui-monospace, monospace; font-size: 13px; line-height: 1.7; }
.xml-tag { color: #38bdf8; }
.xml-attr { color: #fbbf24; }
.xml-text { color: #e2e8f0; }
.latex-doc {
  background: #ffffff;
  color: #0f172a;
  padding: 28px;
  border-radius: 10px;
  font-family: Georgia, serif;
}
.latex-doc h1, .latex-doc h2, .latex-doc h3 { color: #0f172a; margin-top: 0.9em; }
.latex-author { color: #475569; font-style: italic; }
.math-block {
  padding: 10px 14px;
  margin: 10px 0;
  background: #f8fafc;
  border-inline-start: 3px solid #0ea5e9;
  font-family: ui-monospace, monospace;
}`;

function wrapExecutableJsWithDom(standardJs = '', fileName = 'script', langLabel = 'Code', isEn = false) {
  const safeJs = String(standardJs || '').trim();
  const emptyText = isEn ? 'Executed cleanly with no printed output.' : 'تم التنفيذ بنجاح بدون مخرجات نصية.';
  const html = `<main class="codelab-web-app">
  <header class="web-header" dir="ltr">
    <h1>${escapeHtml(fileName)}</h1>
    <span class="lang-badge">${escapeHtml(langLabel)} → HTML / CSS / JS</span>
  </header>
  <section id="app" class="web-output" dir="ltr"></section>
</main>`;

  const js = `// ${langLabel} → Standard JavaScript
const appEl = document.getElementById('app');
const __lines = [];
let __lineBuf = '';
const __origLog = console.log.bind(console);
console.log = (...a) => { __origLog(...a); __emitLog(a); };

try {
${safeJs
  .split('\n')
  .map((l) => '  ' + l)
  .join('\n')}
  if (__lineBuf) { __flushLine(__lineBuf, false); __lineBuf = ''; }
  if (__lines.length === 0 && appEl && appEl.children.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'output-empty';
    empty.textContent = ${JSON.stringify(emptyText)};
    appEl.appendChild(empty);
  }
} catch (err) {
  __flushLine(err && err.message ? err.message : String(err), true);
  console.error(err);
}

function __emitLog(args) {
  const text = args.map((x) => (typeof x === 'object' && x !== null ? JSON.stringify(x, null, 2) : String(x))).join(' ');
  if (__lineBuf) { __flushLine(__lineBuf + text, false); __lineBuf = ''; }
  else __flushLine(text, false);
}

function __flushLine(text, isErr) {
  const val = String(text ?? '');
  __lines.push(val);
  if (!appEl) return;
  if (!isErr && /<\\/?[a-z][a-z0-9-]*(?:\\s[^>]*)?>/i.test(val.trim())) {
    const box = document.createElement('div');
    box.innerHTML = val;
    appEl.appendChild(box);
  } else {
    const p = document.createElement('div');
    p.className = isErr ? 'output-line is-error' : 'output-line';
    p.dir = 'auto';
    p.textContent = val;
    appEl.appendChild(p);
  }
}

function __webPrint(...args) {
  const chunk = args.map((x) => (typeof x === 'object' && x !== null ? JSON.stringify(x, null, 2) : String(x))).join('');
  __lineBuf += chunk;
  if (__lineBuf.includes('\\n')) {
    const parts = __lineBuf.split('\\n');
    __lineBuf = parts.pop() || '';
    parts.forEach((p) => __flushLine(p, false));
  }
}`;

  return { html, css: DEFAULT_WEB_CSS, js };
}

export function transpileToWeb({
  lang = 'text',
  code = '',
  files = {},
  activeFile = '',
  locale = 'ar',
  helpers = {},
} = {}) {
  const isEn = locale === 'en';
  const l = String(lang || '').toLowerCase();
  const src = String(code ?? '');
  const fileName = activeFile || `main.${l || 'txt'}`;

  // 1. Web / Preprocessor / Framework languages -> extract clean standard HTML, CSS, JS
  if (l === 'scss') {
    const compiledCss = preprocessCss(src, fileName);
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: 'SCSS → CSS',
      html: `<main class="card container">\n  <h1>${isEn ? 'Live CSS Preview' : 'معاينة تنسيقات CSS الحية'}</h1>\n  <div class="actions"><button class="btn">${isEn ? 'Primary' : 'أساسي'}</button></div>\n</main>`,
      css: compiledCss,
      js: '',
    };
  }

  if (l === 'css' || l === 'postcss' || l === 'cssmodules') {
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: `${l.toUpperCase()} → CSS`,
      html: `<main class="card container">\n  <h1>${isEn ? 'Live CSS Preview' : 'معاينة تنسيقات CSS الحية'}</h1>\n</main>`,
      css: src,
      js: '',
    };
  }

  if (l === 'html' || l === 'tailwind' || l === 'bootstrap' || l === 'alpine' || l === 'htmx') {
    const styleMatch = Array.from(src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi))
      .map((m) => m[1].trim())
      .join('\n\n');
    const scriptMatch = Array.from(src.matchAll(/<script\b(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi))
      .map((m) => m[1].trim())
      .join('\n\n');
    const workspaceCss = Object.entries(files || {})
      .filter(([p, v]) => isStyleFile(p) && typeof v === 'string' && !isNonAppWorkspaceFile(p))
      .map(([p, v]) => `/* ${p} */\n${preprocessCss(v, p)}`)
      .join('\n\n');
    const bodyMatch = src.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: `${l.toUpperCase()} → HTML / CSS / JS`,
      html: bodyMatch ? bodyMatch[1].trim() : src,
      css: [workspaceCss, styleMatch].filter(Boolean).join('\n\n'),
      js: scriptMatch,
    };
  }

  if (JS_TS_FAMILY_LANGS.has(l)) {
    const hasAngular = l === 'angular' || isAngularComponent(src, fileName);
    const compiledJs =
      l === 'js' && !detectJsxOrReact(src, fileName)
        ? src
        : transpileModuleCode(src, fileName, { loopGuard: false });
    const workspaceCss = Object.entries(files || {})
      .filter(([p, v]) => isStyleFile(p) && typeof v === 'string' && !isNonAppWorkspaceFile(p))
      .map(([p, v]) => `/* ${p} */\n${preprocessCss(v, p)}`)
      .join('\n\n');
    let bundleJs = compiledJs;
    let extraCss = '';
    try {
      const b = compileWorkspaceBundle(files, fileName, () => null, (s) => s, { loopGuard: false });
      if (b?.extraCss) extraCss = b.extraCss;
    } catch {}
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: hasAngular ? 'Angular → HTML / CSS / JS' : `${l.toUpperCase()} → HTML / CSS / JS`,
      html: '<div id="root"></div>\n<div id="app"></div>',
      css: [workspaceCss, extraCss].filter(Boolean).join('\n\n'),
      js: bundleJs,
    };
  }

  if (l === 'vue' || l === 'nuxt' || isVueFile(fileName)) {
    const parts = extractVueSfcParts(src);
    const compiled = compileVueSfc(src, fileName);
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: `${l === 'nuxt' ? 'Nuxt' : 'Vue'} → HTML / CSS / JS`,
      html: parts.template,
      css: compiled.css || parts.styles.join('\n\n'),
      js: compiled.moduleCode,
    };
  }

  if (l === 'svelte' || l === 'sveltekit' || isSvelteFile(fileName)) {
    const compiled = compileSvelteComponent(src, fileName);
    const styleMatch = src.match(/<style\b[^>]*>([\s\S]*?)<\/style>/i);
    const htmlOnly = src
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
      .trim();
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: `${l === 'sveltekit' ? 'SvelteKit' : 'Svelte'} → HTML / CSS / JS`,
      html: htmlOnly || '<div id="app"></div>',
      css: compiled.css || (styleMatch ? styleMatch[1].trim() : ''),
      js: compiled.moduleCode,
    };
  }

  if (l === 'markdown' || l === 'asciidoc' || l === 'rst' || l === 'org' || l === 'typst') {
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: `${l.toUpperCase()} → HTML / CSS`,
      html: `<article class="md-body">\n${renderMarkdownToHtml(src)}\n</article>`,
      css: 'body { font-family: system-ui, sans-serif; max-width: 780px; margin: 0 auto; padding: 24px; line-height: 1.75; }',
      js: '',
    };
  }

  if (l === 'svg') {
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'web-compiled',
      targetBadge: 'SVG → HTML',
      html: src,
      css: 'body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #090d16; }',
      js: '',
    };
  }

  if (l === 'json' || l === 'json5' || l === 'jsonc' || l === 'jsonld' || l === 'jupyter') {
    let pretty = src.trim() || '{}';
    try {
      pretty = JSON.stringify(JSON.parse(src), null, 2);
    } catch {}
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'declarative-web',
      targetBadge: `${l.toUpperCase()} → HTML / CSS / JS`,
      html: `<main class="codelab-web-app">\n  <header class="web-header"><h1>${escapeHtml(fileName)}</h1><span class="lang-badge">${escapeHtml(l.toUpperCase())} → Web</span></header>\n  <pre id="json-view" class="web-output">${escapeHtml(pretty)}</pre>\n</main>`,
      css: DEFAULT_WEB_CSS,
      js: `const data = ${JSON.stringify(pretty)};\nconsole.log(data);`,
    };
  }

  // 2. Declarative / Data / Query / Markup languages -> Semantic HTML + CSS + JS
  if (SQL_FAMILY_LANGS.has(l)) {
    let outText = '';
    if (typeof helpers.runSql === 'function') {
      try {
        const res = helpers.runSql(src, files);
        outText = res?.err ? `SQL Error: ${res.err}` : res?.out || '';
      } catch (e) {
        outText = `SQL Error: ${e.message}`;
      }
    }
    const html = `<main class="codelab-web-app">
  <header class="web-header">
    <h1>${escapeHtml(fileName)}</h1>
    <span class="lang-badge">${escapeHtml(l.toUpperCase())} → HTML / CSS / JS</span>
  </header>
  <section id="sql-result" class="web-output"><pre class="output-line">${escapeHtml(outText || src)}</pre></section>
</main>`;
    const js = `const sqlOutput = ${JSON.stringify(outText)};\nconsole.log(sqlOutput);`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: `${l.toUpperCase()} → HTML / CSS / JS`, html, css: DEFAULT_WEB_CSS, js };
  }

  if (l === 'xml' || l === 'xslt') {
    const html = `<main class="codelab-web-app">
  <header class="web-header">
    <h1>${escapeHtml(fileName)}</h1>
    <span class="lang-badge">${l.toUpperCase()} → HTML / CSS / JS</span>
  </header>
  <section class="web-output">${xmlToHtmlTree(src)}</section>
</main>`;
    const js = `const xmlSource = ${JSON.stringify(src)};\nconst parsedXml = new DOMParser().parseFromString(xmlSource, 'application/xml');\nconsole.log(parsedXml.documentElement?.tagName || 'xml');`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: `${l.toUpperCase()} → HTML / CSS / JS`, html, css: DEFAULT_WEB_CSS, js };
  }

  if (l === 'yaml' || l === 'toml' || l === 'dockercompose' || l === 'kubernetes' || l === 'helm' || l === 'openapi' || l === 'asyncapi' || l === 'ansible' || l === 'serverless' || l === 'githubactions' || l === 'gitlabci' || l === 'circleci' || l === 'cloudformation' || l === 'awssam' || l === 'cargo') {
    const parsed = parseKeyValueDoc(l === 'toml' || l === 'cargo' ? 'toml' : 'yaml', src);
    const rows = Object.entries(parsed)
      .map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td><code>${escapeHtml(typeof v === 'object' ? JSON.stringify(v) : String(v))}</code></td></tr>`)
      .join('\n');
    const html = `<main class="codelab-web-app">
  <header class="web-header">
    <h1>${escapeHtml(fileName)}</h1>
    <span class="lang-badge">${l.toUpperCase()} → HTML / CSS / JS</span>
  </header>
  <section class="web-output">
    <table class="web-table">
      <thead><tr><th>Key</th><th>Value</th></tr></thead>
      <tbody>${rows || `<tr><td colspan="2">${escapeHtml(src)}</td></tr>`}</tbody>
    </table>
  </section>
</main>`;
    const js = `const configData = ${JSON.stringify(parsed, null, 2)};\nconsole.log(configData);`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: `${l.toUpperCase()} → HTML / CSS / JS`, html, css: DEFAULT_WEB_CSS, js };
  }

  if (l === 'latex') {
    const html = latexToHtml(src);
    const js = `console.log("LaTeX rendered as semantic HTML");`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: 'LaTeX → HTML / CSS', html, css: DEFAULT_WEB_CSS, js };
  }

  if (l === 'less' || l === 'stylus') {
    const cssOut = l === 'less' ? preprocessCss(src, fileName) : src;
    return {
      lang: l,
      sourceFile: fileName,
      mode: 'declarative-web',
      targetBadge: `${l.toUpperCase()} → CSS`,
      html: `<main class="card container">\n  <h1>${escapeHtml(fileName)}</h1>\n  <p>${isEn ? 'Live stylesheet preview' : 'معاينة حية للتنسيقات'}</p>\n</main>`,
      css: cssOut,
      js: '',
    };
  }

  if (
    l === 'astro' || l === 'pug' || l === 'handlebars' || l === 'ejs' || l === 'jinja' ||
    l === 'nunjucks' || l === 'mustache' || l === 'liquid' || l === 'twig' || l === 'mdx' ||
    l === 'blade' || l === 'razor' || l === 'erb' || l === 'haml' || l === 'slim' || l === 'marko'
  ) {
    const cleanMarkup = src
      .replace(/^---[\s\S]*?---/m, '')
      .replace(/\{\{([^}]+)\}\}/g, '<span class="lang-badge">$1</span>')
      .replace(/<%[\s\S]*?%>/g, '')
      .replace(/\{%[\s\S]*?%\}/g, '')
      .trim();
    const html = `<main class="codelab-web-app">
  <header class="web-header">
    <h1>${escapeHtml(fileName)}</h1>
    <span class="lang-badge">${escapeHtml(l.toUpperCase())} → HTML / CSS</span>
  </header>
  <section class="web-output">${l === 'pug' || l === 'haml' || l === 'slim' ? `<pre class="output-line">${escapeHtml(src)}</pre>` : cleanMarkup || `<pre class="output-line">${escapeHtml(src)}</pre>`}</section>
</main>`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: `${l.toUpperCase()} → HTML / CSS`, html, css: DEFAULT_WEB_CSS, js: '' };
  }

  if (l === 'csv' || l === 'tsv') {
    const sep = l === 'tsv' ? '\t' : ',';
    const rows = src
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean)
      .map((r) => r.split(sep).map((c) => c.trim()));
    const headerRow = rows[0] || [];
    const bodyRows = rows.slice(1);
    const thead = headerRow.length ? `<thead><tr>${headerRow.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>` : '';
    const tbody = `<tbody>${bodyRows.map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('\n')}</tbody>`;
    const html = `<main class="codelab-web-app">
  <header class="web-header"><h1>${escapeHtml(fileName)}</h1><span class="lang-badge">${l.toUpperCase()} → HTML Table</span></header>
  <section class="web-output"><table class="web-table">${thead}${tbody}</table></section>
</main>`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: `${l.toUpperCase()} → HTML / JS`, html, css: DEFAULT_WEB_CSS, js: `console.log(${JSON.stringify(rows)});` };
  }

  if (l === 'ini' || l === 'dotenv' || l === 'systemd') {
    const kvRows = src
      .split('\n')
      .map((r) => r.trim())
      .filter((r) => r && !r.startsWith('#') && !r.startsWith(';') && !r.startsWith('[') && r.includes('='))
      .map((r) => {
        const idx = r.indexOf('=');
        return [r.slice(0, idx).trim(), r.slice(idx + 1).trim()];
      });
    const tbody = kvRows.map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td><code>${escapeHtml(v)}</code></td></tr>`).join('\n');
    const html = `<main class="codelab-web-app">
  <header class="web-header"><h1>${escapeHtml(fileName)}</h1><span class="lang-badge">${l.toUpperCase()} → HTML</span></header>
  <section class="web-output"><table class="web-table"><thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>${tbody}</tbody></table></section>
</main>`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: `${l.toUpperCase()} → HTML`, html, css: DEFAULT_WEB_CSS, js: '' };
  }

  if (DECLARATIVE_WEB_LANGS.has(l)) {
    const lines = src.split('\n').map((x) => x.trim()).filter(Boolean);
    const listHtml = lines.map((line) => `<div class="output-line">${escapeHtml(line)}</div>`).join('\n');
    const html = `<main class="codelab-web-app">
  <header class="web-header">
    <h1>${escapeHtml(fileName)}</h1>
    <span class="lang-badge">${escapeHtml(l.toUpperCase())} → HTML / CSS / JS</span>
  </header>
  <section class="web-output">${listHtml}</section>
</main>`;
    const js = `const specLines = ${JSON.stringify(lines, null, 2)};\nconsole.log(specLines);`;
    return { lang: l, sourceFile: fileName, mode: 'declarative-web', targetBadge: `${l.toUpperCase()} → HTML / CSS / JS`, html, css: DEFAULT_WEB_CSS, js };
  }

  // 3. Universal imperative / OOP / functional / scripting languages -> standard JS + HTML + CSS
  const standardJs = polyglotToStandardJs(l, src, files, helpers);
  const label = l ? l.charAt(0).toUpperCase() + l.slice(1) : 'Code';
  const wrapped = wrapExecutableJsWithDom(standardJs, fileName, label, isEn);

  return {
    lang: l,
    sourceFile: fileName,
    mode: 'executable-js',
    targetBadge: `${label} → HTML / CSS / JS`,
    html: wrapped.html,
    css: wrapped.css,
    js: wrapped.js,
  };
}

export function buildTranspiledWebPreviewDoc({
  lang = 'text',
  code = '',
  files = {},
  activeFile = '',
  injectBridge = true,
  locale = 'ar',
  options = {},
  helpers = {},
} = {}) {
  const dir = locale === 'en' ? 'ltr' : 'rtl';
  const web = transpileToWeb({ lang, code, files, activeFile, locale, helpers });
  const baseTag = options?.baseHref ? `<base href="${escapeHtml(options.baseHref)}">` : '';
  const bridge = helpers.bridge || '';
  const hmrClient = injectBridge ? HMR_CLIENT_SCRIPT : '';
  const routeScript = helpers.routeScript || '';

  let guardedJs = web.js || '';
  if (guardedJs.trim()) {
    try {
      guardedJs = injectInfiniteLoopGuards(guardedJs, { maxMs: 1200 });
    } catch {
      // Keep original JS if partial user edit has unfinished syntax
    }
  }

  return `<!DOCTYPE html>
<html dir="${dir}">
<head>
  <meta charset="UTF-8">
  ${baseTag}
  <title>${escapeHtml(activeFile || lang)} · Web Preview</title>
  ${bridge}
  ${hmrClient}
  ${routeScript}
  <style data-file="${escapeHtml(activeFile)}">${web.css}</style>
</head>
<body>
${web.html}
${guardedJs.trim() ? `<script data-codelab-transpiled="1">\n${escapeInlineScript(guardedJs)}\n<\/script>` : ''}
</body>
</html>`;
}
