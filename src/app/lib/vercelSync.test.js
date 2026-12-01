import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVercelProjectSettings,
  detectVercelFramework,
  formatVercelApiError,
  normalizeVercelProjectName,
  prepareVercelFilesPayload,
  sanitizeHttpsUrl,
  suggestVercelProjectName,
  validateVercelFilePath,
  validateVercelId,
  validateVercelProjectName,
  workspaceNeedsStaticEntry,
} from './vercelSync';

test('vercelSync normalizes and validates Vercel project names and IDs strictly', () => {
  assert.equal(normalizeVercelProjectName('  My CodeLab App!! '), 'my-codelab-app');
  assert.equal(normalizeVercelProjectName('---My___App---'), 'my___app');
  assert.equal(validateVercelProjectName('my-codelab-app'), 'my-codelab-app');
  assert.equal(validateVercelProjectName('my---bad-name'), null);
  assert.equal(validateVercelProjectName('bad/name'), null);
  assert.equal(suggestVercelProjectName('مشروع ويب'), 'codelab-project');
  assert.equal(suggestVercelProjectName('Portfolio Site 2026'), 'portfolio-site-2026');

  assert.equal(validateVercelId('prj_1234567890abcdef'), 'prj_1234567890abcdef');
  assert.equal(validateVercelId('dpl_ABC-123_xyz'), 'dpl_ABC-123_xyz');
  assert.equal(validateVercelId('../etc/passwd'), null);
  assert.equal(validateVercelId('id with spaces'), null);
});

test('vercelSync validates paths, encodes media, blocks traversal/junk, and builds fast static projectSettings', () => {
  assert.equal(validateVercelFilePath('/src/app/page.js'), 'src/app/page.js');
  assert.equal(validateVercelFilePath('../secret.env'), null);
  assert.equal(validateVercelFilePath('node_modules/pkg/index.js'), null);
  assert.equal(validateVercelFilePath('.next/server/app.js'), null);
  assert.equal(validateVercelFilePath('.DS_Store'), null);
  assert.equal(validateVercelFilePath('assets/Thumbs.db'), null);

  const files = {
    'App.jsx': 'export default function App() { return <h1>Hi</h1>; }',
    '../evil.js': 'console.log("blocked")',
    'node_modules/foo/index.js': 'blocked',
    '.DS_Store': 'junk',
    'assets/logo.png': {
      __media: true,
      mime: 'image/png',
      dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    },
  };

  assert.equal(workspaceNeedsStaticEntry(files), true);
  assert.equal(workspaceNeedsStaticEntry({ 'index.html': '<h1>Hi</h1>' }), false);
  assert.equal(workspaceNeedsStaticEntry({ 'package.json': '{"dependencies":{"next":"14.2.15"}}' }), false);
  assert.equal(detectVercelFramework({ 'package.json': '{"dependencies":{"next":"14.2.15"}}' }), 'nextjs');
  assert.equal(detectVercelFramework({ 'package.json': '{"devDependencies":{"vite":"5.0.0"}}' }), 'vite');

  // Static sites without package.json skip container build overhead
  assert.deepEqual(buildVercelProjectSettings({ 'index.html': '<h1>Hi</h1>' }), {
    framework: null,
    buildCommand: null,
    installCommand: null,
    outputDirectory: '.',
  });
  assert.deepEqual(
    buildVercelProjectSettings({ 'package.json': '{"dependencies":{"next":"14.2.15"}}' }),
    { framework: 'nextjs' }
  );

  const payload = prepareVercelFilesPayload(files, {
    staticIndexHtml: '<!DOCTYPE html><html><body><div id="root"></div></body></html>',
  });
  assert.equal(payload.error, null);
  const paths = payload.files.map((f) => f.file).sort();
  assert.deepEqual(paths, ['App.jsx', 'assets/logo.png', 'index.html']);

  const pngEntry = payload.files.find((f) => f.file === 'assets/logo.png');
  assert.equal(pngEntry.encoding, 'base64');
  assert.equal(pngEntry.data, 'iVBORw0KGgo=');
});

test('vercelSync sanitizes external URLs against XSS schemes and formats API errors', () => {
  assert.equal(sanitizeHttpsUrl('my-app-123.vercel.app'), 'https://my-app-123.vercel.app/');
  assert.equal(sanitizeHttpsUrl('http://my-app.vercel.app/about'), 'https://my-app.vercel.app/about');
  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpsUrl('data:text/html,<script>alert(1)</script>'), '');

  assert.match(
    formatVercelApiError({ status: 401, data: { error: { code: 'invalid_token' } }, locale: 'en' }),
    /expired|invalid/i
  );
  assert.match(
    formatVercelApiError({ status: 409, data: { error: { message: 'Project already exists' } }, locale: 'ar' }),
    /موجود|يوجد مشروع/
  );
});
