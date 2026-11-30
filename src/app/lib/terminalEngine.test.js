import test from 'node:test';
import assert from 'node:assert/strict';
import {
  executeTerminalLine,
  formatExecutionTerminalEntries,
  getTerminalCompletions,
  normalizePath,
} from './terminalEngine';

test('normalizePath resolves relative, parent, and root paths', () => {
  assert.equal(normalizePath('', 'src/app.js'), 'src/app.js');
  assert.equal(normalizePath('src/components', '../lib/utils.js'), 'src/lib/utils.js');
  assert.equal(normalizePath('src', '/index.html'), 'index.html');
  assert.equal(normalizePath('src', '..'), '');
});

test('getTerminalCompletions suggests commands, npm scripts, and workspace paths', () => {
  const files = { 'index.html': '<h1>Hi</h1>', 'src/app.js': 'console.log(1)' };
  assert.ok(getTerminalCompletions('ec', files).includes('echo'));
  assert.ok(getTerminalCompletions('npm run bu', files).includes('build'));
  assert.ok(getTerminalCompletions('cat src/', files).includes('src/app.js'));
});

test('executeTerminalLine supports filesystem commands, redirection, and node -e stdout', async () => {
  let currentFiles = {
    'index.html': '<!doctype html><html><body>Hi</body></html>',
    'app.js': 'console.log("from-app");',
  };
  let virtualDirs = new Set();

  const ctx = () => ({
    projectName: 'demo-proj',
    files: currentFiles,
    activeFile: 'app.js',
    cwd: '',
    virtualDirs,
    env: {},
    history: [],
    onUpdateFiles: (next) => {
      currentFiles = next;
    },
  });

  const lsRes = await executeTerminalLine('ls', ctx());
  assert.equal(lsRes.exitCode, 0);
  assert.match(lsRes.lines.map((l) => l.text).join(' '), /app\.js/);

  const echoRes = await executeTerminalLine('echo "hello stdout" > notes.txt', ctx());
  assert.equal(echoRes.exitCode, 0);
  assert.equal(currentFiles['notes.txt'], 'hello stdout');

  const catRes = await executeTerminalLine('cat notes.txt', ctx());
  assert.equal(catRes.exitCode, 0);
  assert.equal(catRes.lines[0].text, 'hello stdout');

  const nodeRes = await executeTerminalLine('node -e "console.log(6 * 7)"', ctx());
  assert.equal(nodeRes.exitCode, 0);
  assert.equal(nodeRes.lines[0].level, 'stdout');
  assert.equal(nodeRes.lines[0].text, '42');

  const runRes = await executeTerminalLine('run app.js', ctx());
  assert.equal(runRes.exitCode, 0);
  assert.equal(runRes.lines[0].text, 'from-app');

  const clearRes = await executeTerminalLine('clear', ctx());
  assert.equal(clearRes.clear, true);
});

test('formatExecutionTerminalEntries formats stdout, stderr, errors, and empty output', () => {
  const okEntries = formatExecutionTerminalEntries({
    filePath: 'main.py',
    out: 'line 1\nline 2\n',
    stderr: 'minor warning',
  });
  assert.deepEqual(okEntries, [
    { level: 'info', text: '$ run main.py' },
    { level: 'stdout', text: 'line 1' },
    { level: 'stdout', text: 'line 2' },
    { level: 'warn', text: 'minor warning' },
  ]);

  const errEntries = formatExecutionTerminalEntries({
    filePath: 'broken.js',
    err: 'SyntaxError: Unexpected token',
  });
  assert.deepEqual(errEntries, [
    { level: 'info', text: '$ run broken.js' },
    { level: 'error', text: 'SyntaxError: Unexpected token' },
  ]);

  const emptyEntries = formatExecutionTerminalEntries({
    filePath: 'noop.js',
    out: '',
    finishedNoOutputLabel: 'Done (no stdout)',
  });
  assert.deepEqual(emptyEntries, [
    { level: 'info', text: '$ run noop.js' },
    { level: 'muted', text: 'Done (no stdout)' },
  ]);
});
