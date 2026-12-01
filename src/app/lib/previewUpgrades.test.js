import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdownToHtml } from './markdownParser';
import { classifyPreviewUpdate, diffChangedFiles } from './hmrEngine';
import {
  listWorkspaceRoutes,
  normalizePreviewRoute,
  parseSimpleBrowserInput,
  resolveWorkspaceRouteTarget,
  sanitizeEmbedUrl,
} from './simpleBrowser';
import {
  compileSvelteComponent,
  compileVueSfc,
  isAngularComponent,
  preprocessAngularCode,
} from './frameworkCompilers';
import { buildWebPreviewDoc, detectHtmlResponse, resolvePreviewTarget } from './runner';

test('renderMarkdownToHtml renders headings, GFM tables, tasks, fenced code, and sanitizes XSS URLs', () => {
  const md = [
    '# Main Title',
    '## Subheading',
    '',
    'Paragraph with **bold**, _italic_, ~~old~~ and `inline()`.',
    '',
    '- [x] Done item',
    '- [ ] Pending item',
    '',
    '| Feature | Status | Score |',
    '|:--------|:------:|------:|',
    '| HMR | Ready | 100 |',
    '',
    '```js',
    'const x = 1 < 2;',
    '```',
    '',
    '> Quote line',
    '',
    '[Safe Link](https://example.com) and [Bad](javascript:alert(1))',
  ].join('\n');

  const html = renderMarkdownToHtml(md);
  assert.match(html, /<h1>Main Title<\/h1>/);
  assert.match(html, /<h2>Subheading<\/h2>/);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<em>italic<\/em>/);
  assert.match(html, /<del>old<\/del>/);
  assert.match(html, /<code>inline\(\)<\/code>/);
  assert.match(html, /<input type="checkbox" disabled checked \/>/);
  assert.match(html, /<table><thead><tr><th style="text-align:left">Feature<\/th>/);
  assert.match(html, /<div class="md-code-lang">js<\/div>/);
  assert.match(html, /const x = 1 &lt; 2;/);
  assert.match(html, /<blockquote><p>Quote line<\/p><\/blockquote>/);
  assert.match(html, /href="https:\/\/example\.com"/);
  assert.match(html, /href="#"/);
  assert.doesNotMatch(html, /javascript:alert/);
});

test('buildWebPreviewDoc renders Markdown files as rich HTML documents', () => {
  const files = {
    'README.md': '# Hello Docs\n\n| Col |\n|-----|\n| Val |\n',
  };
  const doc = buildWebPreviewDoc(files, 'README.md', true, 'en');
  assert.match(doc, /<h1>Hello Docs<\/h1>/);
  assert.match(doc, /<table>/);
  assert.match(doc, /data-codelab-hmr-client="true"/);
});

test('detectHtmlResponse and backend HTML preview in buildWebPreviewDoc', () => {
  assert.equal(detectHtmlResponse('<h1>Hello from PHP</h1>'), true);
  assert.equal(detectHtmlResponse('Plain text output\nLine 2'), false);

  const phpFiles = {
    'index.php': '<?php echo "<h1>Dynamic Server</h1>"; ?>',
  };
  const htmlExecDoc = buildWebPreviewDoc(phpFiles, 'index.php', true, 'en', {
    execResult: { out: '<section class="card"><h1>Dynamic Server</h1></section>', err: '', stderr: '' },
  });
  assert.match(htmlExecDoc, /<section class="card"><h1>Dynamic Server<\/h1><\/section>/);
  assert.match(htmlExecDoc, /data-codelab-hmr-client="true"/);

  const textExecDoc = buildWebPreviewDoc(phpFiles, 'index.php', false, 'en', {
    execResult: { out: 'Count = 42', err: '', stderr: '' },
  });
  assert.match(textExecDoc, /<pre\b[^>]*>Count = 42<\/pre>/);
});

test('Vue SFC, Svelte component, and Angular @Component compile for in-memory preview', () => {
  const vueCode = `
<template><button @click="count++">{{ count }}</button></template>
<script setup>
import { ref } from 'vue';
const count = ref(0);
</script>
<style>.btn { color: red; }</style>
`;
  const vueCompiled = compileVueSfc(vueCode, 'App.vue');
  assert.match(vueCompiled.moduleCode, /__codelabFramework: 'vue'/);
  assert.equal(vueCompiled.css, '.btn { color: red; }');

  const svelteCode = `
<script>
  let count = 0;
  $: doubled = count * 2;
  function inc() { count += 1; }
</script>
<button on:click={inc}>{count} ({doubled})</button>
`;
  const svelteCompiled = compileSvelteComponent(svelteCode, 'App.svelte');
  assert.match(svelteCompiled.moduleCode, /__codelabFramework: 'svelte'/);
  assert.match(svelteCompiled.moduleCode, /__isComputed: true/);

  const ngCode = `
import { Component } from '@angular/core';
@Component({
  selector: 'app-root',
  template: '<h1>{{ title }}</h1>',
  styles: ['h1 { color: teal; }']
})
export class AppComponent {
  title = 'Angular Live';
}
`;
  assert.equal(isAngularComponent(ngCode, 'app.component.ts'), true);
  const ngOut = preprocessAngularCode(ngCode);
  assert.match(ngOut, /class AppComponent/);
  assert.match(ngOut, /AppComponent\.__ngComponent = \{/);
  assert.match(ngOut, /h1 \{ color: teal; \}/);

  const vuePreview = buildWebPreviewDoc({ 'App.vue': vueCode }, 'App.vue', true, 'en');
  assert.match(vuePreview, /data-codelab-frameworks="true"/);
  assert.match(vuePreview, /mountVue/);
  for (const m of vuePreview.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)) {
    assert.doesNotThrow(() => new Function(m[1]), 'Vue preview inline scripts must parse cleanly');
  }

  const sveltePreview = buildWebPreviewDoc({ 'App.svelte': svelteCode }, 'App.svelte', true, 'en');
  assert.match(sveltePreview, /data-codelab-frameworks="true"/);
  assert.match(sveltePreview, /mountSvelte/);
  for (const m of sveltePreview.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)) {
    assert.doesNotThrow(() => new Function(m[1]), 'Svelte preview inline scripts must parse cleanly');
  }

  const ngPreview = buildWebPreviewDoc({ 'app.component.ts': ngCode }, 'app.component.ts', true, 'en');
  assert.match(ngPreview, /mountAngular/);
  for (const m of ngPreview.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)) {
    assert.doesNotThrow(() => new Function(m[1]), 'Angular preview inline scripts must parse cleanly');
  }
});

test('hmrEngine diffChangedFiles and classifyPreviewUpdate select css-hmr, dom-hmr, none, or full-reload', () => {
  const base = {
    'index.html': '<h1>Hi</h1>',
    'styles.css': 'body { color: black; }',
    'app.js': 'console.log(1);',
  };
  const cssEdited = { ...base, 'styles.css': 'body { color: crimson; }' };
  const htmlEdited = { ...base, 'index.html': '<h1>Updated</h1>' };

  assert.deepEqual(diffChangedFiles(base, cssEdited), ['styles.css']);

  const unchanged = classifyPreviewUpdate({
    prevFiles: base,
    nextFiles: { ...base },
    activeFile: 'index.html',
    prevActiveFile: 'index.html',
    prevTarget: 'index.html',
    nextTarget: 'index.html',
    hasMountedPreview: true,
  });
  assert.equal(unchanged.mode, 'none');

  const tabSwitchedToCss = classifyPreviewUpdate({
    prevFiles: base,
    nextFiles: { ...base },
    activeFile: 'styles.css',
    prevActiveFile: 'index.html',
    prevTarget: 'index.html',
    nextTarget: 'index.html',
    hasMountedPreview: true,
  });
  assert.equal(tabSwitchedToCss.mode, 'none');

  // Sibling index.html does not override explicit Vue SFC or PHP HTML execResult
  const mixedFiles = {
    'index.html': '<h1>Static Home</h1>',
    'demo.vue': '<template><h2>Vue Wins</h2></template><script setup></script>',
    'server.php': '<?php echo "<h1>PHP HTML Wins</h1>"; ?>',
  };
  assert.equal(resolvePreviewTarget(mixedFiles, 'demo.vue'), 'demo.vue');
  const vueDoc = buildWebPreviewDoc(mixedFiles, 'demo.vue', true, 'en');
  assert.match(vueDoc, /Vue Wins/);
  assert.doesNotMatch(vueDoc, /Static Home/);
  const phpHtmlDoc = buildWebPreviewDoc(mixedFiles, 'server.php', true, 'en', {
    execResult: { out: '<h1>PHP HTML Wins</h1>', err: '', stderr: '' },
  });
  assert.match(phpHtmlDoc, /PHP HTML Wins/);
  assert.doesNotMatch(phpHtmlDoc, /Static Home/);

  const cssHmr = classifyPreviewUpdate({
    prevFiles: base,
    nextFiles: cssEdited,
    activeFile: 'styles.css',
    prevActiveFile: 'index.html',
    prevTarget: 'index.html',
    nextTarget: 'index.html',
    hasMountedPreview: true,
  });
  assert.equal(cssHmr.mode, 'css-hmr');
  assert.deepEqual(cssHmr.changedStyleFiles, ['styles.css']);

  const domHmr = classifyPreviewUpdate({
    prevFiles: base,
    nextFiles: htmlEdited,
    activeFile: 'index.html',
    prevActiveFile: 'index.html',
    prevTarget: 'index.html',
    nextTarget: 'index.html',
    hasMountedPreview: true,
  });
  assert.equal(domHmr.mode, 'dom-hmr');
  assert.deepEqual(domHmr.changedFiles, ['index.html']);

  const targetSwitched = classifyPreviewUpdate({
    prevFiles: base,
    nextFiles: htmlEdited,
    activeFile: 'index.html',
    prevActiveFile: 'index.html',
    prevTarget: 'index.html',
    nextTarget: 'about.html',
    hasMountedPreview: true,
  });
  assert.equal(targetSwitched.mode, 'full-reload');
});

test('simpleBrowser parses localhost/preview/external URLs and resolves workspace routes & 404s', () => {
  assert.deepEqual(parseSimpleBrowserInput('http://localhost:3000/about'), {
    kind: 'route',
    route: '/about',
  });
  assert.deepEqual(parseSimpleBrowserInput('127.0.0.1:5173/docs#sec'), {
    kind: 'route',
    route: '/docs',
  });
  assert.deepEqual(parseSimpleBrowserInput('/preview/abc123/about', { previewId: 'abc123' }), {
    kind: 'route',
    route: '/about',
  });
  assert.deepEqual(parseSimpleBrowserInput('https://react.dev'), {
    kind: 'external',
    url: 'https://react.dev',
    route: '/',
  });
  assert.deepEqual(parseSimpleBrowserInput('my-site.vercel.app/docs'), {
    kind: 'external',
    url: 'https://my-site.vercel.app/docs',
    route: '/',
  });
  assert.deepEqual(parseSimpleBrowserInput('about.html'), {
    kind: 'route',
    route: '/about.html',
  });
  assert.equal(sanitizeEmbedUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeEmbedUrl('data:text/html,<h1>x</h1>'), '');
  assert.equal(normalizePreviewRoute('/docs/intro/'), '/docs/intro');

  const files = {
    'index.html': '<h1>Home</h1>',
    'about.html': '<h1>About Page</h1>',
    'README.md': '# Docs',
    'app/dashboard/page.tsx': 'export default function Dash() { return <div>Dash</div>; }',
  };
  const routes = listWorkspaceRoutes(files);
  assert.ok(routes.includes('/about.html'));
  assert.ok(routes.includes('/README.md'));
  assert.ok(routes.includes('/dashboard'));

  assert.equal(resolvePreviewTarget(files, 'index.html', '/about'), 'about.html');
  assert.equal(resolvePreviewTarget(files, 'index.html', '/README.md'), 'README.md');
  assert.equal(resolveWorkspaceRouteTarget(files, '/dashboard', 'index.html').matchedFile, 'app/dashboard/page.tsx');

  const notFound = resolveWorkspaceRouteTarget({ 'README.md': '# Hi' }, '/missing.html', 'README.md');
  assert.equal(notFound.notFound, true);
  const notFoundDoc = buildWebPreviewDoc({ 'README.md': '# Hi' }, 'README.md', false, 'en', {
    route: '/missing.html',
  });
  assert.match(notFoundDoc, /404/);
  assert.match(notFoundDoc, /\/README\.md/);
});
