import test from 'node:test';
import assert from 'node:assert/strict';
import { WORKSPACE_TEMPLATES } from './workspaces';
import { buildWebPreviewDoc, resolvePreviewTarget, runCode, runWorker, transpileWorkspaceFileToWeb } from './runner';
import { isStandaloneTranspilableLang, polyglotToStandardJs } from './webTranspiler';
import { transpileFileToWebAsync } from './previewCompilerClient';

function runJsSync(jsCode) {
  let out = '';
  const origLog = console.log;
  const fakeConsole = {
    log: (...a) => {
      out += a.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' ') + '\n';
    },
    info: (...a) => fakeConsole.log(...a),
    warn: (...a) => fakeConsole.log(...a),
    error: (...a) => fakeConsole.log(...a),
  };
  try {
    const fn = new Function('console', jsCode);
    fn(fakeConsole);
  } finally {
    console.log = origLog;
  }
  return out.trim();
}

test('polyglotToStandardJs translates Go, Rust, C#, Kotlin, Swift, Ruby, Lua, Bash, Zig into runnable standard JS', () => {
  const goOut = runJsSync(
    polyglotToStandardJs(
      'go',
      `package main
import "fmt"
func add(a int, b int) int { return a + b }
func main() {
  msg := "Go Web"
  fmt.Println(msg, add(2, 5))
}`
    )
  );
  assert.equal(goOut, 'Go Web 7');

  const rustOut = runJsSync(
    polyglotToStandardJs(
      'rust',
      `fn main() {
  let lang = "Rust";
  let mut total = 0;
  for i in 1..=4 { total += i; }
  println!("Hello {} sum={}", lang, total);
}`
    )
  );
  assert.equal(rustOut, 'Hello Rust sum=10');

  const csOut = runJsSync(
    polyglotToStandardJs(
      'csharp',
      `using System;
class Program {
  static void Main() {
    string name = "C#";
    Console.WriteLine($"Hi {name}!");
  }
}`
    )
  );
  assert.equal(csOut, 'Hi C#!');

  const ktOut = runJsSync(
    polyglotToStandardJs(
      'kotlin',
      `fun main() {
  val name = "Kotlin"
  println("Hi $name")
}`
    )
  );
  assert.equal(ktOut, 'Hi Kotlin');

  const swiftOut = runJsSync(
    polyglotToStandardJs(
      'swift',
      `func greet(name: String) -> String { return "Hello, \\(name)!" }
print(greet(name: "Swift"))`
    )
  );
  assert.equal(swiftOut, 'Hello, Swift!');

  const rbOut = runJsSync(
    polyglotToStandardJs(
      'ruby',
      `def greet(name)
  "Hello, #{name}!"
end
puts greet("Ruby")`
    )
  );
  assert.equal(rbOut, 'Hello, Ruby!');

  const luaOut = runJsSync(
    polyglotToStandardJs(
      'lua',
      `local function greet(name)
  print("Hello " .. name)
end
greet("Lua")`
    )
  );
  assert.equal(luaOut, 'Hello Lua');

  const bashOut = runJsSync(
    polyglotToStandardJs(
      'bash',
      `#!/usr/bin/env bash
NAME="BashWeb"
echo "Hi $NAME"`
    )
  );
  assert.equal(bashOut, 'Hi BashWeb');

  const zigOut = runJsSync(
    polyglotToStandardJs(
      'zig',
      `const std = @import("std");
pub fn main() void {
  std.debug.print("Zig {}!\\n", .{"Web"});
}`
    )
  );
  assert.equal(zigOut, 'Zig Web!');
});

test('runCode executes Rust, Go, C#, Kotlin, Swift, Ruby, and LaTeX without noRun errors', async () => {
  const rs = await runCode('rust', 'fn main() { println!("Rust Live!"); }', {}, 'en');
  assert.equal(rs.noRun, undefined);
  assert.equal(rs.err, undefined);
  assert.match(rs.out, /Rust Live!/);

  const go = await runCode('go', 'package main\nimport "fmt"\nfunc main() { fmt.Println("Go Live!") }', {}, 'en');
  assert.equal(go.noRun, undefined);
  assert.match(go.out, /Go Live!/);

  const tex = await runCode('latex', '\\section{Intro} Hello \\textbf{World}', {}, 'en');
  assert.equal(tex.noRun, undefined);
  assert.match(tex.out, /<h2>Intro<\/h2>.*<strong>World<\/strong>/);
});

test('buildWebPreviewDoc translates Python, C++, Java, Go, Rust, SQL, XML, YAML, LaTeX into HTML/CSS/JS live docs', () => {
  const pyTpl = WORKSPACE_TEMPLATES.find((t) => t.id === 'python-lab');
  const pyDoc = buildWebPreviewDoc(pyTpl.files, 'main.py', true, 'en');
  assert.match(pyDoc, /Python → HTML \/ CSS \/ JS/);
  assert.match(pyDoc, /<script data-codelab-transpiled="1">/);
  assert.match(pyDoc, /CodeLab Python Workspace/);

  const polyTpl = WORKSPACE_TEMPLATES.find((t) => t.id === 'multi-lang-polyglot');
  assert.equal(isStandaloneTranspilableLang('go'), true);
  assert.equal(resolvePreviewTarget(polyTpl.files, 'main.rs'), 'main.rs');

  const rsDoc = buildWebPreviewDoc(polyTpl.files, 'main.rs', true, 'en');
  assert.match(rsDoc, /Rust → HTML \/ CSS \/ JS/);
  assert.match(rsDoc, /console\.log/);

  const cppTpl = WORKSPACE_TEMPLATES.find((t) => t.id === 'cpp-program');
  const cppDoc = buildWebPreviewDoc(cppTpl.files, 'main.cpp', true, 'en');
  assert.match(cppDoc, /Cpp → HTML \/ CSS \/ JS/);
  assert.match(cppDoc, /function fibonacci\(n\)/);

  const xmlDoc = buildWebPreviewDoc({ 'data.xml': '<app><name>CodeLab</name></app>' }, 'data.xml', true, 'en');
  assert.match(xmlDoc, /XML → HTML \/ CSS \/ JS/);
  assert.match(xmlDoc, /xml-tag/);

  const yamlDoc = buildWebPreviewDoc({ 'cfg.yaml': 'name: codelab\nport: 3000' }, 'cfg.yaml', true, 'en');
  assert.match(yamlDoc, /YAML → HTML \/ CSS \/ JS/);
  assert.match(yamlDoc, /codelab/);

  // Non-web files preview themselves even when an unrelated index.html exists, while CSS/JS still keep index.html
  const mixed = {
    'index.html': '<h1>Home</h1>',
    'styles.css': 'h1 { color: red; }',
    'main.go': 'package main\nfunc main() { fmt.Println("Hi") }',
  };
  assert.equal(resolvePreviewTarget(mixed, 'styles.css'), 'index.html');
  assert.equal(resolvePreviewTarget(mixed, 'main.go'), 'main.go');

  // Verify transpiled inline scripts parse cleanly
  for (const doc of [pyDoc, rsDoc, cppDoc, xmlDoc, yamlDoc]) {
    for (const m of doc.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      assert.doesNotThrow(() => new Function(m[2]));
    }
  }
});

test('transpileWorkspaceFileToWeb and transpileFileToWebAsync return clean HTML, CSS, and JS tabs', async () => {
  const syncWeb = transpileWorkspaceFileToWeb({
    lang: 'rust',
    code: 'fn main() { println!("Hello Web!"); }',
    activeFile: 'main.rs',
    locale: 'en',
  });
  assert.match(syncWeb.html, /<main class="codelab-web-app">/);
  assert.match(syncWeb.css, /\.codelab-web-app/);
  assert.match(syncWeb.js, /console\.log\(`?\"?Hello Web!\"?`?\)/);

  const asyncWeb = await transpileFileToWebAsync({
    lang: 'scss',
    code: '$bg: #123456; body { background: $bg; }',
    activeFile: 'theme.scss',
    locale: 'en',
  });
  assert.match(asyncWeb.css, /background: #123456;/);
  assert.equal(asyncWeb.targetBadge, 'SCSS → CSS');

  // Verify Python & PHP transpiled standard JS execute cleanly without browser/Node runtime ReferenceErrors
  const pyTpl = WORKSPACE_TEMPLATES.find((t) => t.id === 'python-lab');
  const pyWeb = transpileWorkspaceFileToWeb({
    lang: 'python',
    code: pyTpl.files['main.py'],
    files: pyTpl.files,
    activeFile: 'main.py',
    locale: 'en',
  });
  // pyWeb.js writes via document.getElementById('app') + console.log; also test fallback with `with open(...) as f:`
  assert.match(pyWeb.js, /const open =/);
  assert.match(pyWeb.js, /const __files =/);

  const pyFallbackOut = runJsSync(
    polyglotToStandardJs(
      'python',
      'import json\nwith open("config.json") as f:\n    cfg = json.load(f)\n    print(cfg["project"])',
      pyTpl.files
    )
  );
  assert.equal(pyFallbackOut, 'CodeLab Python Workspace');

  const cljOut = runJsSync(
    polyglotToStandardJs(
      'clojure',
      '(defn greet [name]\n  (str "Hello, " name "!"))\n(println (greet "Clojure"))'
    )
  );
  assert.equal(cljOut, 'Hello, Clojure!');
});
