import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMinimalTextChange,
  getCollaboratorColor,
  mergeThreeWay,
  remapOffsetAcrossChange,
} from './collabMerge.js';

test('mergeThreeWay merges non-overlapping edits on the same file cleanly', () => {
  const base = ['line 1', 'line 2', 'line 3', 'line 4', 'line 5'].join('\n');
  const remote = ['line 1 edited by A', 'line 2', 'line 3', 'line 4', 'line 5'].join('\n');
  const local = ['line 1', 'line 2', 'line 3', 'line 4', 'line 5 edited by B'].join('\n');
  const merged = mergeThreeWay(base, remote, local);
  assert.equal(
    merged,
    ['line 1 edited by A', 'line 2', 'line 3', 'line 4', 'line 5 edited by B'].join('\n')
  );
});

test('mergeThreeWay merges concurrent insertions at top and bottom of the same file', () => {
  const base = ['const a = 1;', 'const b = 2;'].join('\n');
  const remote = ['// header from Alice', 'const a = 1;', 'const b = 2;'].join('\n');
  const local = ['const a = 1;', 'const b = 2;', 'console.log(a + b);'].join('\n');
  const merged = mergeThreeWay(base, remote, local);
  assert.equal(
    merged,
    ['// header from Alice', 'const a = 1;', 'const b = 2;', 'console.log(a + b);'].join('\n')
  );
});

test('mergeThreeWay merges disjoint character edits on the exact same line', () => {
  const base = 'const title = "Hello"; const count = 1;';
  const remote = 'const title = "Hi"; const count = 1;';
  const local = 'const title = "Hello"; const count = 42;';
  const merged = mergeThreeWay(base, remote, local);
  assert.equal(merged, 'const title = "Hi"; const count = 42;');
});

test('computeMinimalTextChange and remapOffsetAcrossChange preserve downstream cursor positions', () => {
  const prev = 'hello\nworld\nfooter';
  const next = 'hello remote\nworld\nfooter';
  const diff = computeMinimalTextChange(prev, next);
  assert.deepEqual(diff, { from: 5, to: 5, insert: ' remote' });
  const localCursorBefore = prev.indexOf('footer') + 2;
  const localCursorAfter = remapOffsetAcrossChange(localCursorBefore, diff);
  assert.equal(next.slice(localCursorAfter, localCursorAfter + 4), 'oter');
});

test('getCollaboratorColor returns deterministic palette color', () => {
  const c1 = getCollaboratorColor('usr_abc');
  const c2 = getCollaboratorColor('usr_abc');
  assert.equal(c1, c2);
  assert.match(c1, /^#[0-9a-f]{6}$/i);
});
