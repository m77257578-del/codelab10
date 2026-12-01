import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXTERNAL_LIBRARIES_100,
  TOP_BOOTSTRAP_ICONS,
  TOP_FONT_AWESOME_ICONS,
  TOP_MATERIAL_SYMBOLS,
  filterExternalLibraries,
  injectExternalLibSnippet,
} from './externalLibsCatalog.js';

test('catalog contains at least 100 unique curated external libraries', () => {
  assert.ok(
    EXTERNAL_LIBRARIES_100.length >= 100,
    `Expected >= 100 libraries, got ${EXTERNAL_LIBRARIES_100.length}`
  );
  const ids = new Set(EXTERNAL_LIBRARIES_100.map((l) => l.id));
  assert.equal(ids.size, EXTERNAL_LIBRARIES_100.length);
  for (const item of EXTERNAL_LIBRARIES_100) {
    assert.ok(item.htmlTag && item.htmlTag.includes('<'), `Missing tag for ${item.id}`);
    assert.ok(item.howAr && item.howEn, `Missing activation guide for ${item.id}`);
  }
});

test('includes Google Fonts, Font Awesome, Bootstrap Icons, and Material Symbols cheatsheets', () => {
  assert.ok(TOP_FONT_AWESOME_ICONS.length >= 30);
  assert.ok(TOP_BOOTSTRAP_ICONS.length >= 10);
  assert.ok(TOP_MATERIAL_SYMBOLS.length >= 20);
  assert.ok(filterExternalLibraries('fonts', 'Cairo').some((x) => x.id === 'gf-cairo'));
  assert.ok(filterExternalLibraries('icons', 'Font Awesome').some((x) => x.id === 'icon-fontawesome'));
});

test('injectExternalLibSnippet inserts <link> into <head> and prevents duplicates', () => {
  const fa = EXTERNAL_LIBRARIES_100.find((x) => x.id === 'icon-fontawesome');
  const initialFiles = {
    'index.html': '<!DOCTYPE html><html><head><title>App</title></head><body><h1>Hi</h1></body></html>',
  };
  const first = injectExternalLibSnippet(initialFiles, 'index.html', fa);
  assert.equal(first.changed, true);
  assert.ok(first.files['index.html'].includes('font-awesome'));
  assert.ok(first.files['index.html'].indexOf('font-awesome') < first.files['index.html'].indexOf('</head>'));

  const second = injectExternalLibSnippet(first.files, 'index.html', fa);
  assert.equal(second.changed, false);
  assert.equal(second.alreadyPresent, true);
});
