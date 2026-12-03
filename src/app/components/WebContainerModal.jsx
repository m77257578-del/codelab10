'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { WebContainer } from '@webcontainer/api';
import Editor from '@monaco-editor/react';
import {
  RefreshCw,
  Terminal,
  Globe,
  FileText,
  X,
  Code2,
  FolderSync,
  AlertTriangle,
  Play,
} from 'lucide-react';

const TS_REACT_TEMPLATE = {
  'package.json': {
    file: {
      contents: JSON.stringify(
        {
          name: 'codelab-ts-react-vite',
          private: true,
          version: '0.1.0',
          type: 'module',
          scripts: {
            dev: 'vite --host',
            build: 'vite build',
          },
          dependencies: {
            react: '^18.3.1',
            'react-dom': '^18.3.1',
          },
          devDependencies: {
            '@types/react': '^18.3.3',
            '@types/react-dom': '^18.3.0',
            '@vitejs/plugin-react': '^4.3.1',
            typescript: '^5.5.4',
            vite: '^5.3.4',
          },
        },
        null,
        2
      ),
    },
  },
  'tsconfig.json': {
    file: {
      contents: JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2020',
            useDefineForClassFields: true,
            lib: ['ES2020', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            skipLibCheck: true,
            moduleResolution: 'bundler',
            allowImportingTsExtensions: true,
            resolveJsonModule: true,
            isolatedModules: true,
            noEmit: true,
            jsx: 'react-jsx',
            strict: true,
          },
          include: ['src'],
        },
        null,
        2
      ),
    },
  },
  'vite.config.ts': {
    file: {
      contents: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    cors: true,
  },
});
`,
    },
  },
  'index.html': {
    file: {
      contents: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CodeLab TypeScript + React (WebContainer)</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    },
  },
  src: {
    directory: {
      'App.tsx': {
        file: {
          contents: `import React, { useState } from 'react';

interface ModeItem {
  id: string;
  label: string;
  active: boolean;
}

export default function App() {
  const [count, setCount] = useState<number>(0);
  const [modes, setModes] = useState<ModeItem[]>([
    { id: 'ts', label: 'TypeScript Strict Mode', active: true },
    { id: 'hmr', label: 'Vite HMR Live Reload', active: true },
    { id: 'react', label: 'React 18 Hooks', active: true },
  ]);

  const toggleMode = (id: string) => {
    setModes((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '32px', maxWidth: '640px', margin: '0 auto' }}>
      <h1 style={{ color: '#0284c7', marginBottom: '8px' }}>TypeScript + React in WebContainers</h1>
      <p style={{ color: '#475569', marginBottom: '20px' }}>
        Running Node.js, Vite, and TypeScript live inside your browser.
      </p>

      <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 12px' }}>Counter: {count}</h2>
        <button
          onClick={() => setCount((c) => c + 1)}
          style={{ padding: '10px 18px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
        >
          Increment (+1)
        </button>
      </div>

      <div style={{ display: 'grid', gap: '8px' }}>
        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => toggleMode(mode.id)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1px solid',
              borderColor: mode.active ? '#0ea5e9' : '#cbd5e1',
              background: mode.active ? '#e0f2fe' : '#ffffff',
              cursor: 'pointer',
              fontWeight: 600,
              color: '#0f172a',
            }}
          >
            <span>{mode.label}</span>
            <span>{mode.active ? 'ON' : 'OFF'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
`,
        },
      },
      'main.tsx': {
        file: {
          contents: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,
        },
      },
    },
  },
};

const TS_VANILLA_TEMPLATE = {
  'package.json': {
    file: {
      contents: JSON.stringify(
        {
          name: 'codelab-ts-vite',
          private: true,
          version: '0.1.0',
          type: 'module',
          scripts: {
            dev: 'vite --host',
            build: 'vite build',
          },
          devDependencies: {
            typescript: '^5.5.4',
            vite: '^5.3.4',
          },
        },
        null,
        2
      ),
    },
  },
  'tsconfig.json': TS_REACT_TEMPLATE['tsconfig.json'],
  'index.html': {
    file: {
      contents: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CodeLab TypeScript Vite</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
    },
  },
  src: {
    directory: {
      'main.ts': {
        file: {
          contents: `interface GreetingConfig {
  title: string;
  subtitle: string;
}

const config: GreetingConfig = {
  title: 'TypeScript + Vite Sandbox',
  subtitle: 'Instant browser execution via WebContainers',
};

const root = document.getElementById('app');
if (root) {
  root.innerHTML = \`
    <main style="font-family: system-ui, sans-serif; padding: 36px; max-width: 560px; margin: 0 auto;">
      <h1 style="color: #0284c7;">\${config.title}</h1>
      <p style="color: #475569;">\${config.subtitle}</p>
      <button id="ping-btn" style="padding: 10px 18px; background: #0284c7; color: #fff; border: 0; border-radius: 8px; cursor: pointer;">
        Test TypeScript Event
      </button>
      <pre id="out" style="margin-top: 16px; padding: 12px; background: #0f172a; color: #38bdf8; border-radius: 8px;"></pre>
    </main>
  \`;
  let clicks = 0;
  document.getElementById('ping-btn')?.addEventListener('click', () => {
    clicks += 1;
    const out = document.getElementById('out');
    if (out) out.textContent = \`Clicked \${clicks} time(s) at \${new Date().toLocaleTimeString()}\`;
  });
}
`,
        },
      },
    },
  },
};

function setNestedTreeEntry(tree, filePath, contents) {
  const parts = filePath.replace(/^\/+/, '').split('/').filter(Boolean);
  if (!parts.length) return;
  let curr = tree;
  for (let i = 0; i < parts.length - 1; i++) {
    const dir = parts[i];
    if (!curr[dir] || !curr[dir].directory) {
      curr[dir] = { directory: {} };
    }
    curr = curr[dir].directory;
  }
  curr[parts[parts.length - 1]] = { file: { contents } };
}

function flattenFileTree(tree, prefix = '', out = {}) {
  for (const [name, node] of Object.entries(tree || {})) {
    const full = prefix ? `${prefix}/${name}` : name;
    if (node?.file && typeof node.file.contents === 'string') {
      out[full] = node.file.contents;
    } else if (node?.directory) {
      flattenFileTree(node.directory, full, out);
    }
  }
  return out;
}

function unflattenToTree(flatFiles) {
  const tree = {};
  for (const [path, contents] of Object.entries(flatFiles || {})) {
    if (typeof contents === 'string') {
      setNestedTreeEntry(tree, path, contents);
    }
  }
  return tree;
}

function buildWorkspaceMount(workspaceFiles = {}, workspaceName = 'codelab-workspace') {
  const flat = {};
  for (const [path, val] of Object.entries(workspaceFiles || {})) {
    if (typeof val === 'string') {
      flat[path.replace(/^\/+/, '')] = val;
    }
  }

  const keys = Object.keys(flat);
  const hasPkg = Boolean(flat['package.json']);
  const hasHtml = Boolean(flat['index.html']);
  const entryTsx = keys.find((k) => /^(src\/)?(main|index|App)\.(tsx|jsx|ts|js)$/i.test(k));

  if (!hasPkg) {
    flat['package.json'] = JSON.stringify(
      {
        name: String(workspaceName || 'codelab-workspace')
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-') || 'codelab-workspace',
        private: true,
        version: '0.1.0',
        type: 'module',
        scripts: {
          dev: 'vite --host',
          build: 'vite build',
        },
        dependencies: {
          react: '^18.3.1',
          'react-dom': '^18.3.1',
        },
        devDependencies: {
          '@types/react': '^18.3.3',
          '@types/react-dom': '^18.3.0',
          '@vitejs/plugin-react': '^4.3.1',
          typescript: '^5.5.4',
          vite: '^5.3.4',
        },
      },
      null,
      2
    );
  }

  if (!flat['vite.config.ts'] && !flat['vite.config.js']) {
    flat['vite.config.ts'] = TS_REACT_TEMPLATE['vite.config.ts'].file.contents;
  }
  if (!flat['tsconfig.json']) {
    flat['tsconfig.json'] = TS_REACT_TEMPLATE['tsconfig.json'].file.contents;
  }

  if (!hasHtml) {
    const hasMain = Boolean(flat['src/main.tsx'] || flat['src/main.jsx'] || flat['src/main.ts'] || flat['main.tsx']);
    const appComponent = keys.find((k) => /^(src\/)?App\.(tsx|jsx)$/i.test(k));
    if (!hasMain && appComponent) {
      const importRel = appComponent.startsWith('src/') ? `./${appComponent.slice(4)}` : `../${appComponent}`;
      flat['src/main.tsx'] = `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from '${importRel.replace(/\.(tsx|jsx)$/i, '')}';\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n`;
    } else if (!entryTsx && keys.length === 0) {
      flat['src/main.tsx'] = TS_REACT_TEMPLATE.src.directory['main.tsx'].file.contents;
      flat['src/App.tsx'] = TS_REACT_TEMPLATE.src.directory['App.tsx'].file.contents;
    }
    const resolvedEntry =
      flat['src/main.tsx'] ? '/src/main.tsx' : entryTsx ? `/${entryTsx}` : '/src/main.tsx';
    flat['index.html'] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${workspaceName || 'CodeLab Preview'}</title>
  </head>
  <body>
    <div id="root"></div>
    <div id="app"></div>
    <script type="module" src="${resolvedEntry}"></script>
  </body>
</html>
`;
  }

  return unflattenToTree(flat);
}

function getMonacoLanguage(filePath = '') {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.tsx') || lower.endsWith('.ts')) return 'typescript';
  if (lower.endsWith('.jsx') || lower.endsWith('.js') || lower.endsWith('.mjs')) return 'javascript';
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css') || lower.endsWith('.scss')) return 'css';
  return 'plaintext';
}

function stripAnsi(str = '') {
  return String(str).replace(/\x1B\[[0-9;]*[A-Za-z]/g, '');
}

async function getBootedWebContainer() {
  if (typeof window === 'undefined') return null;
  if (!window.__codelabWebContainerPromise) {
    window.__codelabWebContainerPromise = WebContainer.boot().catch((err) => {
      window.__codelabWebContainerPromise = null;
      throw err;
    });
  }
  return window.__codelabWebContainerPromise;
}

export default function WebContainerModal({
  isOpen,
  onClose,
  workspaceFiles = {},
  workspaceName = 'my-codelab-project',
  isEn = false,
}) {
  const [mode, setMode] = useState('ts-react'); // 'ts-react' | 'ts-vanilla' | 'workspace'
  const [flatFiles, setFlatFiles] = useState(() => flattenFileTree(TS_REACT_TEMPLATE));
  const [activeFile, setActiveFile] = useState('src/App.tsx');
  const [status, setStatus] = useState('idle'); // idle | booting | installing | running | error
  const [logs, setLogs] = useState([]);
  const [previewUrl, setPreviewUrl] = useState('');
  const [activeTab, setActiveTab] = useState('preview');

  const wcRef = useRef(null);
  const devProcRef = useRef(null);
  const serverReadyUnsubRef = useRef(null);
  const logsEndRef = useRef(null);
  const isCrossOriginIsolated =
    typeof window !== 'undefined' ? Boolean(window.crossOriginIsolated) : true;

  const fileList = useMemo(
    () => Object.keys(flatFiles).sort((a, b) => a.localeCompare(b)),
    [flatFiles]
  );

  const appendLog = (chunk) => {
    const clean = stripAnsi(chunk);
    if (!clean.trim()) return;
    setLogs((prev) => [...prev.slice(-250), clean]);
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getMountTreeForMode = (targetMode) => {
    if (targetMode === 'ts-vanilla') return TS_VANILLA_TEMPLATE;
    if (targetMode === 'workspace') return buildWorkspaceMount(workspaceFiles, workspaceName);
    return TS_REACT_TEMPLATE;
  };

  const bootAndRunMode = async (targetMode) => {
    try {
      const mountTree = getMountTreeForMode(targetMode);
      const nextFlat = flattenFileTree(mountTree);
      setFlatFiles(nextFlat);
      const preferredEntry =
        nextFlat['src/App.tsx'] !== undefined
          ? 'src/App.tsx'
          : nextFlat['src/main.ts'] !== undefined
            ? 'src/main.ts'
            : Object.keys(nextFlat)[0] || '';
      setActiveFile(preferredEntry);
      setPreviewUrl('');
      setLogs([]);

      if (devProcRef.current) {
        try {
          devProcRef.current.kill();
        } catch {}
        devProcRef.current = null;
      }

      setStatus('booting');
      appendLog('Booting StackBlitz WebContainer...');
      const wc = await getBootedWebContainer();
      wcRef.current = wc;
      appendLog('WebContainer ready.');

      appendLog('Mounting project files...');
      await wc.mount(mountTree);
      appendLog(`Mounted ${Object.keys(nextFlat).length} files.`);

      setStatus('installing');
      appendLog('Running npm install...');
      const installProcess = await wc.spawn('npm', ['install']);
      installProcess.output.pipeTo(
        new WritableStream({
          write(data) {
            appendLog(data);
          },
        })
      );
      const installCode = await installProcess.exit;
      if (installCode !== 0) {
        throw new Error(`npm install exited with code ${installCode}`);
      }
      appendLog('Dependencies installed.');

      if (serverReadyUnsubRef.current) {
        try {
          serverReadyUnsubRef.current();
        } catch {}
        serverReadyUnsubRef.current = null;
      }

      setStatus('running');
      appendLog('Starting Vite dev server (npm run dev)...');
      serverReadyUnsubRef.current = wc.on('server-ready', (port, url) => {
        appendLog(`Vite server ready at ${url} (port ${port})`);
        setPreviewUrl(url);
      });

      const devProc = await wc.spawn('npm', ['run', 'dev']);
      devProcRef.current = devProc;
      devProc.output.pipeTo(
        new WritableStream({
          write(data) {
            appendLog(data);
          },
        })
      );
    } catch (err) {
      setStatus('error');
      appendLog(`Error: ${err?.message || String(err)}`);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    bootAndRunMode(mode);
    return () => {
      if (serverReadyUnsubRef.current) {
        try {
          serverReadyUnsubRef.current();
        } catch {}
        serverReadyUnsubRef.current = null;
      }
      if (devProcRef.current) {
        try {
          devProcRef.current.kill();
        } catch {}
        devProcRef.current = null;
      }
    };
  }, [isOpen]);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    bootAndRunMode(nextMode);
  };

  const handleEditorChange = async (value) => {
    const nextVal = value ?? '';
    setFlatFiles((prev) => ({ ...prev, [activeFile]: nextVal }));
    if (wcRef.current && activeFile) {
      try {
        const parts = activeFile.split('/');
        if (parts.length > 1) {
          await wcRef.current.fs.mkdir(parts.slice(0, -1).join('/'), { recursive: true });
        }
        await wcRef.current.fs.writeFile(activeFile, nextVal);
      } catch {}
    }
  };

  const handleMonacoBeforeMount = (monaco) => {
    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ESNext,
      allowNonTsExtensions: true,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      module: monaco.languages.typescript.ModuleKind.ESNext,
      noEmit: true,
      esModuleInterop: true,
      jsx: monaco.languages.typescript.JsxEmit.ReactJSX,
      allowJs: true,
      strict: true,
    });
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#1e1e1e] text-slate-100 w-full max-w-7xl h-[92dvh] rounded-xl shadow-2xl flex flex-col border border-slate-700 overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#252526] border-b border-slate-700">
          <div className="flex items-center gap-3 min-w-0">
            <Globe className="w-5 h-5 text-sky-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold truncate">
              {isEn
                ? 'WebContainers Runtime (TypeScript + React + Vite)'
                : 'بيئة WebContainers (تشغيل TypeScript و React و Vite داخل المتصفح)'}
            </h2>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-md font-semibold uppercase ${
                status === 'running'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : status === 'error'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {status}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleModeSwitch('ts-react')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                mode === 'ts-react'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>React + TypeScript</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch('ts-vanilla')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                mode === 'ts-vanilla'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>TypeScript (Vite)</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch('workspace')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                mode === 'workspace'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <FolderSync className="w-3.5 h-3.5" />
              <span>{isEn ? 'Current IDE Project' : 'مشروع المحرر الحالي'}</span>
            </button>

            <button
              type="button"
              onClick={() => bootAndRunMode(mode)}
              disabled={status === 'booting' || status === 'installing'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Restart' : 'إعادة تشغيل'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-semibold"
            >
              <X className="w-4 h-4" />
              <span>{isEn ? 'Exit' : 'خروج'}</span>
            </button>
          </div>
        </div>

        {!isCrossOriginIsolated && (
          <div className="shrink-0 flex items-center gap-2 px-4 py-2 bg-amber-500/15 border-b border-amber-500/30 text-amber-200 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {isEn
                ? 'Cross-Origin Isolation (COOP/COEP) is not active in the current iframe context. Open the app directly in a standalone HTTPS tab for full WebContainer SharedArrayBuffer support.'
                : 'ملاحظة: وضع Cross-Origin Isolation (COOP/COEP) غير مفعّل داخل إطار المعاينة المدمج؛ افتح التطبيق في تبويب مستقل على HTTPS لتشغيل WebContainers بكامل طاقته.'}
            </span>
          </div>
        )}

        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
          {/* File Tree Sidebar */}
          <div className="lg:col-span-2 bg-[#252526] border-b lg:border-b-0 lg:border-e border-slate-700 flex flex-col max-h-40 lg:max-h-none overflow-hidden">
            <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700">
              {isEn ? `Files (${fileList.length})` : `الملفات (${fileList.length})`}
            </div>
            <div className="flex-1 overflow-y-auto py-1.5 px-1.5 space-y-0.5 text-xs">
              {fileList.map((filePath) => (
                <button
                  key={filePath}
                  type="button"
                  dir="ltr"
                  onClick={() => setActiveFile(filePath)}
                  className={`w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 transition ${
                    activeFile === filePath
                      ? 'bg-[#094771] text-white font-medium'
                      : 'text-slate-300 hover:bg-[#2a2d2e]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="truncate font-mono">{filePath}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Monaco Code Editor */}
          <div className="lg:col-span-5 flex flex-col border-b lg:border-b-0 lg:border-e border-slate-700 bg-[#1e1e1e] min-h-[240px]">
            <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-slate-700 text-xs text-slate-300">
              <span className="font-mono truncate" dir="ltr">
                {activeFile}
              </span>
              <span className="text-slate-400 text-[11px]">Monaco TypeScript/React</span>
            </div>
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                path={activeFile}
                language={getMonacoLanguage(activeFile)}
                theme="vs-dark"
                value={flatFiles[activeFile] || ''}
                beforeMount={handleMonacoBeforeMount}
                onChange={handleEditorChange}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  automaticLayout: true,
                  tabSize: 2,
                }}
              />
            </div>
          </div>

          {/* Preview & Terminal Pane */}
          <div className="lg:col-span-5 flex flex-col bg-[#181818] min-h-[260px]">
            <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-slate-700">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition ${
                    activeTab === 'preview'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Vite Preview (iframe)' : 'معاينة Vite'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('terminal')}
                  className={`px-3 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition ${
                    activeTab === 'terminal'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{isEn ? `Logs (${logs.length})` : `الطرفية (${logs.length})`}</span>
                </button>
              </div>
              {previewUrl && (
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-sky-400 hover:underline"
                >
                  {isEn ? 'Open Tab' : 'فتح بنافذة'}
                </a>
              )}
            </div>

            <div className="flex-1 min-h-0 relative overflow-hidden flex flex-col">
              {activeTab === 'preview' ? (
                <div className="flex-1 bg-white flex items-center justify-center">
                  {previewUrl ? (
                    <iframe
                      src={previewUrl}
                      title="WebContainer Vite Preview"
                      className="w-full h-full border-none"
                      allow="cross-origin-isolated"
                    />
                  ) : (
                    <div className="text-slate-600 flex flex-col items-center gap-2 p-6 text-center max-w-sm">
                      <RefreshCw
                        className={`w-7 h-7 text-sky-600 ${status === 'error' ? '' : 'animate-spin'}`}
                      />
                      <p className="font-semibold text-sm text-slate-800">
                        {status === 'error'
                          ? isEn
                            ? 'Container startup failed — check Logs tab'
                            : 'تعذر تشغيل الحاوية — راجع تبويب الطرفية'
                          : isEn
                            ? 'Booting Node.js & Vite inside browser...'
                            : 'جاري تشغيل Node.js و Vite داخل المتصفح...'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {isEn
                          ? 'Running npm install and npm run dev via WebAssembly.'
                          : 'يتم الآن تثبيت الحزم وتشغيل خادم التطوير Vite.'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 bg-[#09090b] p-4 font-mono text-xs text-emerald-400 overflow-y-auto space-y-1">
                  {logs.map((log, idx) => (
                    <div key={idx} className="whitespace-pre-wrap break-words">
                      {log}
                    </div>
                  ))}
                  {logs.length === 0 && (
                    <div className="text-slate-500">
                      {isEn ? 'Waiting for container output...' : 'بانتظار مخرجات الحاوية...'}
                    </div>
                  )}
                  <div ref={logsEndRef} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
