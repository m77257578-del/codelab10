// Comprehensive language registry (100 languages & technologies), media detection, workspace templates, and developer metadata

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

export const FILE_EXT_TO_LANG = {
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'scss',
  sass: 'scss',
  less: 'less',
  styl: 'stylus',
  astro: 'astro',
  pug: 'pug',
  jade: 'pug',
  hbs: 'handlebars',
  handlebars: 'handlebars',
  ejs: 'ejs',
  jinja: 'jinja',
  jinja2: 'jinja',
  j2: 'jinja',
  coffee: 'coffeescript',
  ls: 'livescript',
  wat: 'wasm',
  wast: 'wasm',
  mdx: 'mdx',
  twig: 'twig',
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  ts: 'ts',
  tsx: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
  py: 'python',
  pyw: 'python',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  cs: 'csharp',
  java: 'java',
  kt: 'kotlin',
  kts: 'kotlin',
  swift: 'swift',
  go: 'go',
  rs: 'rust',
  php: 'php',
  rb: 'ruby',
  dart: 'dart',
  sql: 'sql',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  ps1: 'powershell',
  lua: 'lua',
  r: 'r',
  pl: 'perl',
  pm: 'perl',
  hs: 'haskell',
  scala: 'scala',
  erl: 'erlang',
  hrl: 'erlang',
  jl: 'julia',
  groovy: 'groovy',
  clj: 'clojure',
  cljs: 'clojure',
  asm: 'asm',
  s: 'asm',
  pas: 'pascal',
  f90: 'fortran',
  f: 'fortran',
  json: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  toml: 'toml',
  xml: 'xml',
  svg: 'svg',
  md: 'markdown',
  markdown: 'markdown',
  tex: 'latex',
  conf: 'nginx',
  txt: 'text',
  sol: 'solidity',
  ex: 'elixir',
  exs: 'elixir',
  m: 'objc',
  fs: 'fsharp',
  ml: 'ocaml',
  nim: 'nim',
  zig: 'zig',
  elm: 'elm',
  cr: 'crystal',
  graphql: 'graphql',
  gql: 'graphql',
  proto: 'protobuf',
  v: 'v',
  d: 'd',
  adb: 'ada',
  ads: 'ada',
  cob: 'cobol',
  cbl: 'cobol',
  lisp: 'lisp',
  lsp: 'lisp',
  scm: 'scheme',
  ss: 'scheme',
  rkt: 'racket',
  pro: 'prolog',
  hx: 'haxe',
  mojo: 'mojo',
  gleam: 'gleam',
  odin: 'odin',
  sv: 'systemverilog',
  svh: 'systemverilog',
  vhd: 'vhdl',
  vhdl: 'vhdl',
  fth: 'forth',
  '4th': 'forth',
  prisma: 'prisma',
  tf: 'terraform',
  tfvars: 'terraform',
  hcl: 'terraform',
  cql: 'cypher',
  cypher: 'cypher',
  rq: 'sparql',
  sparql: 'sparql',
  ini: 'ini',
  cfg: 'ini',
  env: 'dotenv',
  csv: 'csv',
  http: 'http',
  rest: 'http',
  nix: 'nix',
  cmake: 'cmake',
  mk: 'makefile',
  tcl: 'tcl',
  vb: 'vb',
  feature: 'gherkin',
  st: 'smalltalk',
  diff: 'diff',
  patch: 'diff',
};

export const LANG_META = {
  html: { label: 'HTML', ext: 'html', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8" />\n  <title>صفحة جديدة</title>\n</head>\n<body>\n  <h1>مرحباً</h1>\n</body>\n</html>\n' },
  css: { label: 'CSS', ext: 'css', category: 'web', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'body {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n}\n' },
  scss: { label: 'SCSS / Sass', ext: 'scss', category: 'web', runnable: true, preview: true, color: 'text-pink-500 dark:text-pink-400', starter: '$primary: #0ea5e9;\n\n.card {\n  border: 1px solid $primary;\n  padding: 16px;\n}\n' },
  js: { label: 'JavaScript', ext: 'js', category: 'web', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: "console.log('Hello from JavaScript!');\n" },
  jsx: { label: 'JSX / React', ext: 'jsx', category: 'web', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: "const App = () => 'Hello JSX';\nconsole.log(App());\n" },
  ts: { label: 'TypeScript', ext: 'ts', category: 'web', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: 'interface User {\n  name: string;\n  role: string;\n}\n\nconst greet = (user: User): string => `مرحباً ${user.name} (${user.role})`;\nconsole.log(greet({ name: "أحمد", role: "Developer" }));\n' },
  tsx: { label: 'TSX / TypeScript React', ext: 'tsx', category: 'web', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: 'type Item = { id: number; title: string };\nconst items: Item[] = [{ id: 1, title: "CodeLab" }];\nconsole.log(items);\n' },
  vue: { label: 'Vue SFC', ext: 'vue', category: 'web', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: '<template>\n  <div class="card">\n    <h1>{{ title }}</h1>\n    <button @click="count++">العداد: {{ count }}</button>\n  </div>\n</template>\n\n<script setup>\nimport { ref } from "vue";\nconst title = ref("مرحباً من Vue 3");\nconst count = ref(0);\n</script>\n\n<style scoped>\n.card { padding: 24px; border-radius: 12px; font-family: system-ui, sans-serif; }\nbutton { padding: 8px 16px; border-radius: 8px; background: #42b883; color: #fff; border: 0; cursor: pointer; }\n</style>\n' },
  svelte: { label: 'Svelte', ext: 'svelte', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<script>\n  let name = "Svelte";\n  let count = 0;\n  function increment() { count += 1; }\n</script>\n\n<main class="card">\n  <h1>Hello {name}!</h1>\n  <button on:click={increment}>Count: {count}</button>\n</main>\n\n<style>\n  .card { padding: 24px; font-family: system-ui, sans-serif; }\n  button { padding: 8px 16px; border-radius: 8px; background: #ff3e00; color: #fff; border: 0; cursor: pointer; }\n</style>\n' },
  php: { label: 'PHP', ext: 'php', category: 'web', runnable: true, preview: true, color: 'text-indigo-400', starter: '<?php\n$app = "CodeLab PHP";\n$langs = ["PHP", "SQL", "JSON"];\n\necho "مرحباً من $app!\\n";\nforeach ($langs as $i => $lang) {\n  echo ($i + 1) . ". " . $lang . "\\n";\n}\n' },
  sql: { label: 'SQL', ext: 'sql', category: 'data', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'CREATE TABLE users (\n  id INTEGER PRIMARY KEY,\n  username TEXT NOT NULL,\n  role TEXT\n);\n\nINSERT INTO users (id, username, role) VALUES (1, \'ahmed\', \'admin\'), (2, \'sara\', \'developer\');\n\nSELECT id, username, role\nFROM users\nORDER BY id ASC;\n' },
  json: { label: 'JSON', ext: 'json', category: 'data', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: '{\n  "name": "codelab-project",\n  "version": "1.0.0",\n  "languages": ["JSON", "SQL", "PHP", "Python", "JS"]\n}\n' },
  python: { label: 'Python', ext: 'py', category: 'systems', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'def main():\n    print("Hello from Python!")\n\nif __name__ == "__main__":\n    main()\n' },
  c: { label: 'C', ext: 'c', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello from C!" << endl;\n  return 0;\n}\n' },
  cpp: { label: 'C++', ext: 'cpp', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello from C++!" << endl;\n  return 0;\n}\n' },
  csharp: { label: 'C#', ext: 'cs', category: 'systems', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: 'using System;\n\nclass Program {\n  static void Main() {\n    Console.WriteLine("Hello from C#!");\n  }\n}\n' },
  java: { label: 'Java', ext: 'java', category: 'systems', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Java!");\n  }\n}\n' },
  kotlin: { label: 'Kotlin', ext: 'kt', category: 'systems', runnable: true, preview: true, color: 'text-purple-500 dark:text-purple-400', starter: 'fun main() {\n  val message = "Hello from Kotlin!"\n  println(message)\n}\n' },
  swift: { label: 'Swift', ext: 'swift', category: 'systems', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: 'import Foundation\n\nfunc greet(name: String) -> String {\n  return "Hello, \\(name)!"\n}\nprint(greet(name: "Swift"))\n' },
  go: { label: 'Go', ext: 'go', category: 'systems', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello from Go!")\n}\n' },
  rust: { label: 'Rust', ext: 'rs', category: 'systems', runnable: true, preview: true, color: 'text-orange-600 dark:text-orange-400', starter: 'fn main() {\n    let lang = "Rust";\n    println!("Hello from {}!", lang);\n}\n' },
  ruby: { label: 'Ruby', ext: 'rb', category: 'scripting', runnable: true, preview: true, color: 'text-red-500 dark:text-red-400', starter: 'def greet(name)\n  "Hello, #{name}!"\nend\n\nputs greet("Ruby")\n' },
  dart: { label: 'Dart', ext: 'dart', category: 'systems', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'void main() {\n  print("Hello from Dart!");\n}\n' },
  bash: { label: 'Bash / Shell', ext: 'sh', category: 'scripting', runnable: true, preview: true, color: 'text-lime-600 dark:text-lime-400', starter: '#!/usr/bin/env bash\necho "Hello from Bash"\n' },
  powershell: { label: 'PowerShell', ext: 'ps1', category: 'scripting', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: '$name = "CodeLab"\nWrite-Output "Hello from $name"\n' },
  lua: { label: 'Lua', ext: 'lua', category: 'scripting', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: 'local function greet(name)\n  print("Hello " .. name)\nend\n\ngreet("Lua")\n' },
  r: { label: 'R', ext: 'r', category: 'data', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'nums <- c(10, 20, 30, 40)\nprint(mean(nums))\n' },
  perl: { label: 'Perl', ext: 'pl', category: 'scripting', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: 'use strict;\nuse warnings;\nprint "Hello from Perl!\\n";\n' },
  haskell: { label: 'Haskell', ext: 'hs', category: 'systems', runnable: true, preview: true, color: 'text-purple-500 dark:text-purple-400', starter: 'main :: IO ()\nmain = putStrLn "Hello from Haskell!"\n' },
  scala: { label: 'Scala', ext: 'scala', category: 'systems', runnable: true, preview: true, color: 'text-red-500 dark:text-red-400', starter: 'object Main extends App {\n  println("Hello from Scala!")\n}\n' },
  erlang: { label: 'Erlang', ext: 'erl', category: 'systems', runnable: true, preview: true, color: 'text-fuchsia-500 dark:text-fuchsia-400', starter: '-module(main).\n-export([start/0]).\n\nstart() ->\n  io:format("Hello from Erlang!~n").\n' },
  julia: { label: 'Julia', ext: 'jl', category: 'data', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'function greet(name)\n    println("Hello from $name!")\nend\n\ngreet("Julia")\n' },
  groovy: { label: 'Groovy', ext: 'groovy', category: 'scripting', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: 'println "Hello from Groovy!"\n' },
  clojure: { label: 'Clojure', ext: 'clj', category: 'systems', runnable: true, preview: true, color: 'text-green-500 dark:text-green-400', starter: '(defn greet [name]\n  (str "Hello, " name "!"))\n\n(println (greet "Clojure"))\n' },
  asm: { label: 'Assembly (GAS)', ext: 'asm', category: 'systems', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: '.global _start\n.text\n_start:\n    mov $60, %rax\n    xor %rdi, %rdi\n    syscall\n' },
  pascal: { label: 'Pascal', ext: 'pas', category: 'systems', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: 'program Hello;\nbegin\n  writeln(\'Hello from Pascal!\');\nend.\n' },
  fortran: { label: 'Fortran', ext: 'f90', category: 'systems', runnable: true, preview: true, color: 'text-indigo-400', starter: 'program hello\n  print *, "Hello from Fortran!"\nend program hello\n' },
  yaml: { label: 'YAML', ext: 'yaml', category: 'data', runnable: true, preview: true, color: 'text-rose-400', starter: 'name: codelab\nservices:\n  web:\n    port: 3000\n' },
  toml: { label: 'TOML', ext: 'toml', category: 'data', runnable: true, preview: true, color: 'text-orange-400', starter: '[package]\nname = "codelab"\nversion = "0.1.0"\n' },
  xml: { label: 'XML', ext: 'xml', category: 'data', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <item>CodeLab</item>\n</root>\n' },
  svg: { label: 'SVG', ext: 'svg', category: 'web', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" width="200" height="120">\n  <rect width="200" height="120" rx="12" fill="#0f172a"/>\n  <circle cx="100" cy="60" r="32" fill="#0ea5e9"/>\n</svg>\n' },
  markdown: { label: 'Markdown', ext: 'md', category: 'data', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: '# عنوان المستند\n\nاكتب ملاحظاتك هنا باستخدام **Markdown**.\n' },
  dockerfile: { label: 'Dockerfile', ext: 'Dockerfile', category: 'scripting', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'FROM node:22-slim\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD ["npm", "start"]\n' },
  nginx: { label: 'Nginx Config', ext: 'conf', category: 'scripting', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'server {\n  listen 80;\n  server_name example.com;\n}\n' },
  latex: { label: 'LaTeX', ext: 'tex', category: 'data', runnable: true, preview: true, color: 'text-teal-600 dark:text-teal-400', starter: '\\documentclass{article}\n\\begin{document}\nHello from LaTeX!\n\\end{document}\n' },
  solidity: { label: 'Solidity', ext: 'sol', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '// SPDX-License-Identifier: MIT\npragma solidity ^0.8.0;\n\ncontract Hello {\n    string public message = "Hello Solidity";\n}\n' },
  elixir: { label: 'Elixir', ext: 'ex', category: 'scripting', runnable: true, preview: true, color: 'text-purple-500 dark:text-purple-400', starter: 'IO.puts "Hello from Elixir!"\n' },
  objc: { label: 'Objective-C', ext: 'm', category: 'systems', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: '#import <Foundation/Foundation.h>\n\nint main() {\n    NSLog(@"Hello from Objective-C!");\n    return 0;\n}\n' },
  fsharp: { label: 'F#', ext: 'fs', category: 'systems', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'printfn "Hello from F#!"\n' },
  ocaml: { label: 'OCaml', ext: 'ml', category: 'systems', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: 'print_endline "Hello from OCaml!";;\n' },
  nim: { label: 'Nim', ext: 'nim', category: 'scripting', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: 'echo "Hello from Nim!"\n' },
  zig: { label: 'Zig', ext: 'zig', category: 'systems', runnable: true, preview: true, color: 'text-orange-600 dark:text-orange-400', starter: 'const std = @import("std");\npub fn main() void {\n    std.debug.print("Hello from Zig!\\n", .{});\n}\n' },
  elm: { label: 'Elm', ext: 'elm', category: 'web', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: 'module Main exposing (..)\nimport Html exposing (text)\n\nmain = text "Hello from Elm!"\n' },
  crystal: { label: 'Crystal', ext: 'cr', category: 'scripting', runnable: true, preview: true, color: 'text-slate-200 dark:text-slate-100', starter: 'puts "Hello from Crystal!"\n' },
  graphql: { label: 'GraphQL', ext: 'graphql', category: 'data', runnable: true, preview: true, color: 'text-pink-600 dark:text-pink-400', starter: 'type Query {\n  hello: String\n}\n' },
  protobuf: { label: 'Protocol Buffers', ext: 'proto', category: 'data', runnable: true, preview: true, color: 'text-blue-400', starter: 'syntax = "proto3";\npackage codelab;\n\nmessage User {\n  string name = 1;\n  int32 id = 2;\n}\n' },
  v: { label: 'V', ext: 'v', category: 'systems', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: 'fn main() {\n    println("Hello from V!")\n}\n' },
  astro: { label: 'Astro', ext: 'astro', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '---\nconst title = "Hello from Astro";\n---\n<main class="card">\n  <h1>{title}</h1>\n</main>\n' },
  less: { label: 'Less CSS', ext: 'less', category: 'web', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '@primary: #0ea5e9;\n\n.card {\n  border: 1px solid @primary;\n  padding: 16px;\n}\n' },
  stylus: { label: 'Stylus', ext: 'styl', category: 'web', runnable: true, preview: true, color: 'text-lime-600 dark:text-lime-400', starter: 'primary = #22c55e\n\n.card\n  border 1px solid primary\n  padding 16px\n' },
  pug: { label: 'Pug / Jade', ext: 'pug', category: 'web', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'doctype html\nhtml\n  body\n    h1 Hello from Pug!\n' },
  handlebars: { label: 'Handlebars', ext: 'hbs', category: 'web', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: '<div class="entry">\n  <h1>{{title}}</h1>\n  <p>{{body}}</p>\n</div>\n' },
  ejs: { label: 'EJS Template', ext: 'ejs', category: 'web', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: '<h1><%= title %></h1>\n<ul>\n  <% items.forEach((item) => { %>\n    <li><%= item %></li>\n  <% }); %>\n</ul>\n' },
  jinja: { label: 'Jinja2', ext: 'jinja', category: 'web', runnable: true, preview: true, color: 'text-red-500 dark:text-red-400', starter: '<h1>{{ title }}</h1>\n{% for item in items %}\n  <p>{{ item }}</p>\n{% endfor %}\n' },
  coffeescript: { label: 'CoffeeScript', ext: 'coffee', category: 'web', runnable: true, preview: true, color: 'text-amber-700 dark:text-amber-400', starter: 'greet = (name) -> "Hello, #{name}!"\nconsole.log greet("CoffeeScript")\n' },
  livescript: { label: 'LiveScript', ext: 'ls', category: 'web', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'greet = (name) -> "Hello, #{name}!"\nconsole.log greet "LiveScript"\n' },
  wasm: { label: 'WebAssembly (WAT)', ext: 'wat', category: 'web', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: '(module\n  (func (export "add") (param i32 i32) (result i32)\n    local.get 0\n    local.get 1\n    i32.add))\n' },
  mdx: { label: 'MDX (React Markdown)', ext: 'mdx', category: 'web', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: '# Hello MDX\n\nInteractive **Markdown** + JSX component.\n\n<button>Click Me</button>\n' },
  twig: { label: 'Twig Template', ext: 'twig', category: 'web', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: '<section>\n  <h2>{{ heading|upper }}</h2>\n</section>\n' },
  d: { label: 'D Language', ext: 'd', category: 'systems', runnable: true, preview: true, color: 'text-red-600 dark:text-red-400', starter: 'import std.stdio;\n\nvoid main() {\n    writeln("Hello from D!");\n}\n' },
  ada: { label: 'Ada', ext: 'adb', category: 'systems', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'with Ada.Text_IO;\nprocedure Hello is\nbegin\n  Ada.Text_IO.Put_Line("Hello from Ada!");\nend Hello;\n' },
  cobol: { label: 'COBOL', ext: 'cob', category: 'systems', runnable: true, preview: true, color: 'text-sky-700 dark:text-sky-400', starter: '       IDENTIFICATION DIVISION.\n       PROGRAM-ID. HELLO.\n       PROCEDURE DIVISION.\n           DISPLAY "Hello from COBOL!".\n           STOP RUN.\n' },
  lisp: { label: 'Common Lisp', ext: 'lisp', category: 'systems', runnable: true, preview: true, color: 'text-slate-600 dark:text-slate-300', starter: '(defun greet (name)\n  (format t "Hello, ~A!~%" name))\n(greet "Lisp")\n' },
  scheme: { label: 'Scheme', ext: 'scm', category: 'systems', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: '(define (square x) (* x x))\n(display (square 7))\n(newline)\n' },
  racket: { label: 'Racket', ext: 'rkt', category: 'systems', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: '#lang racket\n(displayln "Hello from Racket!")\n' },
  prolog: { label: 'Prolog', ext: 'pro', category: 'systems', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'language(prolog).\n?- write(\'Hello from Prolog!\'), nl.\n' },
  haxe: { label: 'Haxe', ext: 'hx', category: 'systems', runnable: true, preview: true, color: 'text-orange-500 dark:text-orange-400', starter: 'class Main {\n  static function main() {\n    trace("Hello from Haxe!");\n  }\n}\n' },
  mojo: { label: 'Mojo', ext: 'mojo', category: 'systems', runnable: true, preview: true, color: 'text-orange-600 dark:text-orange-400', starter: 'fn main():\n    print("Hello from Mojo!")\n' },
  gleam: { label: 'Gleam', ext: 'gleam', category: 'systems', runnable: true, preview: true, color: 'text-pink-500 dark:text-pink-400', starter: 'import gleam/io\n\npub fn main() {\n  io.println("Hello from Gleam!")\n}\n' },
  odin: { label: 'Odin', ext: 'odin', category: 'systems', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'package main\nimport "core:fmt"\n\nmain :: proc() {\n    fmt.println("Hello from Odin!")\n}\n' },
  systemverilog: { label: 'SystemVerilog', ext: 'sv', category: 'systems', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: 'module top;\n  initial begin\n    $display("Hello from SystemVerilog!");\n  end\nendmodule\n' },
  vhdl: { label: 'VHDL', ext: 'vhd', category: 'systems', runnable: true, preview: true, color: 'text-emerald-600 dark:text-emerald-400', starter: 'library IEEE;\nuse IEEE.STD_LOGIC_1164.ALL;\nentity main is\nend main;\n' },
  forth: { label: 'Forth', ext: 'fth', category: 'systems', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: ': GREET ." Hello from Forth!" CR ;\nGREET\n' },
  prisma: { label: 'Prisma Schema', ext: 'prisma', category: 'data', runnable: true, preview: true, color: 'text-teal-500 dark:text-teal-400', starter: 'datasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\nmodel User {\n  id    Int     @id @default(autoincrement())\n  email String  @unique\n  name  String?\n}\n' },
  terraform: { label: 'Terraform (HCL)', ext: 'tf', category: 'scripting', runnable: true, preview: true, color: 'text-violet-500 dark:text-violet-400', starter: 'terraform {\n  required_version = ">= 1.5.0"\n}\n\nvariable "region" {\n  default = "us-east-1"\n}\n' },
  cypher: { label: 'Cypher (Neo4j)', ext: 'cql', category: 'data', runnable: true, preview: true, color: 'text-cyan-500 dark:text-cyan-400', starter: 'MATCH (u:User)-[:CREATED]->(p:Project)\nRETURN u.name, p.title\nLIMIT 10;\n' },
  sparql: { label: 'SPARQL', ext: 'rq', category: 'data', runnable: true, preview: true, color: 'text-blue-500 dark:text-blue-400', starter: 'PREFIX schema: <http://schema.org/>\nSELECT ?name WHERE {\n  ?person schema:name ?name .\n} LIMIT 10\n' },
  ini: { label: 'INI / Config', ext: 'ini', category: 'data', runnable: true, preview: true, color: 'text-slate-500 dark:text-slate-400', starter: '[app]\nname = CodeLab IDE\nport = 3000\ndebug = false\n' },
  dotenv: { label: '.env (Env Vars)', ext: 'env', category: 'data', runnable: true, preview: true, color: 'text-amber-500 dark:text-amber-400', starter: 'APP_NAME=CodeLab\nPORT=3000\nNODE_ENV=production\n' },
  csv: { label: 'CSV Table', ext: 'csv', category: 'data', runnable: true, preview: true, color: 'text-emerald-600 dark:text-emerald-400', starter: 'id,name,language,category\n1,CodeLab,TypeScript,web\n2,Pyodide,Python,systems\n' },
  http: { label: 'HTTP Request', ext: 'http', category: 'data', runnable: true, preview: true, color: 'text-sky-500 dark:text-sky-400', starter: 'GET https://api.example.com/health HTTP/1.1\nAccept: application/json\n' },
  nix: { label: 'Nix', ext: 'nix', category: 'scripting', runnable: true, preview: true, color: 'text-blue-400', starter: '{ pkgs ? import <nixpkgs> {} }:\npkgs.mkShell {\n  buildInputs = [ pkgs.nodejs ];\n}\n' },
  cmake: { label: 'CMake', ext: 'cmake', category: 'scripting', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: 'cmake_minimum_required(VERSION 3.20)\nproject(CodeLabApp)\nadd_executable(app main.cpp)\n' },
  makefile: { label: 'Makefile', ext: 'mk', category: 'scripting', runnable: true, preview: true, color: 'text-amber-600 dark:text-amber-400', starter: 'all: build\n\nbuild:\n\t@echo "Building project..."\n' },
  tcl: { label: 'Tcl', ext: 'tcl', category: 'scripting', runnable: true, preview: true, color: 'text-sky-600 dark:text-sky-400', starter: 'puts "Hello from Tcl!"\n' },
  vb: { label: 'Visual Basic .NET', ext: 'vb', category: 'scripting', runnable: true, preview: true, color: 'text-blue-600 dark:text-blue-400', starter: 'Module Program\n  Sub Main()\n    Console.WriteLine("Hello from VB.NET!")\n  End Sub\nEnd Module\n' },
  gherkin: { label: 'Gherkin (BDD)', ext: 'feature', category: 'scripting', runnable: true, preview: true, color: 'text-emerald-500 dark:text-emerald-400', starter: 'Feature: Live Preview\n  Scenario: Render HTML page\n    Given an index.html file\n    When I click Run\n    Then the preview updates immediately\n' },
  smalltalk: { label: 'Smalltalk', ext: 'st', category: 'scripting', runnable: true, preview: true, color: 'text-indigo-500 dark:text-indigo-400', starter: 'Transcript show: \'Hello from Smalltalk!\'; cr.\n' },
  diff: { label: 'Git Diff / Patch', ext: 'diff', category: 'data', runnable: true, preview: true, color: 'text-rose-500 dark:text-rose-400', starter: '--- a/index.html\n+++ b/index.html\n@@ -1,3 +1,3 @@\n-<h1>Old</h1>\n+<h1>New CodeLab</h1>\n' },
  text: { label: 'Plain Text', ext: 'txt', category: 'data', runnable: false, preview: false, color: 'text-slate-500 dark:text-slate-400', starter: '' },
};

export const ALL_LANGUAGE_OPTIONS = Object.entries(LANG_META).map(([id, info]) => ({
  id,
  ...info,
}));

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
  if (/^dockerfile$/i.test(clean)) return 'dockerfile';
  if (/^makefile$/i.test(clean)) return 'makefile';
  if (/^\.env(?:\..+)?$/i.test(clean)) return 'dotenv';
  if (/^cmakelists\.txt$/i.test(clean)) return 'cmake';
  const idx = clean.lastIndexOf('.');
  if (idx === -1) return 'text';
  const ext = clean.slice(idx + 1).toLowerCase();
  if (MEDIA_EXT_TO_KIND[ext]) return MEDIA_EXT_TO_KIND[ext];
  return FILE_EXT_TO_LANG[ext] || 'text';
}

export function getLangMeta(lang) {
  if (lang === 'image') return { label: 'Image', ext: 'png', runnable: false, preview: true, color: 'text-emerald-500 dark:text-emerald-400' };
  if (lang === 'video') return { label: 'Video', ext: 'mp4', runnable: false, preview: true, color: 'text-purple-500 dark:text-purple-400' };
  if (lang === 'audio') return { label: 'Audio', ext: 'mp3', runnable: false, preview: true, color: 'text-pink-500 dark:text-pink-400' };
  return LANG_META[lang] || LANG_META.text;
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
];

export const DEV = {
  name: 'محمود مدحت',
  phone: '01040630335',
  wa: 'https://wa.me/201040630335',
  bio: 'مطور برمجيات شغوف ببناء أدوات وتجارب برمجية عملية وسريعة للمطورين.',
  tech: ['React', 'Next.js', 'TypeScript', 'Python', 'C++', 'Java', 'Tailwind', 'Node.js'],
};
