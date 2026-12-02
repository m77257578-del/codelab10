// Comprehensive language & technology registry (260+ languages, frameworks & technologies),
// media detection, workspace templates, and developer metadata

export const MEDIA_EXT_TO_KIND = {
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  bmp: 'image',
  ico: 'image',
  avif: 'image',
  mp4: 'video',
  webm: 'video',
  mov: 'video',
  m4v: 'video',
  ogv: 'video',
  mp3: 'audio',
  wav: 'audio',
  ogg: 'audio',
  m4a: 'audio',
  aac: 'audio',
  flac: 'audio',
};

export const SPECIAL_FILE_TO_LANG = [
  [/^dockerfile(?:\..+)?$/i, 'dockerfile'],
  [/^docker-compose(?:\.[^.]+)?\.ya?ml$/i, 'dockercompose'],
  [/^compose\.ya?ml$/i, 'dockercompose'],
  [/^makefile(?:\..+)?$/i, 'makefile'],
  [/^\.env(?:\..+)?$/i, 'dotenv'],
  [/^cmakelists\.txt$/i, 'cmake'],
  [/^jenkinsfile$/i, 'jenkinsfile'],
  [/^vagrantfile$/i, 'vagrant'],
  [/^caddyfile$/i, 'caddyfile'],
  [/^\.htaccess$/i, 'apache'],
  [/^httpd\.conf$/i, 'apache'],
  [/^nginx\.conf$/i, 'nginx'],
  [/^chart\.ya?ml$/i, 'helm'],
  [/^values\.ya?ml$/i, 'helm'],
  [/^pom\.xml$/i, 'maven'],
  [/^build\.gradle(?:\.kts)?$/i, 'gradle'],
  [/^go\.mod$/i, 'gomod'],
  [/^cargo\.toml$/i, 'cargo'],
  [/^next\.config\.(?:js|mjs|ts)$/i, 'nextjs'],
  [/^nuxt\.config\.(?:js|ts)$/i, 'nuxt'],
  [/^svelte\.config\.(?:js|ts)$/i, 'sveltekit'],
  [/^vite\.config\.(?:js|ts|mjs)$/i, 'vite'],
  [/^tailwind\.config\.(?:js|ts|cjs|mjs)$/i, 'tailwind'],
  [/^postcss\.config\.(?:js|ts|cjs|mjs)$/i, 'postcss'],
  [/^ansible\.ya?ml$/i, 'ansible'],
  [/^playbook\.ya?ml$/i, 'ansible'],
  [/^serverless\.ya?ml$/i, 'serverless'],
  [/^openapi\.ya?ml$/i, 'openapi'],
  [/^swagger\.ya?ml$/i, 'openapi'],
  [/^asyncapi\.ya?ml$/i, 'asyncapi'],
  [/^\.gitlab-ci\.yml$/i, 'gitlabci'],
  [/^github-actions\.ya?ml$/i, 'githubactions'],
  [/^k8s(?:-[^.]+)?\.ya?ml$/i, 'kubernetes'],
  [/^deployment\.ya?ml$/i, 'kubernetes'],
];

export const COMPOUND_EXT_TO_LANG = [
  ['.blade.php', 'blade'],
  ['.component.ts', 'angular'],
  ['.module.ts', 'nestjs'],
  ['.next.tsx', 'nextjs'],
  ['.nuxt.vue', 'nuxt'],
  ['.kit.svelte', 'sveltekit'],
  ['.solid.tsx', 'solid'],
  ['.qwik.tsx', 'qwik'],
  ['.preact.jsx', 'preact'],
  ['.remix.tsx', 'remix'],
  ['.lit.ts', 'lit'],
  ['.alpine.html', 'alpine'],
  ['.htmx.html', 'htmx'],
  ['.tw.html', 'tailwind'],
  ['.bs.html', 'bootstrap'],
  ['.three.js', 'threejs'],
  ['.express.js', 'express'],
  ['.hono.ts', 'hono'],
  ['.trpc.ts', 'trpc'],
  ['.drizzle.ts', 'drizzle'],
  ['.deno.ts', 'deno'],
  ['.bun.ts', 'bun'],
  ['.rn.tsx', 'reactnative'],
  ['.compose.kt', 'jetpackcompose'],
  ['.swiftui.swift', 'swiftui'],
  ['.flutter.dart', 'flutter'],
  ['.pytorch.py', 'pytorch'],
  ['.tf.py', 'tensorflow'],
  ['.keras.py', 'keras'],
  ['.jax.py', 'jax'],
  ['.sklearn.py', 'sklearn'],
  ['.pandas.py', 'pandas'],
  ['.numpy.py', 'numpy'],
  ['.hf.py', 'huggingface'],
  ['.langchain.py', 'langchain'],
  ['.fastapi.py', 'fastapi'],
  ['.django.py', 'django'],
  ['.flask.py', 'flask'],
  ['.pyspark.py', 'pyspark'],
  ['.polars.py', 'polars'],
  ['.dbt.sql', 'dbt'],
  ['.pg.sql', 'postgresql'],
  ['.mysql.sql', 'mysql'],
  ['.sqlite.sql', 'sqlite'],
  ['.duck.sql', 'duckdb'],
  ['.plsql.sql', 'plsql'],
  ['.tsql.sql', 'tsql'],
  ['.ansible.yml', 'ansible'],
  ['.k8s.yaml', 'kubernetes'],
  ['.cfn.yaml', 'cloudformation'],
  ['.sam.yaml', 'awssam'],
  ['.circleci.yml', 'circleci'],
  ['.gha.yml', 'githubactions'],
  ['.pkr.hcl', 'packer'],
  ['.tofu.tf', 'opentofu'],
  ['.pulumi.ts', 'pulumi'],
  ['.anchor.rs', 'anchor'],
  ['.ink.rs', 'ink'],
  ['.css.ts', 'cssmodules'],
  ['.module.css', 'cssmodules'],
  ['.spec.ts', 'playwright'],
];

export const FILE_EXT_TO_LANG = {
  // Web & Templates
  html: 'html',
  htm: 'html',
  css: 'css',
  pcss: 'postcss',
  postcss: 'postcss',
  scss: 'scss',
  sass: 'scss',
  less: 'less',
  styl: 'stylus',
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
  astro: 'astro',
  pug: 'pug',
  jade: 'pug',
  hbs: 'handlebars',
  handlebars: 'handlebars',
  ejs: 'ejs',
  jinja: 'jinja',
  jinja2: 'jinja',
  j2: 'jinja',
  njk: 'nunjucks',
  mustache: 'mustache',
  liquid: 'liquid',
  cshtml: 'razor',
  razor: 'razor',
  erb: 'erb',
  haml: 'haml',
  slim: 'slim',
  marko: 'marko',
  twig: 'twig',
  mdx: 'mdx',
  coffee: 'coffeescript',
  ls: 'livescript',
  elm: 'elm',
  re: 'reasonml',
  rei: 'reasonml',
  res: 'rescript',
  resi: 'rescript',
  wat: 'wasm',
  wast: 'wasm',
  wgsl: 'wgsl',
  glsl: 'glsl',
  vert: 'glsl',
  frag: 'glsl',
  hlsl: 'hlsl',
  fx: 'hlsl',
  shader: 'shaderlab',
  svg: 'svg',

  // Systems & Core
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  mm: 'objcpp',
  cs: 'csharp',
  java: 'java',
  kt: 'kotlin',
  kts: 'kotlin',
  swift: 'swift',
  go: 'go',
  rs: 'rust',
  zig: 'zig',
  v: 'v',
  odin: 'odin',
  nim: 'nim',
  cr: 'crystal',
  d: 'd',
  adb: 'ada',
  ads: 'ada',
  pas: 'pascal',
  pp: 'pascal',
  f90: 'fortran',
  f95: 'fortran',
  f03: 'fortran',
  f: 'fortran',
  cob: 'cobol',
  cbl: 'cobol',
  asm: 'asm',
  s: 'asm',
  arm: 'armasm',
  riscv: 'riscv',
  ll: 'llvm',
  mojo: 'mojo',
  carbon: 'carbon',
  gleam: 'gleam',
  hs: 'haskell',
  lhs: 'haskell',
  purs: 'purescript',
  ml: 'ocaml',
  mli: 'ocaml',
  fs: 'fsharp',
  fsx: 'fsharp',
  erl: 'erlang',
  hrl: 'erlang',
  ex: 'elixir',
  exs: 'elixir',
  clj: 'clojure',
  cljs: 'clojure',
  cljc: 'clojure',
  scala: 'scala',
  sc: 'scala',
  lisp: 'lisp',
  lsp: 'lisp',
  el: 'lisp',
  scm: 'scheme',
  ss: 'scheme',
  rkt: 'racket',
  pro: 'prolog',
  plg: 'prolog',
  mercury: 'mercury',
  idr: 'idris',
  coq: 'coq',
  lean: 'lean',
  agda: 'agda',
  fth: 'forth',
  '4th': 'forth',
  st: 'smalltalk',
  e: 'eiffel',
  vala: 'vala',
  gs: 'genie',
  m: 'objc',
  hx: 'haxe',
  chpl: 'chapel',
  pony: 'pony',
  factor: 'factor',
  io: 'io',
  dyl: 'dylan',
  pike: 'pike',
  mod: 'modula2',
  sv: 'systemverilog',
  svh: 'systemverilog',
  vhd: 'vhdl',
  vhdl: 'vhdl',
  vlog: 'verilog',
  ballerina: 'ballerina',
  bal: 'ballerina',
  qs: 'qsharp',
  cls: 'apex',
  abap: 'abap',
  apl: 'apl',

  // Scripting & Scientific
  py: 'python',
  pyw: 'python',
  php: 'php',
  rb: 'ruby',
  pl: 'perl',
  pm: 'perl',
  lua: 'lua',
  luau: 'luau',
  sh: 'bash',
  bash: 'bash',
  zsh: 'zsh',
  fish: 'fish',
  ps1: 'powershell',
  psm1: 'powershell',
  bat: 'batch',
  cmd: 'batch',
  tcl: 'tcl',
  awk: 'awk',
  sed: 'sed',
  applescript: 'applescript',
  scpt: 'applescript',
  ahk: 'autohotkey',
  vbs: 'vbscript',
  vb: 'vb',
  groovy: 'groovy',
  gvy: 'groovy',
  bsh: 'beanshell',
  nu: 'nushell',
  rexx: 'rexx',
  feature: 'gherkin',
  robot: 'robotframework',
  exp: 'expect',
  wl: 'wolfram',
  wls: 'wolfram',
  oct: 'octave',
  matlab: 'matlab',
  sci: 'scilab',
  sce: 'scilab',
  sage: 'sagemath',

  // Data, Query, Markup & Config
  sql: 'sql',
  graphql: 'graphql',
  gql: 'graphql',
  prisma: 'prisma',
  cql: 'cypher',
  cypher: 'cypher',
  rq: 'sparql',
  sparql: 'sparql',
  kql: 'kusto',
  promql: 'promql',
  logql: 'logql',
  jq: 'jq',
  json: 'json',
  json5: 'json5',
  jsonc: 'jsonc',
  jsonld: 'jsonld',
  yaml: 'yaml',
  yml: 'yaml',
  toml: 'toml',
  xml: 'xml',
  xslt: 'xslt',
  xsl: 'xslt',
  xq: 'xquery',
  xquery: 'xquery',
  csv: 'csv',
  tsv: 'tsv',
  ini: 'ini',
  cfg: 'ini',
  env: 'dotenv',
  proto: 'protobuf',
  avsc: 'avro',
  thrift: 'thrift',
  capnp: 'capnp',
  fbs: 'flatbuffers',
  md: 'markdown',
  markdown: 'markdown',
  adoc: 'asciidoc',
  asciidoc: 'asciidoc',
  rst: 'rst',
  org: 'org',
  tex: 'latex',
  typ: 'typst',
  bib: 'bibtex',
  mmd: 'mermaid',
  mermaid: 'mermaid',
  puml: 'plantuml',
  plantuml: 'plantuml',
  dot: 'graphviz',
  gv: 'graphviz',
  http: 'http',
  rest: 'http',
  diff: 'diff',
  patch: 'diff',
  regex: 'regex',

  // AI / ML / Data Science
  r: 'r',
  rmd: 'r',
  jl: 'julia',
  stan: 'stan',
  sas: 'sas',
  sps: 'spss',
  do: 'stata',
  ipynb: 'jupyter',
  onnx: 'onnx',
  mlir: 'mlir',
  triton: 'triton',
  cu: 'cuda',
  cuh: 'cuda',
  cl: 'opencl',

  // Cloud, DevOps & Build
  tf: 'terraform',
  tfvars: 'terraform',
  hcl: 'terraform',
  bicep: 'bicep',
  nix: 'nix',
  scm_guix: 'guix',
  cmake: 'cmake',
  mk: 'makefile',
  meson: 'meson',
  bzl: 'bazel',
  gradle: 'gradle',
  cue: 'cue',
  dhall: 'dhall',
  jsonnet: 'jsonnet',
  star: 'starlark',
  pp_puppet: 'puppet',
  service: 'systemd',
  cron: 'cron',
  conf: 'nginx',
  caddy: 'caddyfile',
  envoy: 'envoy',
  traefik: 'traefik',

  // Mobile & Game Dev
  dart: 'dart',
  gd: 'gdscript',
  rpy: 'renpy',
  as: 'angelscript',
  love: 'love2d',
  p8: 'pico8',

  // Web3 & Blockchain
  sol: 'solidity',
  vy: 'vyper',
  move: 'move',
  cairo: 'cairo',
  fc: 'func',
  func: 'func',
  tact: 'tact',
  clar: 'clarity',
  sw: 'sway',
  cdc: 'cadence',
  tz: 'michelson',
  yul: 'yul',
  nr: 'noir',
  circom: 'circom',
  p4: 'p4',

  txt: 'text',
};

export const LANG_META = {
  // ======================== WEB & UI FRAMEWORKS ========================
  html: { label: 'HTML5', ext: 'html', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8" />\n  <title>صفحة جديدة</title>\n</head>\n<body>\n  <h1>مرحباً</h1>\n</body>\n</html>\n' },
  css: { label: 'CSS3', ext: 'css', category: 'web', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'body {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n}\n' },
  scss: { label: 'SCSS / Sass', ext: 'scss', category: 'web', runnable: true, preview: true, color: 'text-pink-500 dark:text-pink-400', starter: '$primary: #0ea5e9;\n\n.card {\n  border: 1px solid $primary;\n  padding: 16px;\n}\n' },
  less: { label: 'Less CSS', ext: 'less', category: 'web', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '@primary: #0ea5e9;\n\n.card {\n  border: 1px solid @primary;\n  padding: 16px;\n}\n' },
  stylus: { label: 'Stylus', ext: 'styl', category: 'web', runnable: true, preview: true, color: 'text-lime-600 dark:text-lime-400', starter: 'primary = #22c55e\n\n.card\n  border 1px solid primary\n  padding 16px\n' },
  postcss: { label: 'PostCSS', ext: 'pcss', category: 'web', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: '@custom-media --viewport-md (min-width: 768px);\n.panel {\n  display: grid;\n  gap: 1rem;\n}\n' },
  tailwind: { label: 'Tailwind CSS', ext: 'tw.html', defaultFile: 'index.tw.html', category: 'web', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: '<div class="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">\n  <div class="max-w-md w-full bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">\n    <h1 class="text-2xl font-bold text-sky-400 mb-2">Tailwind CSS</h1>\n    <p class="text-slate-300 text-sm">تصميم سريع ومرن باستخدام فئات Tailwind الجاهزة.</p>\n  </div>\n</div>\n' },
  bootstrap: { label: 'Bootstrap 5', ext: 'bs.html', defaultFile: 'index.bs.html', category: 'web', runnable: true, preview: true, color: 'text-purple-500 dark:text-purple-400', starter: '<div class="container py-5">\n  <div class="card shadow p-4">\n    <h2 class="text-primary">Bootstrap 5</h2>\n    <p class="text-muted">واجهة سريعة متجاوبة بنظام الشبكة.</p>\n    <button class="btn btn-primary">ابدأ الآن</button>\n  </div>\n</div>\n' },
  cssmodules: { label: 'CSS Modules', ext: 'module.css', defaultFile: 'Button.module.css', category: 'web', runnable: true, preview: true, color: 'text-sky-400', starter: '.btnPrimary {\n  background: #0284c7;\n  color: #ffffff;\n  padding: 10px 18px;\n  border-radius: 8px;\n  border: 0;\n}\n' },
  js: { label: 'JavaScript (ES2024)', ext: 'js', category: 'web', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: "console.log('Hello from JavaScript!');\n" },
  jsx: { label: 'React JSX', ext: 'jsx', category: 'web', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: "function App() {\n  return <h1>Hello React JSX!</h1>;\n}\nconsole.log(App());\n" },
  ts: { label: 'TypeScript', ext: 'ts', category: 'web', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: 'interface User {\n  name: string;\n  role: string;\n}\n\nconst greet = (user: User): string => `مرحباً ${user.name} (${user.role})`;\nconsole.log(greet({ name: "أحمد", role: "Developer" }));\n' },
  tsx: { label: 'React TSX', ext: 'tsx', category: 'web', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: 'type Item = { id: number; title: string };\nconst items: Item[] = [{ id: 1, title: "CodeLab" }];\nconsole.log(items);\n' },
  nextjs: { label: 'Next.js (App Router)', ext: 'next.tsx', defaultFile: 'page.next.tsx', category: 'web', runnable: true, preview: true, color: 'text-slate-800 dark:text-slate-100', starter: 'export default function HomePage() {\n  const features = ["App Router", "Server Components", "API Routes"];\n  return (\n    <main style={{ padding: 24, fontFamily: "system-ui" }}>\n      <h1>Next.js App</h1>\n      <ul>{features.map((f) => <li key={f}>{f}</li>)}</ul>\n    </main>\n  );\n}\n' },
  vue: { label: 'Vue 3 SFC', ext: 'vue', category: 'web', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: '<template>\n  <div class="card">\n    <h1>{{ title }}</h1>\n    <button @click="count++">العداد: {{ count }}</button>\n  </div>\n</template>\n\n<script setup>\nimport { ref } from "vue";\nconst title = ref("مرحباً من Vue 3");\nconst count = ref(0);\n</script>\n\n<style scoped>\n.card { padding: 24px; border-radius: 12px; font-family: system-ui, sans-serif; }\nbutton { padding: 8px 16px; border-radius: 8px; background: #42b883; color: #fff; border: 0; cursor: pointer; }\n</style>\n' },
  nuxt: { label: 'Nuxt 3', ext: 'nuxt.vue', defaultFile: 'app.nuxt.vue', category: 'web', runnable: true, preview: true, color: 'text-emerald-400', starter: '<template>\n  <main class="card">\n    <h1>Nuxt 3 Fullstack</h1>\n    <p>{{ message }}</p>\n  </main>\n</template>\n\n<script setup>\nimport { ref } from "vue";\nconst message = ref("Nitro + Universal Rendering");\n</script>\n' },
  svelte: { label: 'Svelte', ext: 'svelte', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<script>\n  let name = "Svelte";\n  let count = 0;\n  function increment() { count += 1; }\n</script>\n\n<main class="card">\n  <h1>Hello {name}!</h1>\n  <button on:click={increment}>Count: {count}</button>\n</main>\n\n<style>\n  .card { padding: 24px; font-family: system-ui, sans-serif; }\n  button { padding: 8px 16px; border-radius: 8px; background: #ff3e00; color: #fff; border: 0; cursor: pointer; }\n</style>\n' },
  sveltekit: { label: 'SvelteKit', ext: 'kit.svelte', defaultFile: 'page.kit.svelte', category: 'web', runnable: true, preview: true, color: 'text-orange-600 dark:text-orange-400', starter: '<script>\n  let route = "/dashboard";\n</script>\n\n<section class="card">\n  <h1>SvelteKit Route: {route}</h1>\n</section>\n' },
  angular: { label: 'Angular Component', ext: 'component.ts', defaultFile: 'app.component.ts', category: 'web', runnable: true, preview: true, color: 'text-red-600 dark:text-red-400', starter: '@Component({\n  selector: "app-root",\n  template: `<div class="card"><h1>{{ title }}</h1><p>Angular Standalone</p></div>`,\n  styles: [`.card { padding: 20px; border-radius: 12px; background: #1e293b; color: #fff; }`]\n})\nexport class AppComponent {\n  title = "Hello Angular!";\n}\n' },
  solid: { label: 'SolidJS', ext: 'solid.tsx', defaultFile: 'App.solid.tsx', category: 'web', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: 'function Counter() {\n  let count = 1;\n  return <div style={{ padding: 20 }}><h1>SolidJS Fine-Grained UI ({count})</h1></div>;\n}\nconsole.log("SolidJS Ready");\n' },
  qwik: { label: 'Qwik', ext: 'qwik.tsx', defaultFile: 'App.qwik.tsx', category: 'web', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: 'export default function App() {\n  return <main style={{ padding: 20 }}><h1>Qwik Resumable App</h1></main>;\n}\n' },
  astro: { label: 'Astro', ext: 'astro', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '---\nconst title = "Hello from Astro";\n---\n<main class="card">\n  <h1>{title}</h1>\n</main>\n' },
  preact: { label: 'Preact', ext: 'preact.jsx', defaultFile: 'App.preact.jsx', category: 'web', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: 'export default function App() {\n  return <div style={{ padding: 20 }}><h1>Preact 3KB Fast UI</h1></div>;\n}\n' },
  remix: { label: 'Remix', ext: 'remix.tsx', defaultFile: 'route.remix.tsx', category: 'web', runnable: true, preview: true, color: 'text-cyan-400', starter: 'export async function loader() {\n  return { message: "Remix Fullstack Loader" };\n}\nexport default function Route() {\n  return <h1>Remix Route Ready</h1>;\n}\n' },
  lit: { label: 'Lit Web Components', ext: 'lit.ts', defaultFile: 'element.lit.ts', category: 'web', runnable: true, preview: true, color: 'text-sky-500', starter: 'class HelloCard {\n  title = "Lit Web Component";\n  render() { return `<div class="card"><h2>${this.title}</h2></div>`; }\n}\nconsole.log(new HelloCard().render());\n' },
  alpine: { label: 'Alpine.js', ext: 'alpine.html', defaultFile: 'index.alpine.html', category: 'web', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: '<div x-data="{ count: 0 }" class="card">\n  <h1>Alpine.js</h1>\n  <button onclick="this.nextElementSibling.textContent = Number(this.nextElementSibling.textContent)+1">Increment</button>\n  <span>0</span>\n</div>\n' },
  htmx: { label: 'HTMX', ext: 'htmx.html', defaultFile: 'index.htmx.html', category: 'web', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: '<section class="card">\n  <h1>HTMX Hypermedia</h1>\n  <button hx-get="/api/hello" hx-swap="outerHTML">Load Fragment</button>\n</section>\n' },
  threejs: { label: 'Three.js / WebGL', ext: 'three.js', defaultFile: 'scene.three.js', category: 'web', runnable: true, preview: true, color: 'text-emerald-400', starter: '// Three.js 3D Scene Concept\nconst scene = { objects: ["Cube", "Sphere", "DirectionalLight"], fps: 60 };\nconsole.log("3D Scene Initialized:", scene);\n' },
  express: { label: 'Express.js', ext: 'express.js', defaultFile: 'server.express.js', category: 'web', runnable: true, preview: true, color: 'text-slate-600 dark:text-slate-300', starter: 'const routes = [{ method: "GET", path: "/api/health", status: 200 }];\nconsole.log("Express Server Routes:", routes);\n' },
  nestjs: { label: 'NestJS', ext: 'module.ts', defaultFile: 'app.module.ts', category: 'web', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: 'class AppController {\n  getHello(): string { return "Hello from NestJS!"; }\n}\nconsole.log(new AppController().getHello());\n' },
  hono: { label: 'Hono Edge API', ext: 'hono.ts', defaultFile: 'index.hono.ts', category: 'web', runnable: true, preview: true, color: 'text-orange-500', starter: 'const route = { path: "/api/v1/users", runtime: "Edge" };\nconsole.log("Hono Route:", route);\n' },
  trpc: { label: 'tRPC Router', ext: 'trpc.ts', defaultFile: 'router.trpc.ts', category: 'web', runnable: true, preview: true, color: 'text-sky-500', starter: 'type HelloInput = { name: string };\nconst greet = (input: HelloInput) => ({ greeting: `Hello ${input.name} from tRPC` });\nconsole.log(greet({ name: "CodeLab" }));\n' },
  deno: { label: 'Deno TypeScript', ext: 'deno.ts', defaultFile: 'main.deno.ts', category: 'web', runnable: true, preview: true, color: 'text-slate-700 dark:text-slate-200', starter: 'const info = { runtime: "Deno 2", typescript: true, secure: true };\nconsole.log(info);\n' },
  bun: { label: 'Bun Runtime', ext: 'bun.ts', defaultFile: 'index.bun.ts', category: 'web', runnable: true, preview: true, color: 'text-amber-400', starter: 'const serverInfo = { runtime: "Bun", speed: "Ultra-fast" };\nconsole.log(serverInfo);\n' },
  vite: { label: 'Vite Config', ext: 'vite.config.ts', defaultFile: 'vite.config.ts', category: 'web', runnable: true, preview: true, color: 'text-purple-500', starter: 'export default {\n  server: { port: 3000 },\n  build: { target: "esnext" }\n};\n' },
  playwright: { label: 'Playwright Test', ext: 'spec.ts', defaultFile: 'app.spec.ts', category: 'web', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'const testResult = { suite: "E2E Smoke", passed: 3, failed: 0 };\nconsole.log("Playwright Test Suite:", testResult);\n' },
  php: { label: 'PHP 8', ext: 'php', category: 'web', runnable: true, preview: true, color: 'text-indigo-400', starter: '<?php\n$app = "CodeLab PHP";\n$langs = ["PHP", "SQL", "JSON"];\n\necho "مرحباً من $app!\\n";\nforeach ($langs as $i => $lang) {\n  echo ($i + 1) . ". " . $lang . "\\n";\n}\n' },
  blade: { label: 'Laravel Blade', ext: 'blade.php', defaultFile: 'welcome.blade.php', category: 'web', runnable: true, preview: true, color: 'text-red-500 dark:text-red-400', starter: '<div class="card">\n  <h1>{{ $title ?? "Laravel Blade" }}</h1>\n  <p>@if(true) Blade Template Ready @endif</p>\n</div>\n' },
  pug: { label: 'Pug / Jade', ext: 'pug', category: 'web', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'doctype html\nhtml\n  body\n    h1 Hello from Pug!\n' },
  handlebars: { label: 'Handlebars', ext: 'hbs', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<div class="entry">\n  <h1>{{title}}</h1>\n  <p>{{body}}</p>\n</div>\n' },
  ejs: { label: 'EJS Template', ext: 'ejs', category: 'web', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: '<h1><%= title %></h1>\n<ul>\n  <% items.forEach((item) => { %>\n    <li><%= item %></li>\n  <% }); %>\n</ul>\n' },
  jinja: { label: 'Jinja2', ext: 'jinja', category: 'web', runnable: true, preview: true, color: 'text-red-500 dark:text-red-400', starter: '<h1>{{ title }}</h1>\n{% for item in items %}\n  <p>{{ item }}</p>\n{% endfor %}\n' },
  nunjucks: { label: 'Nunjucks', ext: 'njk', category: 'web', runnable: true, preview: true, color: 'text-emerald-600 dark:text-emerald-400', starter: '{% set title = "Nunjucks" %}\n<h1>{{ title }}</h1>\n' },
  mustache: { label: 'Mustache', ext: 'mustache', category: 'web', runnable: true, preview: true, color: 'text-amber-600', starter: '<section>\n  <h2>{{heading}}</h2>\n  {{#items}}<li>{{name}}</li>{{/items}}\n</section>\n' },
  liquid: { label: 'Shopify Liquid', ext: 'liquid', category: 'web', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: '{% assign store = "CodeLab Shop" %}\n<h1>{{ store }}</h1>\n' },
  twig: { label: 'Twig Template', ext: 'twig', category: 'web', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: '<section>\n  <h2>{{ heading|upper }}</h2>\n</section>\n' },
  razor: { label: 'ASP.NET Razor', ext: 'razor', category: 'web', runnable: true, preview: true, color: 'text-indigo-500', starter: '@page "/"\n<h1>Hello @Title</h1>\n@code { private string Title = "Blazor Razor"; }\n' },
  erb: { label: 'Ruby ERB', ext: 'erb', category: 'web', runnable: true, preview: true, color: 'text-rose-500', starter: '<h1><%= "Hello ERB" %></h1>\n' },
  haml: { label: 'Haml', ext: 'haml', category: 'web', runnable: true, preview: true, color: 'text-amber-500', starter: '%section.card\n  %h1 Hello Haml\n' },
  slim: { label: 'Slim Template', ext: 'slim', category: 'web', runnable: true, preview: true, color: 'text-teal-500', starter: 'main.card\n  h1 Hello Slim\n' },
  marko: { label: 'Marko', ext: 'marko', category: 'web', runnable: true, preview: true, color: 'text-sky-500', starter: 'class { onCreate() { this.state = { count: 0 }; } }\n<h1>Marko UI</h1>\n' },
  mdx: { label: 'MDX (React Markdown)', ext: 'mdx', category: 'web', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: '# Hello MDX\n\nInteractive **Markdown** + JSX component.\n\n<button>Click Me</button>\n' },
  coffeescript: { label: 'CoffeeScript', ext: 'coffee', category: 'web', runnable: true, preview: true, color: 'text-amber-700 dark:text-amber-400', starter: 'greet = (name) -> "Hello, #{name}!"\nconsole.log greet("CoffeeScript")\n' },
  livescript: { label: 'LiveScript', ext: 'ls', category: 'web', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'greet = (name) -> "Hello, #{name}!"\nconsole.log greet "LiveScript"\n' },
  elm: { label: 'Elm', ext: 'elm', category: 'web', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: 'module Main exposing (..)\nimport Html exposing (text)\n\nmain = text "Hello from Elm!"\n' },
  reasonml: { label: 'ReasonML', ext: 're', category: 'web', runnable: true, preview: true, color: 'text-rose-500', starter: 'let message = "Hello ReasonML!";\nJs.log(message);\n' },
  rescript: { label: 'ReScript', ext: 'res', category: 'web', runnable: true, preview: true, color: 'text-red-500', starter: 'let greeting = "Hello ReScript!"\nConsole.log(greeting)\n' },
  wasm: { label: 'WebAssembly (WAT)', ext: 'wat', category: 'web', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: '(module\n  (func (export "add") (param i32 i32) (result i32)\n    local.get 0\n    local.get 1\n    i32.add))\n' },
  wgsl: { label: 'WebGPU (WGSL)', ext: 'wgsl', category: 'web', runnable: true, preview: true, color: 'text-indigo-400', starter: '@fragment\nfn fs_main() -> @location(0) vec4<f32> {\n  return vec4<f32>(0.2, 0.7, 1.0, 1.0);\n}\n' },
  glsl: { label: 'GLSL Shader', ext: 'glsl', category: 'web', runnable: true, preview: true, color: 'text-cyan-400', starter: 'precision mediump float;\nuniform vec2 u_resolution;\nvoid main() {\n  gl_FragColor = vec4(0.1, 0.6, 0.95, 1.0);\n}\n' },
  hlsl: { label: 'HLSL Shader', ext: 'hlsl', category: 'web', runnable: true, preview: true, color: 'text-blue-400', starter: 'float4 PSMain(float2 uv : TEXCOORD0) : SV_TARGET {\n  return float4(uv.x, uv.y, 0.8, 1.0);\n}\n' },
  svg: { label: 'SVG Vector', ext: 'svg', category: 'web', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" width="200" height="120">\n  <rect width="200" height="120" rx="12" fill="#0f172a"/>\n  <circle cx="100" cy="60" r="32" fill="#0ea5e9"/>\n</svg>\n' },

  // ======================== SYSTEMS & CORE LANGUAGES ========================
  c: { label: 'C', ext: 'c', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello from C!" << endl;\n  return 0;\n}\n' },
  cpp: { label: 'C++', ext: 'cpp', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello from C++!" << endl;\n  return 0;\n}\n' },
  csharp: { label: 'C# (.NET)', ext: 'cs', category: 'systems', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: 'using System;\n\nclass Program {\n  static void Main() {\n    Console.WriteLine("Hello from C#!");\n  }\n}\n' },
  java: { label: 'Java', ext: 'java', defaultFile: 'Main.java', category: 'systems', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Java!");\n  }\n}\n' },
  kotlin: { label: 'Kotlin', ext: 'kt', category: 'systems', runnable: true, preview: true, color: 'text-purple-500 dark:text-purple-400', starter: 'fun main() {\n  val message = "Hello from Kotlin!"\n  println(message)\n}\n' },
  swift: { label: 'Swift', ext: 'swift', category: 'systems', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: 'import Foundation\n\nfunc greet(name: String) -> String {\n  return "Hello, \\(name)!"\n}\nprint(greet(name: "Swift"))\n' },
  go: { label: 'Go (Golang)', ext: 'go', category: 'systems', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello from Go!")\n}\n' },
  rust: { label: 'Rust', ext: 'rs', category: 'systems', runnable: true, preview: true, color: 'text-orange-600 dark:text-orange-400', starter: 'fn main() {\n    let lang = "Rust";\n    println!("Hello from {}!", lang);\n}\n' },
  zig: { label: 'Zig', ext: 'zig', category: 'systems', runnable: true, preview: true, color: 'text-orange-600 dark:text-orange-400', starter: 'const std = @import("std");\npub fn main() void {\n    std.debug.print("Hello from Zig!\\n", .{});\n}\n' },
  v: { label: 'V (Vlang)', ext: 'v', category: 'systems', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: 'fn main() {\n    println("Hello from V!")\n}\n' },
  odin: { label: 'Odin', ext: 'odin', category: 'systems', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'package main\nimport "core:fmt"\n\nmain :: proc() {\n    fmt.println("Hello from Odin!")\n}\n' },
  nim: { label: 'Nim', ext: 'nim', category: 'systems', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: 'echo "Hello from Nim!"\n' },
  crystal: { label: 'Crystal', ext: 'cr', category: 'systems', runnable: true, preview: true, color: 'text-slate-600 dark:text-slate-200', starter: 'puts "Hello from Crystal!"\n' },
  mojo: { label: 'Mojo', ext: 'mojo', category: 'systems', runnable: true, preview: true, color: 'text-orange-600 dark:text-orange-400', starter: 'fn main():\n    print("Hello from Mojo!")\n' },
  carbon: { label: 'Carbon', ext: 'carbon', category: 'systems', runnable: true, preview: true, color: 'text-slate-500', starter: 'package Main api;\nfn Run() -> i32 {\n  return 0;\n}\n' },
  gleam: { label: 'Gleam', ext: 'gleam', category: 'systems', runnable: true, preview: true, color: 'text-pink-500 dark:text-pink-400', starter: 'import gleam/io\n\npub fn main() {\n  io.println("Hello from Gleam!")\n}\n' },
  d: { label: 'D Language', ext: 'd', category: 'systems', runnable: true, preview: true, color: 'text-red-600 dark:text-red-400', starter: 'import std.stdio;\n\nvoid main() {\n    writeln("Hello from D!");\n}\n' },
  ada: { label: 'Ada', ext: 'adb', category: 'systems', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'with Ada.Text_IO;\nprocedure Hello is\nbegin\n  Ada.Text_IO.Put_Line("Hello from Ada!");\nend Hello;\n' },
  pascal: { label: 'Pascal / Delphi', ext: 'pas', category: 'systems', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: 'program Hello;\nbegin\n  writeln(\'Hello from Pascal!\');\nend.\n' },
  fortran: { label: 'Fortran', ext: 'f90', category: 'systems', runnable: true, preview: true, color: 'text-indigo-400', starter: 'program hello\n  print *, "Hello from Fortran!"\nend program hello\n' },
  cobol: { label: 'COBOL', ext: 'cob', category: 'systems', runnable: true, preview: true, color: 'text-sky-700 dark:text-sky-400', starter: '       IDENTIFICATION DIVISION.\n       PROGRAM-ID. HELLO.\n       PROCEDURE DIVISION.\n           DISPLAY "Hello from COBOL!".\n           STOP RUN.\n' },
  asm: { label: 'Assembly x86 (GAS)', ext: 'asm', category: 'systems', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: '.global _start\n.text\n_start:\n    mov $60, %rax\n    xor %rdi, %rdi\n    syscall\n' },
  armasm: { label: 'ARM64 Assembly', ext: 'arm', category: 'systems', runnable: true, preview: true, color: 'text-cyan-600', starter: '.global _start\n_start:\n    mov x0, #0\n    mov x8, #93\n    svc #0\n' },
  riscv: { label: 'RISC-V Assembly', ext: 'riscv', category: 'systems', runnable: true, preview: true, color: 'text-emerald-600', starter: '.global _start\n_start:\n    li a7, 93\n    ecall\n' },
  llvm: { label: 'LLVM IR', ext: 'll', category: 'systems', runnable: true, preview: true, color: 'text-blue-500', starter: 'define i32 @main() {\n  ret i32 0\n}\n' },
  haskell: { label: 'Haskell', ext: 'hs', category: 'systems', runnable: true, preview: true, color: 'text-purple-500 dark:text-purple-400', starter: 'main :: IO ()\nmain = putStrLn "Hello from Haskell!"\n' },
  purescript: { label: 'PureScript', ext: 'purs', category: 'systems', runnable: true, preview: true, color: 'text-indigo-400', starter: 'module Main where\neffect = "Hello PureScript"\n' },
  ocaml: { label: 'OCaml', ext: 'ml', category: 'systems', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: 'print_endline "Hello from OCaml!";;\n' },
  fsharp: { label: 'F#', ext: 'fs', category: 'systems', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'printfn "Hello from F#!"\n' },
  erlang: { label: 'Erlang', ext: 'erl', category: 'systems', runnable: true, preview: true, color: 'text-fuchsia-500 dark:text-fuchsia-400', starter: '-module(main).\n-export([start/0]).\n\nstart() ->\n  io:format("Hello from Erlang!~n").\n' },
  elixir: { label: 'Elixir', ext: 'ex', category: 'systems', runnable: true, preview: true, color: 'text-purple-500 dark:text-purple-400', starter: 'IO.puts "Hello from Elixir!"\n' },
  clojure: { label: 'Clojure', ext: 'clj', category: 'systems', runnable: true, preview: true, color: 'text-green-500 dark:text-green-400', starter: '(defn greet [name]\n  (str "Hello, " name "!"))\n\n(println (greet "Clojure"))\n' },
  scala: { label: 'Scala', ext: 'scala', category: 'systems', runnable: true, preview: true, color: 'text-red-500 dark:text-red-400', starter: 'object Main extends App {\n  println("Hello from Scala!")\n}\n' },
  lisp: { label: 'Common Lisp', ext: 'lisp', category: 'systems', runnable: true, preview: true, color: 'text-slate-600 dark:text-slate-300', starter: '(defun greet (name)\n  (format t "Hello, ~A!~%" name))\n(greet "Lisp")\n' },
  scheme: { label: 'Scheme', ext: 'scm', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '(define (square x) (* x x))\n(display (square 7))\n(newline)\n' },
  racket: { label: 'Racket', ext: 'rkt', category: 'systems', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: '#lang racket\n(displayln "Hello from Racket!")\n' },
  prolog: { label: 'Prolog', ext: 'pro', category: 'systems', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'language(prolog).\n?- write(\'Hello from Prolog!\'), nl.\n' },
  mercury: { label: 'Mercury', ext: 'mercury', category: 'systems', runnable: true, preview: true, color: 'text-sky-500', starter: ':- module hello.\n:- interface.\n:- import_module io.\n:- pred main(io::di, io::uo) is det.\n' },
  idris: { label: 'Idris 2', ext: 'idr', category: 'systems', runnable: true, preview: true, color: 'text-red-500', starter: 'module Main\nmain : IO ()\nmain = putStrLn "Hello from Idris 2!"\n' },
  coq: { label: 'Coq Proof Assistant', ext: 'coq', category: 'systems', runnable: true, preview: true, color: 'text-orange-500', starter: 'Theorem plus_O_n : forall n : nat, 0 + n = n.\nProof. intros n. reflexivity. Qed.\n' },
  lean: { label: 'Lean 4', ext: 'lean', category: 'systems', runnable: true, preview: true, color: 'text-blue-500', starter: 'def main : IO Unit :=\n  IO.println "Hello from Lean 4!"\n' },
  agda: { label: 'Agda', ext: 'agda', category: 'systems', runnable: true, preview: true, color: 'text-amber-500', starter: 'module Hello where\npostulate String : Set\n' },
  forth: { label: 'Forth', ext: 'fth', category: 'systems', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: ': GREET ." Hello from Forth!" CR ;\nGREET\n' },
  smalltalk: { label: 'Smalltalk', ext: 'st', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: 'Transcript show: \'Hello from Smalltalk!\'; cr.\n' },
  eiffel: { label: 'Eiffel', ext: 'e', category: 'systems', runnable: true, preview: true, color: 'text-cyan-600', starter: 'class HELLO create make feature make do print ("Hello Eiffel%N") end end\n' },
  vala: { label: 'Vala', ext: 'vala', category: 'systems', runnable: true, preview: true, color: 'text-purple-500', starter: 'void main () {\n    print ("Hello from Vala!\\n");\n}\n' },
  genie: { label: 'Genie', ext: 'gs', category: 'systems', runnable: true, preview: true, color: 'text-violet-500', starter: 'init\n    print "Hello from Genie!"\n' },
  objc: { label: 'Objective-C', ext: 'm', category: 'systems', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: '#import <Foundation/Foundation.h>\n\nint main() {\n    NSLog(@"Hello from Objective-C!");\n    return 0;\n}\n' },
  haxe: { label: 'Haxe', ext: 'hx', category: 'systems', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: 'class Main {\n  static function main() {\n    trace("Hello from Haxe!");\n  }\n}\n' },
  chapel: { label: 'Chapel', ext: 'chpl', category: 'systems', runnable: true, preview: true, color: 'text-emerald-500', starter: 'writeln("Hello from Chapel parallel computing!");\n' },
  pony: { label: 'Pony', ext: 'pony', category: 'systems', runnable: true, preview: true, color: 'text-amber-500', starter: 'actor Main\n  new create(env: Env) =>\n    env.out.print("Hello from Pony!")\n' },
  factor: { label: 'Factor', ext: 'factor', category: 'systems', runnable: true, preview: true, color: 'text-slate-500', starter: 'USING: io ;\n"Hello from Factor!" print\n' },
  io: { label: 'Io Language', ext: 'io', category: 'systems', runnable: true, preview: true, color: 'text-sky-500', starter: '"Hello from Io!" println\n' },
  dylan: { label: 'Dylan', ext: 'dyl', category: 'systems', runnable: true, preview: true, color: 'text-teal-500', starter: 'format-out("Hello from Dylan!\\n");\n' },
  pike: { label: 'Pike', ext: 'pike', category: 'systems', runnable: true, preview: true, color: 'text-blue-400', starter: 'int main() {\n    write("Hello from Pike!\\n");\n    return 0;\n}\n' },
  modula2: { label: 'Modula-2', ext: 'mod', category: 'systems', runnable: true, preview: true, color: 'text-indigo-400', starter: 'MODULE Hello;\nFROM InOut IMPORT WriteString, WriteLn;\nBEGIN\n  WriteString("Hello Modula-2!"); WriteLn;\nEND Hello.\n' },
  systemverilog: { label: 'SystemVerilog', ext: 'sv', category: 'systems', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: 'module top;\n  initial begin\n    $display("Hello from SystemVerilog!");\n  end\nendmodule\n' },
  verilog: { label: 'Verilog HDL', ext: 'vlog', category: 'systems', runnable: true, preview: true, color: 'text-cyan-500', starter: 'module hello;\n  initial $display("Hello Verilog!");\nendmodule\n' },
  vhdl: { label: 'VHDL', ext: 'vhd', category: 'systems', runnable: true, preview: true, color: 'text-emerald-600 dark:text-emerald-400', starter: 'library IEEE;\nuse IEEE.STD_LOGIC_1164.ALL;\nentity main is\nend main;\n' },
  ballerina: { label: 'Ballerina', ext: 'bal', category: 'systems', runnable: true, preview: true, color: 'text-cyan-400', starter: 'import ballerina/io;\n\npublic function main() {\n    io:println("Hello Ballerina Cloud Native!");\n}\n' },
  qsharp: { label: 'Q# (Quantum)', ext: 'qs', category: 'systems', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: 'namespace QuantumHello {\n    @EntryPoint()\n    operation SayHello() : Unit {\n        Message("Hello from Q# Quantum!");\n    }\n}\n' },
  apex: { label: 'Salesforce Apex', ext: 'cls', category: 'systems', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'public class HelloApex {\n    public static void run() {\n        System.debug("Hello from Salesforce Apex!");\n    }\n}\n' },
  abap: { label: 'SAP ABAP', ext: 'abap', category: 'systems', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'REPORT ZHELLO_ABAP.\nWRITE: \'Hello from SAP ABAP!\'.\n' },
  apl: { label: 'APL', ext: 'apl', category: 'systems', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: "⎕ ← 'Hello from APL!'\n" },

  // ======================== SCRIPTING & AUTOMATION ========================
  python: { label: 'Python 3', ext: 'py', category: 'scripting', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'def main():\n    print("Hello from Python!")\n\nif __name__ == "__main__":\n    main()\n' },
  fastapi: { label: 'FastAPI (Python)', ext: 'fastapi.py', defaultFile: 'main.fastapi.py', category: 'scripting', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: 'def get_health():\n    return {"status": "ok", "framework": "FastAPI"}\n\nprint("FastAPI Endpoint:", get_health())\n' },
  django: { label: 'Django (Python)', ext: 'django.py', defaultFile: 'views.django.py', category: 'scripting', runnable: true, preview: true, color: 'text-emerald-700 dark:text-emerald-400', starter: 'def home_view(request=None):\n    return {"title": "Django App", "status": 200}\n\nprint("Django View:", home_view())\n' },
  flask: { label: 'Flask (Python)', ext: 'flask.py', defaultFile: 'app.flask.py', category: 'scripting', runnable: true, preview: true, color: 'text-slate-600 dark:text-slate-300', starter: 'def index():\n    return "<h1>Hello from Flask!</h1>"\n\nprint(index())\n' },
  ruby: { label: 'Ruby', ext: 'rb', category: 'scripting', runnable: true, preview: true, color: 'text-red-500 dark:text-red-400', starter: 'def greet(name)\n  "Hello, #{name}!"\nend\n\nputs greet("Ruby")\n' },
  perl: { label: 'Perl', ext: 'pl', category: 'scripting', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: 'use strict;\nuse warnings;\nprint "Hello from Perl!\\n";\n' },
  lua: { label: 'Lua', ext: 'lua', category: 'scripting', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: 'local function greet(name)\n  print("Hello " .. name)\nend\n\ngreet("Lua")\n' },
  bash: { label: 'Bash / Shell', ext: 'sh', category: 'scripting', runnable: true, preview: true, color: 'text-lime-600 dark:text-lime-400', starter: '#!/usr/bin/env bash\necho "Hello from Bash"\n' },
  zsh: { label: 'Zsh Shell', ext: 'zsh', category: 'scripting', runnable: true, preview: true, color: 'text-green-500', starter: '#!/usr/bin/env zsh\necho "Hello from Zsh!"\n' },
  fish: { label: 'Fish Shell', ext: 'fish', category: 'scripting', runnable: true, preview: true, color: 'text-orange-400', starter: '#!/usr/bin/env fish\necho "Hello from Fish Shell!"\n' },
  nushell: { label: 'Nushell', ext: 'nu', category: 'scripting', runnable: true, preview: true, color: 'text-emerald-400', starter: 'print "Hello from Nushell!"\n' },
  powershell: { label: 'PowerShell', ext: 'ps1', category: 'scripting', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: '$name = "CodeLab"\nWrite-Output "Hello from $name"\n' },
  batch: { label: 'Windows Batch', ext: 'bat', category: 'scripting', runnable: true, preview: true, color: 'text-slate-500', starter: '@echo off\necho Hello from Windows Batch!\n' },
  tcl: { label: 'Tcl', ext: 'tcl', category: 'scripting', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: 'puts "Hello from Tcl!"\n' },
  awk: { label: 'AWK', ext: 'awk', category: 'scripting', runnable: true, preview: true, color: 'text-amber-500', starter: 'BEGIN { print "Hello from AWK!" }\n' },
  sed: { label: 'Sed Script', ext: 'sed', category: 'scripting', runnable: true, preview: true, color: 'text-lime-500', starter: 's/hello/world/g\n' },
  applescript: { label: 'AppleScript', ext: 'applescript', category: 'scripting', runnable: true, preview: true, color: 'text-sky-500', starter: 'display dialog "Hello from AppleScript!"\n' },
  autohotkey: { label: 'AutoHotkey', ext: 'ahk', category: 'scripting', runnable: true, preview: true, color: 'text-emerald-500', starter: 'MsgBox, Hello from AutoHotkey!\n' },
  vbscript: { label: 'VBScript', ext: 'vbs', category: 'scripting', runnable: true, preview: true, color: 'text-blue-500', starter: 'WScript.Echo "Hello from VBScript!"\n' },
  vb: { label: 'Visual Basic .NET', ext: 'vb', category: 'scripting', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'Module Program\n  Sub Main()\n    Console.WriteLine("Hello from VB.NET!")\n  End Sub\nEnd Module\n' },
  groovy: { label: 'Groovy', ext: 'groovy', category: 'scripting', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: 'println "Hello from Groovy!"\n' },
  beanshell: { label: 'BeanShell', ext: 'bsh', category: 'scripting', runnable: true, preview: true, color: 'text-amber-600', starter: 'print("Hello from BeanShell!");\n' },
  rexx: { label: 'REXX', ext: 'rexx', category: 'scripting', runnable: true, preview: true, color: 'text-indigo-500', starter: '/* REXX */\nsay "Hello from REXX!"\n' },
  gherkin: { label: 'Gherkin (BDD)', ext: 'feature', category: 'scripting', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'Feature: Live Preview\n  Scenario: Render HTML page\n    Given an index.html file\n    When I click Run\n    Then the preview updates immediately\n' },
  robotframework: { label: 'Robot Framework', ext: 'robot', category: 'scripting', runnable: true, preview: true, color: 'text-cyan-500', starter: '*** Test Cases ***\nHello Test\n    Log    Hello from Robot Framework!\n' },
  expect: { label: 'Expect', ext: 'exp', category: 'scripting', runnable: true, preview: true, color: 'text-teal-500', starter: '#!/usr/bin/expect\nsend_user "Hello from Expect!\\n"\n' },
  wolfram: { label: 'Wolfram Language', ext: 'wl', category: 'scripting', runnable: true, preview: true, color: 'text-red-500', starter: 'Print["Hello from Wolfram Language!"]\n' },
  octave: { label: 'GNU Octave', ext: 'oct', category: 'scripting', runnable: true, preview: true, color: 'text-sky-500', starter: 'disp("Hello from GNU Octave!");\n' },
  matlab: { label: 'MATLAB', ext: 'matlab', category: 'scripting', runnable: true, preview: true, color: 'text-orange-500', starter: 'disp("Hello from MATLAB!");\n' },
  scilab: { label: 'Scilab', ext: 'sci', category: 'scripting', runnable: true, preview: true, color: 'text-blue-500', starter: 'disp("Hello from Scilab!");\n' },
  sagemath: { label: 'SageMath', ext: 'sage', category: 'scripting', runnable: true, preview: true, color: 'text-indigo-500', starter: 'print("Hello from SageMath!")\n' },

  // ======================== DATA, QUERY, MARKUP & CONFIG ========================
  sql: { label: 'SQL (ANSI)', ext: 'sql', category: 'data', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'CREATE TABLE users (\n  id INTEGER PRIMARY KEY,\n  username TEXT NOT NULL,\n  role TEXT\n);\n\nINSERT INTO users (id, username, role) VALUES (1, \'ahmed\', \'admin\'), (2, \'sara\', \'developer\');\n\nSELECT id, username, role\nFROM users\nORDER BY id ASC;\n' },
  postgresql: { label: 'PostgreSQL', ext: 'pg.sql', defaultFile: 'query.pg.sql', category: 'data', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: 'CREATE TABLE logs (id INTEGER PRIMARY KEY, event TEXT);\nINSERT INTO logs (id, event) VALUES (1, \'deploy_success\');\nSELECT * FROM logs;\n' },
  mysql: { label: 'MySQL / MariaDB', ext: 'mysql.sql', defaultFile: 'query.mysql.sql', category: 'data', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'CREATE TABLE orders (id INTEGER PRIMARY KEY, total REAL);\nINSERT INTO orders (id, total) VALUES (1, 199.99);\nSELECT * FROM orders;\n' },
  sqlite: { label: 'SQLite', ext: 'sqlite.sql', defaultFile: 'db.sqlite.sql', category: 'data', runnable: true, preview: true, color: 'text-cyan-500', starter: 'CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT);\nINSERT INTO notes (id, body) VALUES (1, \'Offline SQLite Ready\');\nSELECT * FROM notes;\n' },
  plsql: { label: 'Oracle PL/SQL', ext: 'plsql.sql', defaultFile: 'proc.plsql.sql', category: 'data', runnable: true, preview: true, color: 'text-red-500', starter: 'SELECT \'Oracle PL/SQL Ready\' AS status;\n' },
  tsql: { label: 'SQL Server T-SQL', ext: 'tsql.sql', defaultFile: 'query.tsql.sql', category: 'data', runnable: true, preview: true, color: 'text-indigo-500', starter: 'SELECT \'Microsoft T-SQL Ready\' AS engine;\n' },
  graphql: { label: 'GraphQL', ext: 'graphql', category: 'data', runnable: true, preview: true, color: 'text-pink-600 dark:text-pink-400', starter: 'type Query {\n  hello: String\n}\n' },
  prisma: { label: 'Prisma ORM Schema', ext: 'prisma', category: 'data', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: 'datasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\nmodel User {\n  id    Int     @id @default(autoincrement())\n  email String  @unique\n  name  String?\n}\n' },
  drizzle: { label: 'Drizzle ORM', ext: 'drizzle.ts', defaultFile: 'schema.drizzle.ts', category: 'data', runnable: true, preview: true, color: 'text-lime-500', starter: 'const usersTable = { name: "users", columns: ["id", "email", "createdAt"] };\nconsole.log("Drizzle Schema:", usersTable);\n' },
  cypher: { label: 'Cypher (Neo4j)', ext: 'cql', category: 'data', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: 'MATCH (u:User)-[:CREATED]->(p:Project)\nRETURN u.name, p.title\nLIMIT 10;\n' },
  sparql: { label: 'SPARQL', ext: 'rq', category: 'data', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: 'PREFIX schema: <http://schema.org/>\nSELECT ?name WHERE {\n  ?person schema:name ?name .\n} LIMIT 10\n' },
  kusto: { label: 'Kusto (KQL)', ext: 'kql', category: 'data', runnable: true, preview: true, color: 'text-emerald-400', starter: 'traces\n| summarize Count=count() by bin(timestamp, 1h)\n| order by Count desc\n' },
  promql: { label: 'PromQL (Prometheus)', ext: 'promql', category: 'data', runnable: true, preview: true, color: 'text-orange-500', starter: 'rate(http_requests_total{status="200"}[5m])\n' },
  logql: { label: 'LogQL (Grafana Loki)', ext: 'logql', category: 'data', runnable: true, preview: true, color: 'text-amber-500', starter: '{app="codelab"} |= "error" | json\n' },
  jq: { label: 'jq Filter', ext: 'jq', category: 'data', runnable: true, preview: true, color: 'text-teal-400', starter: '.users[] | {name: .name, role: .role}\n' },
  json: { label: 'JSON', ext: 'json', category: 'data', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: '{\n  "name": "codelab-project",\n  "version": "1.0.0",\n  "languages": ["JSON", "SQL", "PHP", "Python", "JS"]\n}\n' },
  json5: { label: 'JSON5', ext: 'json5', category: 'data', runnable: true, preview: true, color: 'text-teal-400', starter: '{\n  // Comments allowed in JSON5\n  name: "codelab",\n  features: ["trailing-commas", "comments"],\n}\n' },
  jsonc: { label: 'JSON with Comments', ext: 'jsonc', category: 'data', runnable: true, preview: true, color: 'text-cyan-500', starter: '{\n  // Editor config\n  "tabSize": 2,\n  "wordWrap": true\n}\n' },
  jsonld: { label: 'JSON-LD (Schema.org)', ext: 'jsonld', category: 'data', runnable: true, preview: true, color: 'text-emerald-500', starter: '{\n  "@context": "https://schema.org",\n  "@type": "SoftwareApplication",\n  "name": "CodeLab IDE"\n}\n' },
  yaml: { label: 'YAML', ext: 'yaml', category: 'data', runnable: true, preview: true, color: 'text-rose-400', starter: 'name: codelab\nservices:\n  web:\n    port: 3000\n' },
  toml: { label: 'TOML', ext: 'toml', category: 'data', runnable: true, preview: true, color: 'text-orange-400', starter: '[package]\nname = "codelab"\nversion = "0.1.0"\n' },
  xml: { label: 'XML', ext: 'xml', category: 'data', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <item>CodeLab</item>\n</root>\n' },
  xslt: { label: 'XSLT', ext: 'xslt', category: 'data', runnable: true, preview: true, color: 'text-amber-500', starter: '<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">\n  <xsl:template match="/"><h1>Transformed</h1></xsl:template>\n</xsl:stylesheet>\n' },
  xquery: { label: 'XQuery', ext: 'xq', category: 'data', runnable: true, preview: true, color: 'text-blue-400', starter: 'for $x in (1, 2, 3) return <num>{$x}</num>\n' },
  csv: { label: 'CSV Table', ext: 'csv', category: 'data', runnable: true, preview: true, color: 'text-emerald-600 dark:text-emerald-400', starter: 'id,name,language,category\n1,CodeLab,TypeScript,web\n2,Pyodide,Python,systems\n' },
  tsv: { label: 'TSV Table', ext: 'tsv', category: 'data', runnable: true, preview: true, color: 'text-green-500', starter: 'id\tname\tstatus\n1\tAPI\tOK\n2\tPreview\tReady\n' },
  ini: { label: 'INI / Config', ext: 'ini', category: 'data', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: '[app]\nname = CodeLab IDE\nport = 3000\ndebug = false\n' },
  dotenv: { label: '.env (Env Vars)', ext: 'env', defaultFile: '.env', category: 'data', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: 'APP_NAME=CodeLab\nPORT=3000\nNODE_ENV=production\n' },
  protobuf: { label: 'Protocol Buffers', ext: 'proto', category: 'data', runnable: true, preview: true, color: 'text-blue-400', starter: 'syntax = "proto3";\npackage codelab;\n\nmessage User {\n  string name = 1;\n  int32 id = 2;\n}\n' },
  avro: { label: 'Apache Avro', ext: 'avsc', category: 'data', runnable: true, preview: true, color: 'text-sky-500', starter: '{\n  "type": "record",\n  "name": "Event",\n  "fields": [{"name": "id", "type": "string"}]\n}\n' },
  thrift: { label: 'Apache Thrift', ext: 'thrift', category: 'data', runnable: true, preview: true, color: 'text-purple-400', starter: 'struct User {\n  1: i32 id,\n  2: string name\n}\n' },
  capnp: { label: "Cap'n Proto", ext: 'capnp', category: 'data', runnable: true, preview: true, color: 'text-amber-500', starter: '@0xdbb9ad1f14bf0b36;\nstruct Person {\n  name @0 :Text;\n}\n' },
  flatbuffers: { label: 'FlatBuffers', ext: 'fbs', category: 'data', runnable: true, preview: true, color: 'text-indigo-400', starter: 'namespace CodeLab;\ntable Monster {\n  name: string;\n  hp: short = 100;\n}\n' },
  markdown: { label: 'Markdown', ext: 'md', category: 'data', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: '# عنوان المستند\n\nاكتب ملاحظاتك هنا باستخدام **Markdown**.\n' },
  asciidoc: { label: 'AsciiDoc', ext: 'adoc', category: 'data', runnable: true, preview: true, color: 'text-rose-500', starter: '= CodeLab Docs\n\n== Overview\nWrite technical documentation in *AsciiDoc*.\n' },
  rst: { label: 'reStructuredText', ext: 'rst', category: 'data', runnable: true, preview: true, color: 'text-sky-500', starter: 'CodeLab Title\n=============\n\nDocumentation in **reStructuredText**.\n' },
  org: { label: 'Emacs Org-mode', ext: 'org', category: 'data', runnable: true, preview: true, color: 'text-teal-500', starter: '* TODO Build CodeLab Project\n** DONE Setup Editor\n' },
  latex: { label: 'LaTeX', ext: 'tex', category: 'data', runnable: true, preview: true, color: 'text-teal-600 dark:text-teal-400', starter: '\\documentclass{article}\n\\begin{document}\nHello from LaTeX!\n\\end{document}\n' },
  typst: { label: 'Typst', ext: 'typ', category: 'data', runnable: true, preview: true, color: 'text-cyan-500', starter: '= CodeLab Document\nModern typesetting with *Typst*.\n' },
  bibtex: { label: 'BibTeX', ext: 'bib', category: 'data', runnable: true, preview: true, color: 'text-emerald-500', starter: '@article{codelab2026,\n  author = {Mahmoud Medhat},\n  title = {In-Browser IDE},\n  year = {2026}\n}\n' },
  mermaid: { label: 'Mermaid Diagram', ext: 'mmd', category: 'data', runnable: true, preview: true, color: 'text-pink-500', starter: 'graph TD\n  Editor[CodeLab Editor] --> Transpiler[Web Transpiler]\n  Transpiler --> Preview[Live Preview]\n' },
  plantuml: { label: 'PlantUML', ext: 'puml', category: 'data', runnable: true, preview: true, color: 'text-lime-500', starter: '@startuml\nUser -> CodeLab : Write Code\nCodeLab -> Browser : Live Preview\n@enduml\n' },
  graphviz: { label: 'DOT / Graphviz', ext: 'dot', category: 'data', runnable: true, preview: true, color: 'text-amber-500', starter: 'digraph G {\n  Editor -> Compiler -> Preview;\n}\n' },
  http: { label: 'HTTP / REST Client', ext: 'http', category: 'data', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'GET https://api.example.com/health HTTP/1.1\nAccept: application/json\n' },
  openapi: { label: 'OpenAPI 3.1 Spec', ext: 'openapi.yaml', defaultFile: 'openapi.yaml', category: 'data', runnable: true, preview: true, color: 'text-emerald-500', starter: 'openapi: 3.1.0\ninfo:\n  title: CodeLab API\n  version: 1.0.0\npaths:\n  /health:\n    get:\n      summary: Health Check\n' },
  asyncapi: { label: 'AsyncAPI Spec', ext: 'asyncapi.yaml', defaultFile: 'asyncapi.yaml', category: 'data', runnable: true, preview: true, color: 'text-violet-500', starter: 'asyncapi: 3.0.0\ninfo:\n  title: Realtime Events\n  version: 1.0.0\n' },
  diff: { label: 'Git Diff / Patch', ext: 'diff', category: 'data', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: '--- a/index.html\n+++ b/index.html\n@@ -1,3 +1,3 @@\n-<h1>Old</h1>\n+<h1>New CodeLab</h1>\n' },
  regex: { label: 'Regular Expressions', ext: 'regex', category: 'data', runnable: true, preview: true, color: 'text-amber-400', starter: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$\n' },

  // ======================== AI, ML & DATA SCIENCE ========================
  pytorch: { label: 'PyTorch', ext: 'pytorch.py', defaultFile: 'model.pytorch.py', category: 'ai', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: 'layers = ["Linear(128, 64)", "ReLU()", "Linear(64, 10)"]\nprint("PyTorch Neural Network:", layers)\n' },
  tensorflow: { label: 'TensorFlow', ext: 'tf.py', defaultFile: 'train.tf.py', category: 'ai', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: 'epochs = 5\nloss = [0.82, 0.51, 0.34, 0.19, 0.11]\nprint("TensorFlow Loss History:", loss)\n' },
  keras: { label: 'Keras', ext: 'keras.py', defaultFile: 'net.keras.py', category: 'ai', runnable: true, preview: true, color: 'text-red-500', starter: 'model_summary = {"optimizer": "adam", "metrics": ["accuracy"]}\nprint("Keras Config:", model_summary)\n' },
  jax: { label: 'Google JAX', ext: 'jax.py', defaultFile: 'grad.jax.py', category: 'ai', runnable: true, preview: true, color: 'text-cyan-500', starter: 'def square(x):\n    return x * x\nprint("JAX f(4) =", square(4))\n' },
  sklearn: { label: 'Scikit-Learn', ext: 'sklearn.py', defaultFile: 'classify.sklearn.py', category: 'ai', runnable: true, preview: true, color: 'text-sky-500', starter: 'scores = [0.91, 0.94, 0.92]\nprint("Cross-Val Mean:", sum(scores) / len(scores))\n' },
  pandas: { label: 'Pandas DataFrame', ext: 'pandas.py', defaultFile: 'analyze.pandas.py', category: 'ai', runnable: true, preview: true, color: 'text-indigo-500', starter: 'rows = [{"city": "Cairo", "users": 420}, {"city": "Riyadh", "users": 390}]\nprint("Dataset rows:", len(rows))\n' },
  numpy: { label: 'NumPy', ext: 'numpy.py', defaultFile: 'matrix.numpy.py', category: 'ai', runnable: true, preview: true, color: 'text-blue-500', starter: 'vec = [1, 2, 3, 4]\ndoubled = [x * 2 for x in vec]\nprint("NumPy Vector x2:", doubled)\n' },
  huggingface: { label: 'HuggingFace', ext: 'hf.py', defaultFile: 'pipeline.hf.py', category: 'ai', runnable: true, preview: true, color: 'text-amber-400', starter: 'task = "text-generation"\nprint("HuggingFace Pipeline:", task)\n' },
  langchain: { label: 'LangChain', ext: 'langchain.py', defaultFile: 'agent.langchain.py', category: 'ai', runnable: true, preview: true, color: 'text-emerald-500', starter: 'chain = ["PromptTemplate", "LLM", "OutputParser"]\nprint("LangChain Flow:", " -> ".join(chain))\n' },
  pyspark: { label: 'Apache PySpark', ext: 'pyspark.py', defaultFile: 'etl.pyspark.py', category: 'ai', runnable: true, preview: true, color: 'text-orange-500', starter: 'records = [10, 20, 30, 40]\nprint("Spark Sum:", sum(records))\n' },
  polars: { label: 'Polars DataFrames', ext: 'polars.py', defaultFile: 'fast.polars.py', category: 'ai', runnable: true, preview: true, color: 'text-sky-400', starter: 'cols = ["id", "score"]\nprint("Polars LazyFrame Columns:", cols)\n' },
  duckdb: { label: 'DuckDB Analytics SQL', ext: 'duck.sql', defaultFile: 'analytics.duck.sql', category: 'ai', runnable: true, preview: true, color: 'text-amber-400', starter: 'CREATE TABLE metrics (day TEXT, visits INTEGER);\nINSERT INTO metrics VALUES (\'Mon\', 1200), (\'Tue\', 1650);\nSELECT * FROM metrics;\n' },
  dbt: { label: 'dbt SQL Model', ext: 'dbt.sql', defaultFile: 'stg_users.dbt.sql', category: 'ai', runnable: true, preview: true, color: 'text-orange-500', starter: 'SELECT 1 AS user_id, \'active\' AS status;\n' },
  r: { label: 'R Statistics', ext: 'r', category: 'ai', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'nums <- c(10, 20, 30, 40)\nprint(mean(nums))\n' },
  julia: { label: 'Julia', ext: 'jl', category: 'ai', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'function greet(name)\n    println("Hello from $name!")\nend\n\ngreet("Julia")\n' },
  stan: { label: 'Stan Probabilistic', ext: 'stan', category: 'ai', runnable: true, preview: true, color: 'text-rose-500', starter: 'parameters {\n  real mu;\n}\nmodel {\n  mu ~ normal(0, 1);\n}\n' },
  sas: { label: 'SAS Analytics', ext: 'sas', category: 'ai', runnable: true, preview: true, color: 'text-blue-500', starter: 'data work.sample;\n  x = 42;\n  put x=;\nrun;\n' },
  spss: { label: 'IBM SPSS Syntax', ext: 'sps', category: 'ai', runnable: true, preview: true, color: 'text-indigo-500', starter: 'DESCRIPTIVES VARIABLES=score /STATISTICS=MEAN STDDEV.\n' },
  stata: { label: 'Stata Do-File', ext: 'do', category: 'ai', runnable: true, preview: true, color: 'text-sky-600', starter: 'display "Hello from Stata!"\n' },
  jupyter: { label: 'Jupyter Notebook', ext: 'ipynb', category: 'ai', runnable: true, preview: true, color: 'text-orange-500', starter: '{\n  "cells": [\n    {\n      "cell_type": "code",\n      "source": ["print(\'Hello Jupyter Notebook!\')"]\n    }\n  ],\n  "nbformat": 4,\n  "nbformat_minor": 5\n}\n' },
  onnx: { label: 'ONNX Model Spec', ext: 'onnx', category: 'ai', runnable: true, preview: true, color: 'text-sky-400', starter: 'ir_version: 9\nopset_import: 18\nproducer_name: "CodeLab"\n' },
  mlir: { label: 'MLIR (AI Compiler)', ext: 'mlir', category: 'ai', runnable: true, preview: true, color: 'text-indigo-400', starter: 'func.func @add(%a: i32, %b: i32) -> i32 {\n  %sum = arith.addi %a, %b : i32\n  return %sum : i32\n}\n' },
  triton: { label: 'OpenAI Triton', ext: 'triton', category: 'ai', runnable: true, preview: true, color: 'text-emerald-400', starter: 'def add_kernel(x_ptr, y_ptr, output_ptr):\n    print("Triton GPU Kernel Ready")\n' },
  cuda: { label: 'NVIDIA CUDA C++', ext: 'cu', category: 'ai', runnable: true, preview: true, color: 'text-lime-500', starter: '__global__ void vecAdd(float* a, float* b, float* c) {\n    // CUDA GPU kernel\n}\n' },
  opencl: { label: 'OpenCL Kernel', ext: 'cl', category: 'ai', runnable: true, preview: true, color: 'text-cyan-500', starter: '__kernel void vector_add(__global const float* a) {\n    int gid = get_global_id(0);\n}\n' },

  // ======================== CLOUD, DEVOPS & INFRASTRUCTURE ========================
  dockerfile: { label: 'Dockerfile', ext: 'Dockerfile', defaultFile: 'Dockerfile', category: 'cloud', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'FROM node:22-slim\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD ["npm", "start"]\n' },
  dockercompose: { label: 'Docker Compose', ext: 'compose.yml', defaultFile: 'docker-compose.yml', category: 'cloud', runnable: true, preview: true, color: 'text-blue-500', starter: 'services:\n  web:\n    image: node:22-slim\n    ports:\n      - "3000:3000"\n' },
  kubernetes: { label: 'Kubernetes Manifest', ext: 'k8s.yaml', defaultFile: 'deployment.yaml', category: 'cloud', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: codelab-web\nspec:\n  replicas: 2\n' },
  helm: { label: 'Helm Chart', ext: 'Chart.yaml', defaultFile: 'Chart.yaml', category: 'cloud', runnable: true, preview: true, color: 'text-indigo-500', starter: 'apiVersion: v2\nname: codelab-chart\nversion: 0.1.0\nappVersion: "1.0.0"\n' },
  terraform: { label: 'Terraform (HCL)', ext: 'tf', category: 'cloud', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: 'terraform {\n  required_version = ">= 1.5.0"\n}\n\nvariable "region" {\n  default = "us-east-1"\n}\n' },
  opentofu: { label: 'OpenTofu', ext: 'tofu.tf', defaultFile: 'main.tofu.tf', category: 'cloud', runnable: true, preview: true, color: 'text-amber-500', starter: 'terraform {\n  required_version = ">= 1.6.0"\n}\noutput "provider" { value = "OpenTofu" }\n' },
  pulumi: { label: 'Pulumi IaC', ext: 'pulumi.ts', defaultFile: 'index.pulumi.ts', category: 'cloud', runnable: true, preview: true, color: 'text-fuchsia-500', starter: 'export const stackName = "codelab-prod";\nconsole.log("Pulumi Stack:", stackName);\n' },
  bicep: { label: 'Azure Bicep', ext: 'bicep', category: 'cloud', runnable: true, preview: true, color: 'text-blue-500', starter: 'param location string = resourceGroup().location\n\nresource storageAccount "Microsoft.Storage/storageAccounts@2023-01-01" = {\n  name: "codelabstorage"\n  location: location\n  sku: {\n    name: "Standard_LRS"\n  }\n  kind: "StorageV2"\n}\n' },
  cloudformation: { label: 'AWS CloudFormation', ext: 'cfn.yaml', defaultFile: 'template.cfn.yaml', category: 'cloud', runnable: true, preview: true, color: 'text-orange-500', starter: 'AWSTemplateFormatVersion: "2010-09-09"\nDescription: CodeLab Stack\nResources:\n  Bucket:\n    Type: AWS::S3::Bucket\n' },
  awssam: { label: 'AWS SAM', ext: 'sam.yaml', defaultFile: 'template.sam.yaml', category: 'cloud', runnable: true, preview: true, color: 'text-amber-500', starter: 'Transform: AWS::Serverless-2006-10-31\nResources:\n  ApiFunction:\n    Type: AWS::Serverless::Function\n' },
  serverless: { label: 'Serverless Framework', ext: 'serverless.yml', defaultFile: 'serverless.yml', category: 'cloud', runnable: true, preview: true, color: 'text-rose-500', starter: 'service: codelab-api\nprovider:\n  name: aws\n  runtime: nodejs22.x\n' },
  ansible: { label: 'Ansible Playbook', ext: 'ansible.yml', defaultFile: 'playbook.yml', category: 'cloud', runnable: true, preview: true, color: 'text-red-500', starter: '- name: Configure Web Server\n  hosts: all\n  tasks:\n    - name: Ping\n      ping:\n' },
  puppet: { label: 'Puppet Manifest', ext: 'pp_puppet', category: 'cloud', runnable: true, preview: true, color: 'text-amber-500', starter: 'package { "nginx":\n  ensure => installed,\n}\n' },
  packer: { label: 'HashiCorp Packer', ext: 'pkr.hcl', defaultFile: 'image.pkr.hcl', category: 'cloud', runnable: true, preview: true, color: 'text-sky-500', starter: 'packer {\n  required_version = ">= 1.9.0"\n}\n' },
  vagrant: { label: 'Vagrantfile', ext: 'Vagrantfile', defaultFile: 'Vagrantfile', category: 'cloud', runnable: true, preview: true, color: 'text-blue-500', starter: 'Vagrant.configure("2") do |config|\n  config.vm.box = "ubuntu/jammy64"\nend\n' },
  githubactions: { label: 'GitHub Actions', ext: 'gha.yml', defaultFile: 'github-actions.yml', category: 'cloud', runnable: true, preview: true, color: 'text-sky-500', starter: 'name: CI\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n' },
  gitlabci: { label: 'GitLab CI/CD', ext: 'gitlab-ci.yml', defaultFile: '.gitlab-ci.yml', category: 'cloud', runnable: true, preview: true, color: 'text-orange-500', starter: 'stages:\n  - test\n  - deploy\n' },
  jenkinsfile: { label: 'Jenkinsfile', ext: 'Jenkinsfile', defaultFile: 'Jenkinsfile', category: 'cloud', runnable: true, preview: true, color: 'text-red-500', starter: 'pipeline {\n  agent any\n  stages {\n    stage("Build") { steps { echo "Building..." } }\n  }\n}\n' },
  circleci: { label: 'CircleCI Config', ext: 'circleci.yml', defaultFile: 'config.circleci.yml', category: 'cloud', runnable: true, preview: true, color: 'text-emerald-500', starter: 'version: 2.1\njobs:\n  build:\n    docker:\n      - image: cimg/node:22.0\n' },
  nginx: { label: 'Nginx Config', ext: 'conf', category: 'cloud', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'server {\n  listen 80;\n  server_name example.com;\n}\n' },
  apache: { label: 'Apache .htaccess', ext: 'htaccess', defaultFile: '.htaccess', category: 'cloud', runnable: true, preview: true, color: 'text-rose-500', starter: 'RewriteEngine On\nRewriteRule ^api/(.*)$ /index.php [L]\n' },
  caddyfile: { label: 'Caddyfile', ext: 'Caddyfile', defaultFile: 'Caddyfile', category: 'cloud', runnable: true, preview: true, color: 'text-sky-500', starter: 'example.com {\n  reverse_proxy localhost:3000\n}\n' },
  traefik: { label: 'Traefik Proxy', ext: 'traefik', category: 'cloud', runnable: true, preview: true, color: 'text-cyan-500', starter: 'http:\n  routers:\n    web:\n      rule: "Host(`example.com`)"\n' },
  envoy: { label: 'Envoy Proxy', ext: 'envoy', category: 'cloud', runnable: true, preview: true, color: 'text-purple-500', starter: 'static_resources:\n  listeners:\n    - name: listener_0\n' },
  makefile: { label: 'Makefile', ext: 'mk', defaultFile: 'Makefile', category: 'cloud', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'all: build\n\nbuild:\n\t@echo "Building project..."\n' },
  cmake: { label: 'CMake', ext: 'cmake', defaultFile: 'CMakeLists.txt', category: 'cloud', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: 'cmake_minimum_required(VERSION 3.20)\nproject(CodeLabApp)\nadd_executable(app main.cpp)\n' },
  meson: { label: 'Meson Build', ext: 'meson', category: 'cloud', runnable: true, preview: true, color: 'text-indigo-500', starter: "project('codelab', 'cpp')\nexecutable('app', 'main.cpp')\n" },
  bazel: { label: 'Bazel / Starlark', ext: 'bzl', category: 'cloud', runnable: true, preview: true, color: 'text-green-600', starter: 'cc_binary(\n    name = "hello",\n    srcs = ["main.cc"],\n)\n' },
  gradle: { label: 'Gradle Kotlin/Groovy', ext: 'gradle', defaultFile: 'build.gradle', category: 'cloud', runnable: true, preview: true, color: 'text-teal-500', starter: 'plugins {\n    id "java"\n}\nrepositories { mavenCentral() }\n' },
  maven: { label: 'Maven POM', ext: 'pom.xml', defaultFile: 'pom.xml', category: 'cloud', runnable: true, preview: true, color: 'text-orange-500', starter: '<project>\n  <modelVersion>4.0.0</modelVersion>\n  <groupId>com.codelab</groupId>\n  <artifactId>app</artifactId>\n</project>\n' },
  cargo: { label: 'Cargo.toml (Rust)', ext: 'Cargo.toml', defaultFile: 'Cargo.toml', category: 'cloud', runnable: true, preview: true, color: 'text-orange-600', starter: '[package]\nname = "codelab"\nversion = "0.1.0"\nedition = "2021"\n' },
  gomod: { label: 'go.mod (Go)', ext: 'go.mod', defaultFile: 'go.mod', category: 'cloud', runnable: true, preview: true, color: 'text-cyan-500', starter: 'module github.com/codelab/app\n\ngo 1.23\n' },
  nix: { label: 'Nix Flake / Shell', ext: 'nix', category: 'cloud', runnable: true, preview: true, color: 'text-blue-400', starter: '{ pkgs ? import <nixpkgs> {} }:\npkgs.mkShell {\n  buildInputs = [ pkgs.nodejs ];\n}\n' },
  guix: { label: 'GNU Guix', ext: 'scm_guix', category: 'cloud', runnable: true, preview: true, color: 'text-amber-500', starter: '(specifications->manifest (list "gcc-toolchain" "node"))\n' },
  cue: { label: 'CUE Config', ext: 'cue', category: 'cloud', runnable: true, preview: true, color: 'text-sky-500', starter: 'app: {\n  name: "codelab"\n  replicas: int & >0 | *3\n}\n' },
  dhall: { label: 'Dhall Config', ext: 'dhall', category: 'cloud', runnable: true, preview: true, color: 'text-slate-500', starter: '{ name = "CodeLab", port = 3000 }\n' },
  jsonnet: { label: 'Jsonnet', ext: 'jsonnet', category: 'cloud', runnable: true, preview: true, color: 'text-emerald-500', starter: 'local port = 3000;\n{ service: "codelab", port: port }\n' },
  starlark: { label: 'Starlark', ext: 'star', category: 'cloud', runnable: true, preview: true, color: 'text-blue-400', starter: 'def greet(name):\n    print("Hello", name)\ngreet("Starlark")\n' },
  systemd: { label: 'Systemd Service', ext: 'service', category: 'cloud', runnable: true, preview: true, color: 'text-lime-500', starter: '[Unit]\nDescription=CodeLab Service\n[Service]\nExecStart=/usr/bin/node server.js\n' },
  cron: { label: 'Crontab Schedule', ext: 'cron', category: 'cloud', runnable: true, preview: true, color: 'text-amber-500', starter: '*/15 * * * * /usr/local/bin/backup.sh\n' },

  // ======================== MOBILE & GAME DEVELOPMENT ========================
  dart: { label: 'Dart', ext: 'dart', category: 'mobile', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'void main() {\n  print("Hello from Dart!");\n}\n' },
  flutter: { label: 'Flutter Widget (Dart)', ext: 'flutter.dart', defaultFile: 'main.flutter.dart', category: 'mobile', runnable: true, preview: true, color: 'text-sky-400', starter: 'void main() {\n  var widget = "MaterialApp(home: HomeScreen())";\n  print("Flutter UI Tree: " + widget);\n}\n' },
  reactnative: { label: 'React Native', ext: 'rn.tsx', defaultFile: 'App.rn.tsx', category: 'mobile', runnable: true, preview: true, color: 'text-cyan-400', starter: 'export default function MobileApp() {\n  return <div style={{ padding: 20 }}><h2>React Native Mobile Screen</h2></div>;\n}\n' },
  jetpackcompose: { label: 'Jetpack Compose', ext: 'compose.kt', defaultFile: 'Screen.compose.kt', category: 'mobile', runnable: true, preview: true, color: 'text-emerald-500', starter: 'fun Greeting(name: String) {\n  println("Jetpack Compose UI: Hello $name")\n}\nfun main() { Greeting("Android") }\n' },
  swiftui: { label: 'SwiftUI (iOS)', ext: 'swiftui.swift', defaultFile: 'ContentView.swiftui.swift', category: 'mobile', runnable: true, preview: true, color: 'text-blue-500', starter: 'func renderView() {\n  print("SwiftUI VStack { Text(\\"Hello iOS!\\") }")\n}\nrenderView()\n' },
  objcpp: { label: 'Objective-C++', ext: 'mm', category: 'mobile', runnable: true, preview: true, color: 'text-indigo-500', starter: '#include <iostream>\nint main() { std::cout << "Hello Objective-C++!" << std::endl; return 0; }\n' },
  gdscript: { label: 'GDScript (Godot)', ext: 'gd', category: 'mobile', runnable: true, preview: true, color: 'text-blue-400', starter: 'extends Node\n\nfunc _ready():\n    print("Hello from Godot GDScript!")\n' },
  luau: { label: 'Roblox Luau', ext: 'luau', category: 'mobile', runnable: true, preview: true, color: 'text-sky-500', starter: 'local player = "Builder"\nprint("Welcome to Roblox Luau, " .. player)\n' },
  shaderlab: { label: 'Unity ShaderLab', ext: 'shader', category: 'mobile', runnable: true, preview: true, color: 'text-slate-400', starter: 'Shader "Custom/CodeLab" {\n  Properties { _Color ("Color", Color) = (1,1,1,1) }\n}\n' },
  renpy: { label: "Ren'Py Visual Novel", ext: 'rpy', category: 'mobile', runnable: true, preview: true, color: 'text-rose-400', starter: 'label start:\n    "Welcome to Ren\'Py Visual Novel Engine!"\n' },
  angelscript: { label: 'AngelScript', ext: 'as', category: 'mobile', runnable: true, preview: true, color: 'text-amber-500', starter: 'void main() {\n    Print("Hello from AngelScript!");\n}\n' },
  love2d: { label: 'LÖVE 2D (Lua)', ext: 'love', category: 'mobile', runnable: true, preview: true, color: 'text-pink-500', starter: 'function love.draw()\n    love.graphics.print("Hello LOVE2D!", 400, 300)\nend\n' },
  pico8: { label: 'PICO-8 Fantasy Console', ext: 'p8', category: 'mobile', runnable: true, preview: true, color: 'text-rose-500', starter: 'function _draw()\n  cls()\n  print("HELLO PICO-8!", 36, 60, 7)\nend\n' },

  // ======================== WEB3, BLOCKCHAIN & ZK ========================
  solidity: { label: 'Solidity (EVM)', ext: 'sol', category: 'web3', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '// SPDX-License-Identifier: MIT\npragma solidity ^0.8.0;\n\ncontract Hello {\n    string public message = "Hello Solidity";\n}\n' },
  vyper: { label: 'Vyper (EVM)', ext: 'vy', category: 'web3', runnable: true, preview: true, color: 'text-emerald-500', starter: '# @version ^0.3.9\ngreeting: public(String[32])\n@external\ndef __init__():\n    self.greeting = "Hello Vyper"\n' },
  move: { label: 'Move (Sui / Aptos)', ext: 'move', category: 'web3', runnable: true, preview: true, color: 'text-sky-400', starter: 'module codelab::hello_move {\n    public fun greet(): u64 {\n        42\n    }\n}\n' },
  cairo: { label: 'Cairo (Starknet)', ext: 'cairo', category: 'web3', runnable: true, preview: true, color: 'text-amber-500', starter: 'fn main() {\n    println!("Hello Cairo Starknet!");\n}\n' },
  func: { label: 'FunC (TON)', ext: 'fc', category: 'web3', runnable: true, preview: true, color: 'text-blue-400', starter: '() recv_internal(int msg_value) impure {\n  ;; TON Smart Contract\n}\n' },
  tact: { label: 'Tact (TON)', ext: 'tact', category: 'web3', runnable: true, preview: true, color: 'text-cyan-400', starter: 'contract HelloTact {\n  get fun greeting(): String { return "Hello TON Tact!"; }\n}\n' },
  clarity: { label: 'Clarity (Stacks)', ext: 'clar', category: 'web3', runnable: true, preview: true, color: 'text-violet-500', starter: '(define-read-only (say-hi)\n  (ok "Hello Clarity!"))\n' },
  sway: { label: 'Sway (Fuel)', ext: 'sw', category: 'web3', runnable: true, preview: true, color: 'text-emerald-400', starter: 'contract;\nabi Hello { fn greet() -> u64; }\n' },
  ink: { label: 'ink! (Polkadot)', ext: 'ink.rs', defaultFile: 'lib.ink.rs', category: 'web3', runnable: true, preview: true, color: 'text-pink-500', starter: 'fn main() {\n    println!("Hello Polkadot ink! Contract");\n}\n' },
  anchor: { label: 'Anchor (Solana)', ext: 'anchor.rs', defaultFile: 'lib.anchor.rs', category: 'web3', runnable: true, preview: true, color: 'text-purple-500', starter: 'fn main() {\n    println!("Solana Anchor Program Initialized");\n}\n' },
  cadence: { label: 'Cadence (Flow)', ext: 'cdc', category: 'web3', runnable: true, preview: true, color: 'text-green-500', starter: 'access(all) fun main(): String {\n    return "Hello Flow Cadence!"\n}\n' },
  michelson: { label: 'Michelson (Tezos)', ext: 'tz', category: 'web3', runnable: true, preview: true, color: 'text-blue-500', starter: 'parameter unit;\nstorage string;\ncode { DROP; PUSH string "Hello Tezos!"; NIL operation; PAIR }\n' },
  yul: { label: 'Yul (EVM Assembly)', ext: 'yul', category: 'web3', runnable: true, preview: true, color: 'text-slate-400', starter: 'object "Contract" {\n  code { mstore(0, 42) return(0, 32) }\n}\n' },
  noir: { label: 'Noir (ZK Proofs)', ext: 'nr', category: 'web3', runnable: true, preview: true, color: 'text-indigo-400', starter: 'fn main(x : Field, y : pub Field) {\n    assert(x != y);\n}\n' },
  circom: { label: 'Circom (ZK Circuits)', ext: 'circom', category: 'web3', runnable: true, preview: true, color: 'text-teal-400', starter: 'pragma circom 2.0.0;\ntemplate Multiplier() {\n   signal input a;\n   signal input b;\n   signal output c;\n   c <== a * b;\n}\n' },
  p4: { label: 'P4 (SDN Networking)', ext: 'p4', category: 'web3', runnable: true, preview: true, color: 'text-purple-400', starter: 'control ingress(inout headers hdr, inout metadata meta, inout standard_metadata_t smeta) {\n    apply {}\n}\n' },

  text: { label: 'Plain Text', ext: 'txt', category: 'data', runnable: false, preview: false, color: 'text-slate-500 dark:text-slate-400', starter: '' },
};

export const ALL_LANGUAGE_OPTIONS = Object.entries(LANG_META).map(([id, info]) => ({
  id,
  ...info,
}));

const BUILTIN_LANG_IDS = new Set(Object.keys(LANG_META));

let CUSTOM_LANG_LIST = [];
let CUSTOM_LANG_META = {};
let CUSTOM_EXT_TO_LANG = {};

export function isBuiltInLanguageId(id = '') {
  return BUILTIN_LANG_IDS.has(String(id || '').trim().toLowerCase());
}

export function normalizeCustomLanguage(raw = {}) {
  const cleanId = String(raw.id || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  if (!cleanId || BUILTIN_LANG_IDS.has(cleanId)) return null;

  const cleanExt = String(raw.ext || cleanId)
    .trim()
    .toLowerCase()
    .replace(/^\.+/, '')
    .replace(/[^a-z0-9._-]+/g, '')
    .slice(0, 16) || cleanId.slice(0, 12);

  const validCats = new Set(['web', 'systems', 'scripting', 'data', 'ai', 'cloud', 'mobile', 'web3']);
  const category = validCats.has(raw.category) ? raw.category : 'scripting';
  const runMode = ['none', 'js', 'python', 'web'].includes(raw.runMode) ? raw.runMode : 'none';
  const label = String(raw.label || cleanId).trim().slice(0, 80) || cleanId;
  const badge = String(raw.badge || cleanExt.slice(0, 3) || cleanId.slice(0, 3)).trim().toUpperCase().slice(0, 6) || 'LNG';
  const badgeColor = /^#[0-9a-fA-F]{3,8}$/.test(String(raw.badgeColor || '').trim())
    ? String(raw.badgeColor).trim()
    : '#0ea5e9';
  const syntaxFamily = String(raw.syntaxFamily || 'js').trim().slice(0, 32) || 'js';

  const dictionary = raw.dictionary && typeof raw.dictionary === 'object' ? raw.dictionary : null;
  const levels = Array.isArray(raw.levels) ? raw.levels.slice(0, 50) : [];
  const hasDictionary = Boolean(
    raw.hasDictionary &&
    dictionary &&
    (
      String(dictionary.overview || '').trim() ||
      String(dictionary.notes || '').trim() ||
      (Array.isArray(dictionary.keywords) && dictionary.keywords.length > 0) ||
      (Array.isArray(dictionary.functions) && dictionary.functions.length > 0) ||
      (Array.isArray(dictionary.examples) && dictionary.examples.length > 0)
    )
  );
  const hasLevels = Boolean(raw.hasLevels && levels.length > 0);

  return {
    id: cleanId,
    label,
    ext: cleanExt,
    category,
    runnable: runMode !== 'none',
    preview: runMode === 'web' || runMode === 'js' || runMode === 'python',
    runMode,
    syntaxFamily,
    color: 'text-sky-500 dark:text-sky-400',
    badge,
    badgeColor,
    starter: typeof raw.starter === 'string' ? raw.starter.slice(0, 15000) : '',
    descriptionAr: String(raw.descriptionAr || '').trim().slice(0, 1000),
    descriptionEn: String(raw.descriptionEn || '').trim().slice(0, 1000),
    hasDictionary,
    dictionary: hasDictionary ? dictionary : null,
    hasLevels,
    levels: hasLevels ? levels : [],
    creatorId: String(raw.creatorId || 'community').slice(0, 128),
    creatorName: String(raw.creatorName || 'Community').slice(0, 100),
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || '',
    isCustom: true,
  };
}

export function setCustomLanguagesRegistry(list = []) {
  const normalized = [];
  const metaMap = {};
  const extMap = {};
  for (const item of Array.isArray(list) ? list : []) {
    const norm = normalizeCustomLanguage(item);
    if (!norm || metaMap[norm.id]) continue;
    normalized.push(norm);
    metaMap[norm.id] = norm;
    if (norm.ext && !extMap[norm.ext]) {
      extMap[norm.ext] = norm.id;
    }
  }
  CUSTOM_LANG_LIST = normalized;
  CUSTOM_LANG_META = metaMap;
  CUSTOM_EXT_TO_LANG = extMap;
  return CUSTOM_LANG_LIST;
}

export function getCustomLanguages() {
  return CUSTOM_LANG_LIST;
}

export function getAllLanguageOptions() {
  if (!CUSTOM_LANG_LIST.length) return ALL_LANGUAGE_OPTIONS;
  return [...ALL_LANGUAGE_OPTIONS, ...CUSTOM_LANG_LIST];
}

export function detectMediaKind(path = '', entry) {
  if (entry && typeof entry === 'object' && entry.__media) {
    if (entry.mime?.startsWith('image/')) return 'image';
    if (entry.mime?.startsWith('video/')) return 'video';
    if (entry.mime?.startsWith('audio/')) return 'audio';
  }
  const clean = path.split('/').pop() || '';
  const idx = clean.lastIndexOf('.');
  if (idx === -1) return null;
  return MEDIA_EXT_TO_KIND[clean.slice(idx + 1).toLowerCase()] || null;
}

export function detectLang(path = '') {
  const clean = (path.split('/').pop() || '').trim();
  const lower = clean.toLowerCase();

  for (const [pattern, langId] of SPECIAL_FILE_TO_LANG) {
    if (pattern.test(clean)) return langId;
  }

  for (const [suffix, langId] of COMPOUND_EXT_TO_LANG) {
    if (lower.endsWith(suffix)) return langId;
  }

  const idx = clean.lastIndexOf('.');
  if (idx === -1) return 'text';
  const ext = clean.slice(idx + 1).toLowerCase();
  if (MEDIA_EXT_TO_KIND[ext]) return MEDIA_EXT_TO_KIND[ext];
  return FILE_EXT_TO_LANG[ext] || CUSTOM_EXT_TO_LANG[ext] || 'text';
}

export function getLangMeta(lang) {
  if (lang === 'image') return { label: 'Image', ext: 'png', runnable: false, preview: true, color: 'text-emerald-500 dark:text-emerald-400' };
  if (lang === 'video') return { label: 'Video', ext: 'mp4', runnable: false, preview: true, color: 'text-purple-500 dark:text-purple-400' };
  if (lang === 'audio') return { label: 'Audio', ext: 'mp3', runnable: false, preview: true, color: 'text-pink-500 dark:text-pink-400' };
  return LANG_META[lang] || CUSTOM_LANG_META[lang] || LANG_META.text;
}

export const WORKSPACE_TEMPLATES = [
  {
    id: 'web-app',
    name: 'مشروع ويب متكامل (HTML / CSS / JS)',
    description: 'ملفات HTML وCSS وJavaScript مرتبطة تلقائياً مع دعم الصور والفيديو والصوت',
    entryFile: 'index.html',
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>تطبيق ويب | CodeLab</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main class="card">
    <h1>مرحباً بك في CodeLab IDE</h1>
    <p>يمكنك تعديل الملفات أو رفع صور وفيديو وصوت من الشجرة الجانبية واستخدامها مباشرة هنا.</p>
    <div class="actions">
      <button id="inc-btn">العداد: <span id="count">0</span></button>
      <button id="log-btn" class="secondary">طباعة في Console</button>
    </div>
  </main>
  <script src="app.js"></script>
</body>
</html>`,
      'styles.css': `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

.card {
  width: 100%;
  max-width: 460px;
  padding: 28px;
  border-radius: 14px;
  background: #1e293b;
  border: 1px solid #334155;
}

h1 {
  margin: 0 0 10px;
  font-size: 1.5rem;
}

p {
  margin: 0 0 20px;
  color: #94a3b8;
  line-height: 1.7;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

button {
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  background: #0ea5e9;
  color: #082f49;
  transition: opacity 0.15s ease;
}

button:hover {
  opacity: 0.9;
}

button.secondary {
  background: #334155;
  color: #f8fafc;
}`,
      'app.js': `let count = 0;

const countEl = document.getElementById('count');
const incBtn = document.getElementById('inc-btn');
const logBtn = document.getElementById('log-btn');

incBtn?.addEventListener('click', () => {
  count += 1;
  countEl.textContent = String(count);
  console.log('تم تحديث العداد إلى:', count);
});

logBtn?.addEventListener('click', () => {
  console.info('الحالة الحالية للمشروع:', { count, time: new Date().toLocaleTimeString() });
});

console.log('تم تحميل التطبيق بنجاح');`,
      'README.md': `# مشروع ويب\n\n- \`index.html\`: نقطة الدخول الرئيسية.\n- \`styles.css\`: التنسيقات وتُربط تلقائياً داخل المعاينة.\n- \`app.js\`: المنطق البرمجي.\n`,
    },
  },
  {
    id: 'react-tailwind-app',
    name: 'تطبيق React + JSX + Tailwind',
    description: 'مكونات React تفاعلية مع تنسيقات Tailwind وتشغيل مباشر بدون إعدادات',
    entryFile: 'App.jsx',
    files: {
      'App.jsx': `import React, { useState } from 'react';

export default function App() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'تصميم الواجهة باستخدام Tailwind', done: true },
    { id: 2, title: 'بناء المكونات التفاعلية بـ React', done: false },
  ]);
  const [text, setText] = useState('');

  const addTask = () => {
    if (!text.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: text.trim(), done: false }]);
    setText('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h1 className="text-xl font-bold text-sky-400">React + Tailwind Tasks</h1>
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="أضف مهمة جديدة..."
            className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          />
          <button onClick={addTask} className="px-4 py-2 rounded-lg bg-sky-500 text-slate-950 font-semibold text-sm">
            إضافة
          </button>
        </div>
        <ul className="space-y-2">
          {tasks.map((t) => (
            <li key={t.id} className="p-3 rounded-lg bg-slate-800/80 flex items-center justify-between text-sm">
              <span>{t.title}</span>
              <span className="text-xs text-emerald-400">{t.done ? '✓' : '•'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}`,
    },
  },
  {
    id: 'vue-svelte-showcase',
    name: 'معمل Vue 3 و Svelte',
    description: 'مشروع يجمع مكونات Vue 3 SFC وSvelte التفاعلية مع معاينة حية',
    entryFile: 'App.vue',
    files: {
      'App.vue': LANG_META.vue.starter,
      'Counter.svelte': LANG_META.svelte.starter,
    },
  },
  {
    id: 'typescript-lab',
    name: 'مشروع TypeScript',
    description: 'كتابة وتشغيل TypeScript مباشرة في المتصفح مع فحص الأنواع',
    entryFile: 'main.ts',
    files: {
      'main.ts': `interface Task {
  id: number;
  title: string;
  done: boolean;
}

function summarize(tasks: Task[]): string {
  const completed = tasks.filter((t) => t.done).length;
  return \`المكتمل: \${completed} من \${tasks.length}\`;
}

const list: Task[] = [
  { id: 1, title: 'إعداد البيئة', done: true },
  { id: 2, title: 'كتابة الكود', done: true },
  { id: 3, title: 'الاختبار النهائي', done: false },
];

console.log(summarize(list));
console.log(list);`,
    },
  },
  {
    id: 'python-lab',
    name: 'مشروع Python',
    description: 'ملفات Python متعددة مع دعم استيراد الوحدات وقراءة JSON',
    entryFile: 'main.py',
    files: {
      'main.py': `import json
from math_utils import factorial, is_prime

with open("config.json", "r", encoding="utf-8") as f:
    cfg = json.load(f)

print(f"المشروع: {cfg['project']}")
nums = [2, 3, 4, 5, 11, 15, 17]
primes = [n for n in nums if is_prime(n)]
print("الأعداد الأولية:", primes)
print("مضروب 6 =", factorial(6))`,
      'math_utils.py': `def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)


def is_prime(n: int) -> bool:
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True`,
      'config.json': `{
  "project": "CodeLab Python Workspace",
  "precision": 4,
  "items": [10, 20, 30]
}`,
    },
  },
  {
    id: 'ai-ml-datascience',
    name: 'مختبر الذكاء الاصطناعي وعلوم البيانات',
    description: 'ملفات PyTorch وPandas وDuckDB SQL وJulia في مساحة عمل واحدة',
    entryFile: 'model.pytorch.py',
    files: {
      'model.pytorch.py': LANG_META.pytorch.starter,
      'analyze.pandas.py': LANG_META.pandas.starter,
      'analytics.duck.sql': LANG_META.duckdb.starter,
      'compute.jl': LANG_META.julia.starter,
    },
  },
  {
    id: 'node-express-api',
    name: 'خادم API (GraphQL + Prisma + OpenAPI + Express)',
    description: 'تصميم واجهات البرمجة الخلفية ومخططات قواعد البيانات واختبارات HTTP',
    entryFile: 'schema.prisma',
    files: {
      'schema.prisma': LANG_META.prisma.starter,
      'schema.graphql': LANG_META.graphql.starter,
      'openapi.yaml': LANG_META.openapi.starter,
      'server.express.js': LANG_META.express.starter,
      'requests.http': LANG_META.http.starter,
    },
  },
  {
    id: 'devops-cloud-stack',
    name: 'حزمة السحابة وDevOps (Docker + K8s + Terraform)',
    description: 'ملفات الحاويات والبنية التحتية ككود وخطوط CI/CD الجاهزة',
    entryFile: 'Dockerfile',
    files: {
      'Dockerfile': LANG_META.dockerfile.starter,
      'docker-compose.yml': LANG_META.dockercompose.starter,
      'deployment.yaml': LANG_META.kubernetes.starter,
      'main.tf': LANG_META.terraform.starter,
      'github-actions.yml': LANG_META.githubactions.starter,
    },
  },
  {
    id: 'web3-smart-contracts',
    name: 'العقود الذكية وWeb3 (Solidity + Move + Cairo + ZK)',
    description: 'تطوير العقود الذكية ودوائر المعرفة الصفرية بلغات Web3 المتعددة',
    entryFile: 'Contract.sol',
    files: {
      'Contract.sol': LANG_META.solidity.starter,
      'Module.move': LANG_META.move.starter,
      'Main.cairo': LANG_META.cairo.starter,
      'Circuit.circom': LANG_META.circom.starter,
    },
  },
  {
    id: 'gamedev-shaders',
    name: 'تطوير الألعاب والرسوميات (GDScript + Luau + GLSL + WGSL)',
    description: 'برمجة الألعاب ومظللات الرسوميات ثلاثية الأبعاد (Shaders)',
    entryFile: 'player.gd',
    files: {
      'player.gd': LANG_META.gdscript.starter,
      'game.luau': LANG_META.luau.starter,
      'shader.glsl': LANG_META.glsl.starter,
      'compute.wgsl': LANG_META.wgsl.starter,
    },
  },
  {
    id: 'mobile-crossplatform',
    name: 'تطوير تطبيقات الموبايل (Flutter + Compose + SwiftUI)',
    description: 'نماذج واجهات Android وiOS وFlutter متعددة المنصات',
    entryFile: 'main.flutter.dart',
    files: {
      'main.flutter.dart': LANG_META.flutter.starter,
      'Screen.compose.kt': LANG_META.jetpackcompose.starter,
      'ContentView.swiftui.swift': LANG_META.swiftui.starter,
      'App.rn.tsx': LANG_META.reactnative.starter,
    },
  },
  {
    id: 'php-sql-json',
    name: 'مشروع PHP و SQL و JSON',
    description: 'تشغيل مباشر لاستعلامات SQL وسكربتات PHP والتحقق من JSON محلياً بدون إنترنت',
    entryFile: 'query.sql',
    files: {
      'query.sql': `CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  price REAL
);

INSERT INTO products (id, name, category, price) VALUES
  (1, 'Laptop Pro', 'Hardware', 1200),
  (2, 'Mechanical Keyboard', 'Accessories', 140),
  (3, 'USB-C Hub', 'Accessories', 45),
  (4, '4K Monitor', 'Hardware', 480);

SELECT id, name, category, price
FROM products
WHERE price >= 100
ORDER BY price DESC;`,
      'index.php': `<?php
$project = "CodeLab Store";
$items = [
  ["name" => "Laptop Pro", "price" => 1200],
  ["name" => "Keyboard", "price" => 140],
];

echo "=== " . $project . " ===\\n";
foreach ($items as $item) {
  echo "- " . $item["name"] . ": $" . $item["price"] . "\\n";
}
echo "الإجمالي: " . count($items) . " منتجات\\n";
`,
      'data.json': `{
  "project": "CodeLab Store",
  "version": "1.0.0",
  "currency": "USD",
  "features": ["SQL Engine", "PHP Runner", "JSON Validator"]
}`,
    },
  },
  {
    id: 'multi-lang-polyglot',
    name: 'مساحة عمل متعددة اللغات',
    description: 'ملفات جاهزة بلغات Go وRust وSQL وC++ وJava وPHP وJSON في مشروع واحد',
    entryFile: 'main.go',
    files: {
      'main.go': LANG_META.go.starter,
      'main.rs': LANG_META.rust.starter,
      'query.sql': LANG_META.sql.starter,
      'main.cpp': LANG_META.cpp.starter,
      'Main.java': LANG_META.java.starter,
      'index.php': LANG_META.php.starter,
      'config.json': LANG_META.json.starter,
    },
  },
  {
    id: 'systems-modern',
    name: 'لغات الأنظمة الحديثة (Rust + Zig + Odin + Mojo)',
    description: 'تجميع وتشغيل لغات الأنظمة والأداء الفائق في مكان واحد',
    entryFile: 'main.rs',
    files: {
      'main.rs': LANG_META.rust.starter,
      'main.zig': LANG_META.zig.starter,
      'main.odin': LANG_META.odin.starter,
      'main.mojo': LANG_META.mojo.starter,
      'main.gleam': LANG_META.gleam.starter,
    },
  },
  {
    id: 'cpp-program',
    name: 'برنامج C++',
    description: 'محرر C++ مع تشغيل سريع وفحص الأخطاء',
    entryFile: 'main.cpp',
    files: {
      'main.cpp': `#include <iostream>
using namespace std;

int fibonacci(int n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
  for (int i = 0; i < 8; i++) {
    cout << fibonacci(i) << " ";
  }
  cout << endl;
  return 0;
}`,
    },
  },
  {
    id: 'java-program',
    name: 'برنامج Java',
    description: 'محرر Java لكتابة الكلاسات والدوال وتشغيلها',
    entryFile: 'Main.java',
    files: {
      'Main.java': `public class Main {
  static int sumRange(int start, int end) {
    int total = 0;
    for (int i = start; i <= end; i++) {
      total += i;
    }
    return total;
  }

  public static void main(String[] args) {
    System.out.println("مجموع الأعداد من 1 إلى 10:");
    System.out.println(sumRange(1, 10));
  }
}`,
    },
  },
  {
    id: 'ai-prompt-sandbox',
    name: 'بيئة تجربة الذكاء الاصطناعي (AI Sandbox)',
    description: 'واجهة تفاعلية لتصميم واختبار مطالبات الذكاء الاصطناعي مع معاينة حية',
    entryFile: 'index.html',
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>AI Sandbox | CodeLab</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="app">
    <h1>مساعد الذكاء الاصطناعي التجريبي</h1>
    <textarea id="prompt" placeholder="اكتب طلبك هنا (مثال: اكتب قصة قصيرة عن المبرمج الذكي)..."></textarea>
    <button id="generate">توليد الرد</button>
    <div id="output" class="output">الرد سيظهر هنا...</div>
  </div>
  <script src="script.js"></script>
</body>
</html>`,
      'style.css': `body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 40px; }
.app { max-width: 600px; margin: auto; background: #1e293b; padding: 24px; border-radius: 12px; }
textarea { width: 100%; height: 100px; background: #0f172a; color: #fff; border: 1px solid #334155; padding: 12px; border-radius: 8px; margin-top: 12px; }
button { background: #0ea5e9; color: #fff; border: 0; padding: 10px 20px; border-radius: 8px; margin-top: 12px; cursor: pointer; font-weight: bold; }
.output { margin-top: 20px; background: #0f172a; padding: 16px; border-radius: 8px; min-height: 80px; border: 1px solid #334155; }`,
      'script.js': `document.getElementById('generate').addEventListener('click', () => {
  const p = document.getElementById('prompt').value;
  const out = document.getElementById('output');
  out.innerHTML = "جاري المعالجة بواسطة نموذج CodeLab الذكي...\\n\\nلقد طلبت: \\"" + (p || "مرحباً") + "\\"\\n\\nالرد المقترح: هذا رد تجريبي فائق الذكاء تم توليده محلياً داخل بيئة CodeLab IDE المتطورة!";
});`,
    },
  },
];

export const DEV = {
  name: 'محمود مدحت',
  phone: '01040630335',
  wa: 'https://wa.me/201040630335',
  bio: 'مطور برمجيات شغوف ببناء أدوات وتجارب برمجية عملية وسريعة للمطورين.',
  tech: ['React', 'Next.js', 'TypeScript', 'Python', 'C++', 'Java', 'Rust', 'Go', 'Tailwind', 'Docker', 'PyTorch', 'Solidity'],
};
