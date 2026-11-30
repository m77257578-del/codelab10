// Main-thread client for background Web Worker preview compilation with request cancellation & synchronous fallback

import { buildWebPreviewDoc, transpileWorkspaceFileToWeb } from './runner';
import { isNonAppWorkspaceFile, isStyleFile, preprocessCss } from './previewBundler';

let workerInstance = null;
let workerFailed = false;
let nextRequestId = 1;
const pending = new Map();

function getCompilerWorker() {
  if (workerFailed || typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  if (workerInstance) return workerInstance;

  try {
    const w = new Worker(new URL('./previewCompiler.worker.js', import.meta.url), {
      type: 'module',
    });
    w.onmessage = (event) => {
      const { id, ok, error, ...rest } = event?.data || {};
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      if (ok) entry.resolve(rest);
      else entry.reject(new Error(error || 'Worker compilation failed'));
    };
    w.onerror = () => {
      workerFailed = true;
      workerInstance = null;
      for (const [id, entry] of pending.entries()) {
        pending.delete(id);
        entry.reject(new Error('Worker crashed'));
      }
      try {
        w.terminate();
      } catch {}
    };
    workerInstance = w;
    return workerInstance;
  } catch {
    workerFailed = true;
    return null;
  }
}

function runInWorker(action, payload) {
  const worker = getCompilerWorker();
  if (!worker) return Promise.reject(new Error('Worker unavailable'));
  const id = nextRequestId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    worker.postMessage({ id, action, payload });
  });
}

export async function compilePreviewDocAsync({
  files,
  activeFile = '',
  injectBridge = true,
  locale = 'ar',
  options = {},
}) {
  try {
    const res = await runInWorker('buildDoc', {
      files,
      activeFile,
      injectBridge,
      locale,
      options,
    });
    if (typeof res?.doc === 'string') return res.doc;
  } catch {
    // Graceful synchronous fallback if Web Worker is unavailable
  }
  return buildWebPreviewDoc(files, activeFile, injectBridge, locale, options);
}

export async function compileCssHmrAsync({ files = {}, changedStyleFiles = [] }) {
  try {
    const res = await runInWorker('preprocessCss', { files, changedStyleFiles });
    if (Array.isArray(res?.stylesPayload)) {
      return { stylesPayload: res.stylesPayload, mergedCss: res.mergedCss || '' };
    }
  } catch {
    // Graceful synchronous fallback
  }
  const stylesPayload = changedStyleFiles.map((p) => ({
    path: p,
    css: preprocessCss(files[p], p),
  }));
  const mergedCss = Object.entries(files)
    .filter(([p, v]) => isStyleFile(p) && typeof v === 'string' && !isNonAppWorkspaceFile(p))
    .map(([p, v]) => `/* ${p} */\n${preprocessCss(v, p)}`)
    .join('\n');
  return { stylesPayload, mergedCss };
}

export async function transpileFileToWebAsync({ lang, code, files = {}, activeFile = '', locale = 'ar' }) {
  try {
    const res = await runInWorker('transpileWeb', { lang, code, files, activeFile, locale });
    if (res?.web && typeof res.web === 'object') return res.web;
  } catch {
    // Graceful synchronous fallback
  }
  return transpileWorkspaceFileToWeb({ lang, code, files, activeFile, locale });
}
