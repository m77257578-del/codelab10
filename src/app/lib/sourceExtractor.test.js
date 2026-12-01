import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDomainHtmlFilename,
  extractLinkedAssetsFromHtml,
  extractPageTitle,
  isPrivateOrReservedIp,
  validatePublicHttpUrl,
} from './sourceExtractor';

test('validatePublicHttpUrl normalizes public URLs and blocks private/unsafe targets', () => {
  const ok1 = validatePublicHttpUrl('example.com');
  assert.equal(ok1.ok, true);
  assert.equal(ok1.url, 'https://example.com/');

  const ok2 = validatePublicHttpUrl('https://developer.mozilla.org/en-US/docs/Web/HTML');
  assert.equal(ok2.ok, true);

  assert.equal(validatePublicHttpUrl('javascript:alert(1)').ok, false);
  assert.equal(validatePublicHttpUrl('file:///etc/passwd').ok, false);
  assert.equal(validatePublicHttpUrl('ftp://example.com').ok, false);
  assert.equal(validatePublicHttpUrl('https://user:pass@example.com').ok, false);
  assert.equal(validatePublicHttpUrl('http://localhost:3000').ok, false);
  assert.equal(validatePublicHttpUrl('http://127.0.0.1:8080').ok, false);
  assert.equal(validatePublicHttpUrl('http://169.254.169.254/latest/meta-data/').ok, false);
  assert.equal(validatePublicHttpUrl('http://10.0.0.1/admin').ok, false);
  assert.equal(validatePublicHttpUrl('http://192.168.1.1').ok, false);
  assert.equal(validatePublicHttpUrl('http://172.16.0.12').ok, false);
  assert.equal(validatePublicHttpUrl('http://[::1]/').ok, false);
  assert.equal(validatePublicHttpUrl('http://[::ffff:127.0.0.1]/').ok, false);
});

test('isPrivateOrReservedIp covers IPv4, IPv6, and IPv4-mapped IPv6 ranges', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('10.20.30.40'), true);
  assert.equal(isPrivateOrReservedIp('172.20.0.1'), true);
  assert.equal(isPrivateOrReservedIp('192.168.0.10'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('fe80::1'), true);
  assert.equal(isPrivateOrReservedIp('fc00::1'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('93.184.216.34'), false);
  assert.equal(isPrivateOrReservedIp('1.1.1.1'), false);
});

test('extractLinkedAssetsFromHtml resolves linked stylesheets and scripts safely', () => {
  const html = `
    <!doctype html>
    <html>
      <head>
        <title>Sample   Site</title>
        <link rel="stylesheet" href="/css/main.css?v=2" />
        <link href="https://cdn.example.org/theme.css" rel="stylesheet">
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <script src="./js/app.js"></script>
        <script src="http://127.0.0.1/evil.js"></script>
      </body>
    </html>
  `;
  assert.equal(extractPageTitle(html), 'Sample Site');
  const assets = extractLinkedAssetsFromHtml(html, 'https://example.com/docs/index.html', 8);
  assert.equal(assets.length, 3);
  assert.deepEqual(
    assets.map((a) => ({ kind: a.kind, url: a.url, path: a.workspacePath })),
    [
      { kind: 'css', url: 'https://example.com/css/main.css?v=2', path: 'extracted/main.css' },
      { kind: 'css', url: 'https://cdn.example.org/theme.css', path: 'extracted/theme.css' },
      { kind: 'js', url: 'https://example.com/docs/js/app.js', path: 'extracted/app.js' },
    ]
  );
  assert.equal(buildDomainHtmlFilename('https://www.example.com/page'), 'example.com-source.html');
});
