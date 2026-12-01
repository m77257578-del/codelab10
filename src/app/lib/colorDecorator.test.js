import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatColorToken,
  getContrastTextColor,
  hexToHsv,
  hsvToHex,
  parseColorToken,
} from './colorDecorator.js';

test('parses shorthand #000 and #fff cleanly into 6-digit hex', () => {
  const black = parseColorToken('#000');
  assert.ok(black);
  assert.equal(black.hex, '#000000');
  assert.equal(black.alpha, 1);
  assert.equal(black.format, 'hex');

  const white = parseColorToken('#fff');
  assert.ok(white);
  assert.equal(white.hex, '#ffffff');
});

test('HSV <-> HEX roundtrip preserves pure black, pure white, and vibrant hue', () => {
  assert.deepEqual(hexToHsv('#000000'), { h: 0, s: 0, v: 0 });
  assert.equal(hsvToHex(210, 0, 0), '#000000');
  assert.equal(hsvToHex(210, 0, 100), '#ffffff');
  assert.equal(hsvToHex(240, 100, 100), '#0000ff');
  assert.deepEqual(hexToHsv('#007acc'), { h: 204, s: 100, v: 80 });
});

test('formatColorToken supports hex, rgb, and hsl with alpha', () => {
  assert.equal(formatColorToken('#000000', 1, 'hex'), '#000000');
  assert.equal(formatColorToken('#000000', 1, 'rgb'), 'rgb(0, 0, 0)');
  assert.equal(formatColorToken('#000000', 0.5, 'rgba'.replace('rgba', 'rgb')), 'rgba(0, 0, 0, 0.5)');
  assert.equal(formatColorToken('#000000', 1, 'hsl'), 'hsl(0, 0%, 0%)');
});

test('contrast helper selects white text on dark colors and dark text on light colors', () => {
  assert.equal(getContrastTextColor('#000000', 1), '#f9fafb');
  assert.equal(getContrastTextColor('#ffffff', 1), '#111827');
});
