import test from 'node:test';
import assert from 'node:assert/strict';
import { compileScss } from './scssCompiler';
import { injectInfiniteLoopGuards } from './loopGuard';
import {
  buildCdnModuleUrl,
  buildImportMapObject,
  buildImportMapScriptTag,
  extractExternalSpecifiersFromCode,
  isBarePackageSpecifier,
  isBuiltinShimPackage,
} from './cdnResolver';
import { HMR_CLIENT_SCRIPT } from './hmrEngine';
import { compileWorkspaceBundle, preprocessCss } from './previewBundler';
import { buildWebPreviewDoc, runMain } from './runner';
import { compileCssHmrAsync, compilePreviewDocAsync } from './previewCompilerClient';

test('compileScss compiles nested selectors, & parent refs, $variables, @mixin/@include, @media, and preserves https:// URLs', () => {
  const scss = `
    $accent: #38bdf8;
    $pad: 16px;
    $pad: 99px !default;

    @mixin pill($bg: #0ea5e9) {
      background: $bg;
      border-radius: 999px;
    }

    // Top-level comment
    .card {
      padding: $pad;
      background-image: url(https://example.com/bg.png); // inline comment
      .title {
        color: $accent;
      }
      &:hover {
        transform: translateY(-2px);
      }
      &__cta {
        @include pill(#2563eb);
      }
      @media (min-width: 768px) {
        padding: 24px;
      }
    }
  `;

  const css = compileScss(scss, 'styles.scss');
  assert.match(css, /\.card \{ padding: 16px; background-image: url\(https:\/\/example\.com\/bg\.png\); \}/);
  assert.match(css, /\.card \.title \{ color: #38bdf8; \}/);
  assert.match(css, /\.card:hover \{ transform: translateY\(-2px\); \}/);
  assert.match(css, /\.card__cta \{ background: #2563eb; border-radius: 999px; \}/);
  assert.match(css, /@media \(min-width: 768px\) \{\s*\.card \{ padding: 24px; \}\s*\}/);
  assert.doesNotMatch(css, /Top-level comment/);
  assert.doesNotMatch(css, /\b99px\b/);

  // Ensure preprocessCss delegates to full SCSS compiler
  const viaPreprocess = preprocessCss('.box { span { color: red; } }', 'box.scss');
  assert.match(viaPreprocess, /\.box span \{ color: red; \}/);
});

test('injectInfiniteLoopGuards aborts infinite while, for, do-while, and single-statement loops without touching strings/comments', () => {
  const whileLoop = injectInfiniteLoopGuards('let n = 0; while (true) { n++; }', { maxMs: 50, maxIterations: 500 });
  assert.throws(() => new Function(whileLoop)(), /Infinite loop protection/);

  const forLoop = injectInfiniteLoopGuards('for (;;) {}', { maxMs: 50, maxIterations: 500 });
  assert.throws(() => new Function(forLoop)(), /Infinite loop protection/);

  const singleLine = injectInfiniteLoopGuards('if (true) while (true) ;', { maxMs: 50, maxIterations: 500 });
  assert.throws(() => new Function(singleLine)(), /Infinite loop protection/);

  const doWhile = injectInfiniteLoopGuards('do { let x = 1; } while (true);', { maxMs: 50, maxIterations: 500 });
  assert.throws(() => new Function(doWhile)(), /Infinite loop protection/);

  // Finite loop & strings containing loop keywords work normally
  const validCode = injectInfiniteLoopGuards(
    'const txt = "while (true) {}"; let sum = 0; for (let i = 0; i < 25; i++) sum += i; return txt + ":" + sum;',
    { maxMs: 500, maxIterations: 5000 }
  );
  assert.equal(new Function(validCode)(), 'while (true) {}:300');

  // runMain catches infinite loops safely
  const mainRes = runMain('while (true) {}');
  assert.match(mainRes.err || '', /Infinite loop protection|RangeError|aborted/i);
});

test('cdnResolver identifies external npm packages, excludes local & builtin shims, and builds esm.sh importmaps', () => {
  assert.equal(isBarePackageSpecifier('canvas-confetti'), true);
  assert.equal(isBarePackageSpecifier('@tanstack/react-table'), true);
  assert.equal(isBarePackageSpecifier('lodash-es/debounce'), true);
  assert.equal(isBarePackageSpecifier('./local'), false);
  assert.equal(isBarePackageSpecifier('@/components/Card'), false);
  assert.equal(isBuiltinShimPackage('react'), true);
  assert.equal(isBuiltinShimPackage('lucide-react'), true);
  assert.equal(isBuiltinShimPackage('dayjs'), false);

  const code = `
    import React from 'react';
    import confetti from 'canvas-confetti';
    import dayjs from 'dayjs';
    import { debounce } from 'lodash-es/debounce';
    import Card from './Card';
    const msg = "import fake from 'not-a-pkg'";
  `;
  const pkgs = extractExternalSpecifiersFromCode(code);
  assert.deepEqual(pkgs.sort(), ['canvas-confetti', 'dayjs', 'lodash-es/debounce']);

  assert.equal(buildCdnModuleUrl('dayjs'), 'https://esm.sh/dayjs');
  const mapObj = buildImportMapObject(pkgs);
  assert.equal(mapObj.imports['canvas-confetti'], 'https://esm.sh/canvas-confetti');
  assert.equal(mapObj.imports['lodash-es/debounce'], 'https://esm.sh/lodash-es/debounce');
  assert.equal(mapObj.imports['lodash-es/'], 'https://esm.sh/lodash-es/');

  const mapTag = buildImportMapScriptTag(['dayjs']);
  assert.match(mapTag, /<script type="importmap" data-codelab-importmap="true">/);
  assert.match(mapTag, /https:\/\/esm\.sh\/dayjs/);
});

test('compileWorkspaceBundle & buildWebPreviewDoc wire CDN dependencies, loop guards, and parseable HMR DOM-diffing client', () => {
  const files = {
    'styles.scss': '$fg: #e2e8f0;\n.app { color: $fg; h1 { font-size: 20px; } }',
    'App.tsx': `
      import React from 'react';
      import confetti from 'canvas-confetti';
      export default function App() {
        const items = [1, 2, 3];
        for (let i = 0; i < items.length; i++) {}
        return <div className="app"><h1>{typeof confetti}</h1></div>;
      }
    `,
  };

  const bundle = compileWorkspaceBundle(files, 'App.tsx');
  assert.deepEqual(bundle.externalPackages, ['canvas-confetti']);
  assert.match(bundle.runtimeScript, /"canvas-confetti":"https:\/\/esm\.sh\/canvas-confetti"/);
  assert.match(bundle.runtimeScript, /Infinite loop protection/);

  const doc = buildWebPreviewDoc(files, 'App.tsx', true, 'en');
  assert.match(doc, /<script type="importmap" data-codelab-importmap="true">/);
  assert.match(doc, /\.app h1 \{ font-size: 20px; \}/);
  assert.match(doc, /morphChildren/);
  assert.match(doc, /savedScrolls/);

  // Verify every emitted <script> inside the preview document parses cleanly in JS
  for (const m of doc.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/type=["']?importmap["']?/i.test(m[1])) {
      assert.doesNotThrow(() => JSON.parse(m[2]));
    } else {
      assert.doesNotThrow(() => new Function(m[2]));
    }
  }

  // Verify HMR script itself parses cleanly
  const hmrScriptBody = HMR_CLIENT_SCRIPT.replace(/^<script[^>]*>|<\/script>$/gi, '');
  assert.doesNotThrow(() => new Function(hmrScriptBody));
});

test('previewCompilerClient compiles preview docs and CSS HMR payloads asynchronously with fallback', async () => {
  const files = {
    'index.html': '<!DOCTYPE html><html><head></head><body><h1>Hello</h1></body></html>',
    'styles.scss': '.box { .inner { color: #0ea5e9; } }',
  };
  const doc = await compilePreviewDocAsync({ files, activeFile: 'index.html', injectBridge: true, locale: 'en' });
  assert.match(doc, /\.box \.inner \{ color: #0ea5e9; \}/);

  const cssRes = await compileCssHmrAsync({ files, changedStyleFiles: ['styles.scss'] });
  assert.equal(cssRes.stylesPayload.length, 1);
  assert.match(cssRes.stylesPayload[0].css, /\.box \.inner \{ color: #0ea5e9; \}/);
});

test('injectInfiniteLoopGuards is idempotent and buildWebPreviewDoc avoids duplicate declarations across inlined and inline scripts', () => {
  const once = injectInfiniteLoopGuards('while (true) {}');
  const twice = injectInfiniteLoopGuards(once);
  assert.equal(twice, once);

  const htmlDoc = buildWebPreviewDoc(
    {
      'index.html': '<!DOCTYPE html><html><body><script src="app.js"></script><script>for (let i = 0; i < 3; i++) {}</script></body></html>',
      'app.js': 'while (true) {}',
    },
    'app.js',
    true,
    'en'
  );
  // __clS1 must appear only once as var declaration inside app.js, and inline script gets __clS2
  const decls = htmlDoc.match(/var __clS\d+=/g) || [];
  assert.equal(decls.length, 2);
  assert.equal(new Set(decls).size, 2);
  assert.doesNotMatch(htmlDoc, /\blet __clS\d+=/);
});

test('large HTML/JS diagnostics complete quickly without hangs and runner preserves $ tokens and native CDN module scripts', async () => {
  const { diagnose } = await import('./diagnostics');
  const hugeHtml = `<!DOCTYPE html><html><head><title>Large</title></head><body>\n${'<div class="row"><span>Item</span></div>\n'.repeat(10000)}</body></html>`;
  const t0 = Date.now();
  const htmlDiags = diagnose(hugeHtml, 'html');
  const htmlMs = Date.now() - t0;
  assert.equal(Array.isArray(htmlDiags), true);
  assert.ok(htmlMs < 1500, `Expected large HTML diagnose < 1500ms, got ${htmlMs}ms`);

  const hugeJs = Array.from({ length: 10000 }, (_, i) => `const item_${i} = "val_${i}";`).join('\n');
  const t1 = Date.now();
  const jsDiags = diagnose(hugeJs, 'javascript');
  const jsMs = Date.now() - t1;
  assert.equal(Array.isArray(jsDiags), true);
  assert.ok(jsMs < 1500, `Expected large JS diagnose < 1500ms, got ${jsMs}ms`);

  // Ensure literal $&, $$, $' inside HTML strings are NOT corrupted during script/CSS/bridge injection
  const dollarDoc = buildWebPreviewDoc(
    {
      'index.html': '<!DOCTYPE html><html><head></head><body><pre id="out">Cost: $$100 and $& and $\'</pre><script src="main.js"></script></body></html>',
      'main.js': 'window.__dollar = "$& $$ $\'";',
    },
    'index.html',
    true,
    'en'
  );
  assert.match(dollarDoc, /Cost: \$\$100 and \$& and \$'/);
  assert.match(dollarDoc, /window\.__dollar = "\$& \$\$ \$'"/);

  // Ensure inline <script type="module"> with external CDN URL imports stays a native type="module"
  const moduleHtmlDoc = buildWebPreviewDoc(
    {
      'index.html': '<!DOCTYPE html><html><head></head><body><canvas id="c"></canvas><script type="module">import * as THREE from "https://esm.sh/three"; console.log(Boolean(THREE));</script></body></html>',
    },
    'index.html',
    false,
    'en'
  );
  assert.match(moduleHtmlDoc, /<script type="module">\s*import \* as THREE from "https:\/\/esm\.sh\/three"/);
});


