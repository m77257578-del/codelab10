// Lightweight, safe Markdown-to-HTML parser for in-browser Live Preview

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeHref(raw = '') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '#';
  if (/^(?:javascript|vbscript|data:text\/html):/i.test(trimmed)) return '#';
  return trimmed;
}

function renderInline(rawText = '', resolveMediaUrl = null) {
  let text = String(rawText || '');
  const codeTokens = [];

  // Preserve inline code spans before formatting rules
  text = text.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0003CODE${idx}\u0004`;
  });

  text = escapeHtml(text);

  // Images: ![alt](src)
  text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, alt, src, title) => {
    const resolved = typeof resolveMediaUrl === 'function' ? resolveMediaUrl(src) : null;
    const safeSrc = sanitizeHref(resolved || src);
    const titleAttr = title ? ` title="${title}"` : '';
    return `<img src="${escapeHtml(safeSrc)}" alt="${alt}"${titleAttr} />`;
  });

  // Links: [label](href)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, label, href, title) => {
    const safeHref = sanitizeHref(href);
    const titleAttr = title ? ` title="${title}"` : '';
    const isExternal = /^https?:\/\//i.test(safeHref);
    const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(safeHref)}"${titleAttr}${targetAttr}>${label}</a>`;
  });

  // Bold / Italic / Strikethrough
  text = text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>')
    .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');

  return text.replace(/\u0003CODE(\d+)\u0004/g, (_, idx) => codeTokens[Number(idx)] || '');
}

function isTableSeparator(line = '') {
  const clean = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  if (!clean || !clean.includes('-')) return false;
  return clean.split('|').every((cell) => /^\s*:?-{3,}:?\s*$/.test(cell));
}

function splitTableCells(line = '') {
  const clean = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return clean.split('|').map((c) => c.trim());
}

export function renderMarkdownToHtml(markdown = '', options = {}) {
  const resolveMediaUrl = typeof options.resolveMediaUrl === 'function' ? options.resolveMediaUrl : null;
  const lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code blocks ```lang
    const fenceMatch = trimmed.match(/^```([\w.+-]*)/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const langBadge = lang ? `<div class="md-code-lang">${escapeHtml(lang)}</div>` : '';
      out.push(`<div class="md-code-block">${langBadge}<pre dir="ltr"><code>${escapeHtml(codeLines.join('\n'))}</code></pre></div>`);
      continue;
    }

    // Headings # .. ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      out.push(`<h${level}>${renderInline(headingMatch[2], resolveMediaUrl)}</h${level}>`);
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
      out.push('<hr />');
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${quoteLines.map((q) => `<p>${renderInline(q, resolveMediaUrl)}</p>`).join('')}</blockquote>`);
      continue;
    }

    // GFM Table
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableCells(line);
      const alignments = splitTableCells(lines[i + 1]).map((cell) => {
        const left = cell.startsWith(':');
        const right = cell.endsWith(':');
        if (left && right) return 'center';
        if (right) return 'right';
        return 'left';
      });
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(splitTableCells(lines[i]));
        i += 1;
      }
      const thead = `<thead><tr>${headers
        .map((h, idx) => `<th style="text-align:${alignments[idx] || 'left'}">${renderInline(h, resolveMediaUrl)}</th>`)
        .join('')}</tr></thead>`;
      const tbody = rows.length
        ? `<tbody>${rows
            .map(
              (r) =>
                `<tr>${headers
                  .map((_, idx) => `<td style="text-align:${alignments[idx] || 'left'}">${renderInline(r[idx] || '', resolveMediaUrl)}</td>`)
                  .join('')}</tr>`
            )
            .join('')}</tbody>`
        : '';
      out.push(`<div class="md-table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered or Task List
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        const rawItem = lines[i].trim().replace(/^[-*+]\s+/, '');
        const taskMatch = rawItem.match(/^\[( |x|X)\]\s+(.*)$/);
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === 'x';
          items.push(
            `<li class="md-task"><input type="checkbox" disabled ${checked ? 'checked' : ''} /> <span>${renderInline(taskMatch[2], resolveMediaUrl)}</span></li>`
          );
        } else {
          items.push(`<li>${renderInline(rawItem, resolveMediaUrl)}</li>`);
        }
        i += 1;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const rawItem = lines[i].trim().replace(/^\d+\.\s+/, '');
        items.push(`<li>${renderInline(rawItem, resolveMediaUrl)}</li>`);
        i += 1;
      }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (coalesce contiguous plain lines)
    const paraLines = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        /^```/.test(curTrim) ||
        /^#{1,6}\s+/.test(curTrim) ||
        /^(?:---+|\*\*\*+|___+)$/.test(curTrim) ||
        curTrim.startsWith('>') ||
        /^[-*+]\s+/.test(curTrim) ||
        /^\d+\.\s+/.test(curTrim) ||
        (cur.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(renderInline(curTrim, resolveMediaUrl));
      i += 1;
    }
    if (paraLines.length) {
      out.push(`<p>${paraLines.join('<br />')}</p>`);
    }
  }

  return out.join('\n');
}
