// Dedicated background Web Worker for non-blocking TypeScript/JSX/SCSS/Framework compilation & bundling

import { buildWebPreviewDoc, transpileWorkspaceFileToWeb } from './runner';
import { isNonAppWorkspaceFile, isStyleFile, preprocessCss } from './previewBundler';

self.onmessage = (event) => {
  const { id, action, payload } = event?.data || {};
  if (!id) return;

  try {
    if (action === 'buildDoc') {
      const { files, activeFile, injectBridge, locale, options } = payload || {};
      const doc = buildWebPreviewDoc(files, activeFile, injectBridge, locale, options);
      self.postMessage({ id, ok: true, doc });
      return;
    }

    if (action === 'transpileWeb') {
      const { lang, code, files, activeFile, locale } = payload || {};
      const web = transpileWorkspaceFileToWeb({ lang, code, files, activeFile, locale });
      self.postMessage({ id, ok: true, web });
      return;
    }

    if (action === 'preprocessCss') {
      const { files = {}, changedStyleFiles = [] } = payload || {};
      const stylesPayload = changedStyleFiles.map((p) => ({
        path: p,
        css: preprocessCss(files[p], p),
      }));
      const mergedCss = Object.entries(files)
        .filter(([p, v]) => isStyleFile(p) && typeof v === 'string' && !isNonAppWorkspaceFile(p))
        .map(([p, v]) => `/* ${p} */\n${preprocessCss(v, p)}`)
        .join('\n');
      self.postMessage({ id, ok: true, stylesPayload, mergedCss });
      return;
    }

    self.postMessage({ id, ok: false, error: `Unknown worker action: ${action}` });
  } catch (err) {
    self.postMessage({ id, ok: false, error: err?.message || 'Worker compilation failed' });
  }
};
