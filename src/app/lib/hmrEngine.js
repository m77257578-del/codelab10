// In-memory HMR (Hot Module Replacement) diff classifier and iframe HMR client bridge

const STYLE_RE = /\.(css|scss|sass|less)$/i;

export function diffChangedFiles(prevFiles = {}, nextFiles = {}) {
  const prev = prevFiles && typeof prevFiles === 'object' ? prevFiles : {};
  const next = nextFiles && typeof nextFiles === 'object' ? nextFiles : {};
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  const changed = [];
  for (const k of keys) {
    if (prev[k] !== next[k]) {
      changed.push(k);
    }
  }
  return changed;
}

export function classifyPreviewUpdate({
  prevFiles,
  nextFiles,
  activeFile = '',
  prevActiveFile = '',
  prevTarget = '',
  nextTarget = '',
  hasMountedPreview = false,
  forceFullReload = false,
}) {
  if (forceFullReload || !hasMountedPreview || !prevFiles || !nextFiles) {
    return { mode: 'full-reload', changedFiles: [], changedStyleFiles: [] };
  }
  if (prevTarget !== nextTarget) {
    return { mode: 'full-reload', changedFiles: [], changedStyleFiles: [] };
  }

  const changedFiles = diffChangedFiles(prevFiles, nextFiles);
  if (changedFiles.length === 0 && prevActiveFile === activeFile) {
    return { mode: 'none', changedFiles: [], changedStyleFiles: [] };
  }

  // If ONLY style files (.css/.scss/.sass/.less) changed and active file is not standalone CSS without HTML,
  // we can hot-swap stylesheets directly inside the running iframe with zero DOM reset.
  const onlyStylesChanged = changedFiles.length > 0 && changedFiles.every((f) => STYLE_RE.test(f));
  if (onlyStylesChanged) {
    return {
      mode: 'css-hmr',
      changedFiles,
      changedStyleFiles: changedFiles.filter((f) => typeof nextFiles[f] === 'string'),
    };
  }

  // Switching between files that still resolve to the same target HTML/app with no file edits should not re-run DOM HMR
  if (changedFiles.length === 0 && prevTarget === nextTarget) {
    return { mode: 'none', changedFiles: [], changedStyleFiles: [] };
  }

  // Single-file or app content edits inside the same target can patch DOM / re-execute module in-place without destroying the iframe element
  return {
    mode: 'dom-hmr',
    changedFiles,
    changedStyleFiles: changedFiles.filter((f) => STYLE_RE.test(f) && typeof nextFiles[f] === 'string'),
  };
}

// Inline HMR client script embedded in Live Preview documents.
// Listens for parent postMessage HMR patches so CSS & content update instantaneously in-memory via DOM-diffing without iframe teardown.
export const HMR_CLIENT_SCRIPT = `<script data-codelab-hmr-client="true">(()=>{
  if (window.__codelabHmrInit) return;
  window.__codelabHmrInit = true;

  function ack(mode, detail) {
    try {
      parent.postMessage({ cl: 'hmr-ack', mode: mode, detail: detail || '' }, '*');
    } catch {}
  }

  function syncAttributes(curEl, nextEl) {
    const curAttrs = curEl.attributes;
    for (let i = curAttrs.length - 1; i >= 0; i--) {
      const name = curAttrs[i].name;
      if (!nextEl.hasAttribute(name)) {
        curEl.removeAttribute(name);
      }
    }
    const nextAttrs = nextEl.attributes;
    for (let i = 0; i < nextAttrs.length; i++) {
      const attr = nextAttrs[i];
      if (curEl.getAttribute(attr.name) !== attr.value) {
        curEl.setAttribute(attr.name, attr.value);
      }
    }
  }

  function nodeKey(node) {
    if (!node || node.nodeType !== 1) return '';
    if (node.id) return '#' + node.id;
    const dk = node.getAttribute('data-key') || node.getAttribute('key');
    return dk ? 'k:' + dk : '';
  }

  function isSameNodeKind(a, b) {
    if (!a || !b || a.nodeType !== b.nodeType) return false;
    if (a.nodeType === 1) return a.tagName === b.tagName;
    return true;
  }

  function morphElement(curEl, nextEl) {
    syncAttributes(curEl, nextEl);
    if (curEl.tagName === 'TEXTAREA') {
      if (curEl.value !== nextEl.value && document.activeElement !== curEl) {
        curEl.value = nextEl.value;
      }
      return;
    }
    morphChildren(curEl, nextEl);
  }

  function morphChildren(curParent, nextParent) {
    const curChildren = Array.from(curParent.childNodes).filter(
      (n) => !(n.nodeType === 1 && (n.id === 'codelab-empty-preview-fallback' || n.hasAttribute('data-codelab-hmr-client') || n.hasAttribute('data-codelab-tw-jit')))
    );
    const nextChildren = Array.from(nextParent.childNodes);

    const keyedCur = new Map();
    curChildren.forEach((n) => {
      const k = nodeKey(n);
      if (k) keyedCur.set(k, n);
    });

    let curIdx = 0;
    for (let i = 0; i < nextChildren.length; i++) {
      const nextChild = nextChildren[i];
      const nextKey = nodeKey(nextChild);
      let matched = null;

      if (nextKey && keyedCur.has(nextKey)) {
        const candidate = keyedCur.get(nextKey);
        if (isSameNodeKind(candidate, nextChild)) {
          matched = candidate;
          keyedCur.delete(nextKey);
        }
      }

      if (!matched) {
        while (curIdx < curChildren.length) {
          const candidate = curChildren[curIdx];
          if (!candidate || !candidate.parentNode) {
            curIdx++;
            continue;
          }
          const candKey = nodeKey(candidate);
          if (candKey && nextKey && candKey !== nextKey) {
            curIdx++;
            continue;
          }
          if (isSameNodeKind(candidate, nextChild)) {
            matched = candidate;
            curIdx++;
          }
          break;
        }
      }

      if (matched) {
        const refNode = curParent.childNodes[i] || null;
        if (matched !== refNode) {
          curParent.insertBefore(matched, refNode);
        }
        if (matched.nodeType === 3 || matched.nodeType === 8) {
          if (matched.nodeValue !== nextChild.nodeValue) {
            matched.nodeValue = nextChild.nodeValue;
          }
        } else if (matched.nodeType === 1) {
          morphElement(matched, nextChild);
        }
      } else {
        const imported = document.importNode(nextChild, true);
        const refNode = curParent.childNodes[i] || null;
        curParent.insertBefore(imported, refNode);
      }
    }

    // Remove trailing obsolete nodes from curParent (preserving CodeLab infrastructure nodes)
    const nextSet = new Set();
    const finalChildren = Array.from(curParent.childNodes);
    for (let i = finalChildren.length - 1; i >= nextChildren.length; i--) {
      const n = finalChildren[i];
      if (!n || nextSet.has(n)) continue;
      if (n.nodeType === 1 && (n.id === 'codelab-empty-preview-fallback' || n.hasAttribute('data-codelab-hmr-client') || n.hasAttribute('data-codelab-tw-jit'))) {
        continue;
      }
      curParent.removeChild(n);
    }
  }

  function applyCssUpdate(styles, mergedCss) {
    if (!Array.isArray(styles)) return;
    let updated = 0;
    let allMatched = true;
    styles.forEach((item) => {
      if (!item || !item.path) return;
      const cleanPath = String(item.path).replace(/^\\.\\//, '').replace(/^\\//, '');
      const baseName = cleanPath.split('/').pop() || cleanPath;
      const allStyles = Array.from(document.querySelectorAll('style[data-file], style[data-hmr-file]'));
      const matched = allStyles.find((el) => {
        const df = (el.getAttribute('data-file') || el.getAttribute('data-hmr-file') || '').replace(/^\\.\\//, '').replace(/^\\//, '');
        return df === cleanPath || df === baseName || cleanPath.endsWith('/' + df);
      });
      if (matched) {
        matched.textContent = String(item.css || '');
        updated += 1;
      } else {
        allMatched = false;
      }
    });
    if (!allMatched && typeof mergedCss === 'string') {
      const targetStyle = Array.from(document.head.querySelectorAll('style')).find((el) =>
        !el.hasAttribute('data-codelab-tw') &&
        !el.hasAttribute('data-codelab-tw-jit') &&
        (el.textContent || '').includes('/* ')
      );
      if (targetStyle) {
        targetStyle.textContent = mergedCss;
        updated += 1;
      } else {
        const extra = document.createElement('style');
        extra.setAttribute('data-hmr-file', styles[0]?.path || 'hmr.css');
        extra.textContent = mergedCss;
        document.head.appendChild(extra);
        updated += 1;
      }
    }
    ack('css', String(updated));
  }

  function applyDomUpdate(fullHtml) {
    if (typeof fullHtml !== 'string' || !fullHtml.trim()) return;
    function requestFullReload() {
      try {
        parent.postMessage({ cl: 'hmr-reload', html: fullHtml }, '*');
      } catch {}
    }

    if (fullHtml.length > 50000) {
      requestFullReload();
      return;
    }

    try {
      const parser = new DOMParser();
      const nextDoc = parser.parseFromString(fullHtml, 'text/html');
      if (!nextDoc || !nextDoc.body) return;

      const curHeadExtras = Array.from(
        document.head.querySelectorAll(
          'script:not([data-codelab-hmr-client]):not([data-codelab-tw-jit]):not([data-codelab-importmap]):not([data-codelab-route]), link'
        )
      ).map((el) => el.outerHTML).join('\\n');
      const nextHeadExtras = Array.from(
        nextDoc.head.querySelectorAll(
          'script:not([data-codelab-hmr-client]):not([data-codelab-tw-jit]):not([data-codelab-importmap]):not([data-codelab-route]), link'
        )
      ).map((el) => el.outerHTML).join('\\n');
      if (curHeadExtras !== nextHeadExtras) {
        requestFullReload();
        return;
      }

      const sx = window.scrollX || 0;
      const sy = window.scrollY || 0;

      // Preserve scroll offsets of scrollable containers
      const savedScrolls = new Map();
      Array.from(document.body.querySelectorAll('*')).forEach((el, idx) => {
        if (el.scrollTop > 0 || el.scrollLeft > 0) {
          const skey = el.id ? '#' + el.id : 's:' + idx + ':' + el.tagName;
          savedScrolls.set(skey, { top: el.scrollTop, left: el.scrollLeft });
        }
      });

      // Preserve active focus & selection
      const activeEl = document.activeElement;
      const activeKey = activeEl && activeEl !== document.body
        ? (activeEl.id ? '#' + activeEl.id : activeEl.name ? 'name:' + activeEl.name : null)
        : null;
      const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;
      const selEnd = activeEl && typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null;

      // Preserve inline input values keyed by id, name, or tag+index
      const savedValues = new Map();
      Array.from(document.querySelectorAll('input, textarea, select')).forEach((el, idx) => {
        const key = el.id ? '#' + el.id : el.name ? 'name:' + el.name : 'idx:' + idx + ':' + el.tagName;
        if (el.type === 'checkbox' || el.type === 'radio') savedValues.set(key, { checked: el.checked });
        else savedValues.set(key, { value: el.value });
      });

      // Sync <head> <style> tags (excluding Tailwind JIT dynamic style)
      const headStyles = Array.from(document.head.querySelectorAll('style:not([data-codelab-tw-jit])'));
      headStyles.forEach((el) => el.remove());
      const nextStyles = Array.from(nextDoc.head.querySelectorAll('style:not([data-codelab-tw-jit])'));
      nextStyles.forEach((st) => {
        const clone = document.createElement('style');
        Array.from(st.attributes).forEach((attr) => clone.setAttribute(attr.name, attr.value));
        clone.textContent = st.textContent;
        document.head.appendChild(clone);
      });

      if (nextDoc.documentElement) {
        const nextDir = nextDoc.documentElement.getAttribute('dir');
        if (nextDir) document.documentElement.setAttribute('dir', nextDir);
      }
      if (nextDoc.title) document.title = nextDoc.title;

      const bodyClone = document.importNode(nextDoc.body, true);
      const nextInlineScripts = Array.from(bodyClone.querySelectorAll('script')).filter(
        (s) => !s.hasAttribute('data-codelab-hmr-client') && !s.hasAttribute('data-codelab-tw-jit') && (s.textContent || '').trim()
      );
      Array.from(bodyClone.querySelectorAll('script')).forEach((s) => s.remove());

      const needsDocumentLifecycleReload = nextInlineScripts.some((orig) =>
        /(?:DOMContentLoaded|window\\.onload|window\\.addEventListener\\s*\\(\\s*['"]load['"])/.test(orig.textContent || '')
      );
      if (needsDocumentLifecycleReload) {
        requestFullReload();
        return;
      }

      // Detect classic non-IIFE scripts using top-level let/const/class which throw SyntaxError on in-place global re-exec
      const hasClassicGlobalDecl = nextInlineScripts.some((orig) => {
        const txt = orig.textContent || '';
        const isIife = /^\\s*(?:\\(\\(\\)\\s*=>|\\(function\\s*\\()/.test(txt);
        return !isIife && /\\b(?:let|const|class)\\s+[A-Za-z_$]/.test(txt);
      });
      const prevHadClassicGlobal = Array.from(document.scripts || []).some((s) => {
        const txt = s.textContent || '';
        if (!txt.trim() || s.hasAttribute('data-codelab-hmr-client') || s.hasAttribute('data-codelab-tw-jit')) return false;
        const isIife = /^\\s*(?:\\(\\(\\)\\s*=>|\\(function\\s*\\()/.test(txt);
        return !isIife && /\\b(?:let|const|class)\\s+[A-Za-z_$]/.test(txt);
      });
      if (hasClassicGlobalDecl && prevHadClassicGlobal) {
        requestFullReload();
        return;
      }

      document.body.className = nextDoc.body.className || '';
      const bodyStyle = nextDoc.body.getAttribute('style');
      if (bodyStyle) document.body.setAttribute('style', bodyStyle);
      else document.body.removeAttribute('style');

      // Smart DOM-diffing / morphing: update only changed elements instead of wiping document.body.innerHTML
      morphChildren(document.body, bodyClone);

      if (nextInlineScripts.length > 0) {
        window.__codelabMounted = false;
        nextInlineScripts.forEach((orig) => {
          const s = document.createElement('script');
          Array.from(orig.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
          s.text = orig.textContent;
          document.body.appendChild(s);
        });
      }

      // Restore input state, focus, scrollable container offsets, and window scroll position
      Array.from(document.querySelectorAll('input, textarea, select')).forEach((el, idx) => {
        const key = el.id ? '#' + el.id : el.name ? 'name:' + el.name : 'idx:' + idx + ':' + el.tagName;
        const saved = savedValues.get(key);
        if (!saved) return;
        if ('checked' in saved && (el.type === 'checkbox' || el.type === 'radio')) el.checked = saved.checked;
        else if ('value' in saved && el.value !== saved.value) el.value = saved.value;
      });

      if (savedScrolls.size > 0) {
        Array.from(document.body.querySelectorAll('*')).forEach((el, idx) => {
          const skey = el.id ? '#' + el.id : 's:' + idx + ':' + el.tagName;
          const sc = savedScrolls.get(skey);
          if (sc) {
            el.scrollTop = sc.top;
            el.scrollLeft = sc.left;
          }
        });
      }

      if (activeKey) {
        const focusEl = activeKey.startsWith('#')
          ? document.getElementById(activeKey.slice(1))
          : document.querySelector('[name="' + activeKey.slice(5).replace(/"/g, '\\\\"') + '"]');
        if (focusEl && typeof focusEl.focus === 'function' && document.activeElement !== focusEl) {
          focusEl.focus();
          if (selStart !== null && typeof focusEl.setSelectionRange === 'function') {
            try { focusEl.setSelectionRange(selStart, selEnd ?? selStart); } catch {}
          }
        }
      }

      window.scrollTo(sx, sy);
      ack('dom', document.title || '');
    } catch (err) {
      console.error('HMR patch error:', err);
      requestFullReload();
    }
  }

  window.addEventListener('message', (event) => {
    const data = event && event.data;
    if (!data || !data.__codelabHmr) return;
    if (data.type === 'css-update') {
      applyCssUpdate(data.styles, data.mergedCss);
    } else if (data.type === 'dom-update') {
      applyDomUpdate(data.html);
    }
  });

  // Intercept relative anchor clicks so Simple Browser navigates internal workspace routes cleanly
  document.addEventListener('click', (event) => {
    const anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!href || href.startsWith('#') || /^(?:https?:|mailto:|tel:|javascript:|data:|blob:)/i.test(href)) return;
    event.preventDefault();
    try {
      parent.postMessage({ cl: 'navigate', route: href }, '*');
    } catch {}
  });
})();<\/script>`;
