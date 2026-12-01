const CONTROL_OR_DECL_RE =
  /^\s*(import|export|from|return|if|else|for|while|switch|case|break|continue|try|catch|finally|throw|await|async|function|const|let|var|class|interface|type|enum|def|fn|pub|struct|impl|use|package|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|CREATE|ALTER)\b/;

const COMMENT_RE = /^\s*(\/\/|\/\*|\*|#|<!--|--|;)/;
const TAG_RE = /^\s*<\/?[a-zA-Z!]/;
const STRING_LINE_RE = /(['"`])(?:\\.|(?!\1).)*\1/;
const NUMBER_RE = /\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|%)?\b/;
const FUNC_RE = /\b[a-zA-Z_$][\w$]*\s*\(/;

const KEYWORD_SET = new Set([
  'import', 'export', 'from', 'default', 'return', 'if', 'else', 'elif', 'for', 'while',
  'do', 'switch', 'case', 'break', 'continue', 'try', 'catch', 'finally', 'throw',
  'await', 'async', 'function', 'const', 'let', 'var', 'class', 'interface', 'type',
  'enum', 'def', 'fn', 'pub', 'struct', 'impl', 'use', 'package', 'module', 'public',
  'private', 'static', 'void', 'true', 'false', 'null', 'undefined', 'None', 'True',
  'False', 'SELECT', 'FROM', 'WHERE', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'ALTER',
  'JOIN', 'ORDER', 'GROUP', 'LIMIT', 'AS', 'IN', 'AND', 'OR', 'NOT',
]);

export function getMinimapPalette(theme = 'dark', customTheme = null) {
  if (customTheme && customTheme.id !== 'default' && customTheme.tokens) {
    const t = customTheme.tokens;
    return {
      bg: customTheme.bg || '#1e1e1e',
      border: customTheme.gutterFg || '#2b2b2b',
      shadowStart: 'rgba(0, 0, 0, 0.42)',
      shadowEnd: 'rgba(0, 0, 0, 0)',
      sliderBg: 'rgba(255, 255, 255, 0.08)',
      sliderHoverBg: 'rgba(255, 255, 255, 0.15)',
      sliderBorder: customTheme.accent || '#38bdf8',
      activeLine: customTheme.activeLine || 'rgba(255, 255, 255, 0.08)',
      activeAccent: customTheme.accent || '#38bdf8',
      indentGuide: 'rgba(148, 163, 184, 0.12)',
      comment: t.comment || '#6b7280',
      keyword: t.keyword || '#c084fc',
      tag: t.tag || '#60a5fa',
      string: t.string || '#f59e0b',
      func: t.fn || '#fde047',
      number: t.number || '#34d399',
      operator: t.operator || '#94a3b8',
      text: customTheme.fg || '#e2e8f0',
      error: t.invalid || '#f44747',
      warning: '#eab308',
    };
  }

  if (theme === 'light') {
    return {
      bg: '#f8fafc',
      border: '#e2e8f0',
      shadowStart: 'rgba(15, 23, 42, 0.08)',
      shadowEnd: 'rgba(15, 23, 42, 0)',
      sliderBg: 'rgba(14, 165, 233, 0.11)',
      sliderHoverBg: 'rgba(14, 165, 233, 0.2)',
      sliderBorder: 'rgba(2, 132, 199, 0.42)',
      activeLine: 'rgba(14, 165, 233, 0.1)',
      activeAccent: '#0284c7',
      indentGuide: 'rgba(148, 163, 184, 0.18)',
      comment: '#16a34a',
      keyword: '#9333ea',
      tag: '#b91c1c',
      string: '#c2410c',
      func: '#a16207',
      number: '#059669',
      operator: '#475569',
      text: '#1e293b',
      error: '#dc2626',
      warning: '#d97706',
    };
  }
  return {
    bg: '#1e1e1e',
    border: '#2b2b2b',
    shadowStart: 'rgba(0, 0, 0, 0.38)',
    shadowEnd: 'rgba(0, 0, 0, 0)',
    sliderBg: 'rgba(56, 189, 248, 0.12)',
    sliderHoverBg: 'rgba(56, 189, 248, 0.22)',
    sliderBorder: 'rgba(56, 189, 248, 0.42)',
    activeLine: 'rgba(56, 189, 248, 0.1)',
    activeAccent: '#38bdf8',
    indentGuide: 'rgba(148, 163, 184, 0.10)',
    comment: '#6a9955',
    keyword: '#c586c0',
    tag: '#569cd6',
    string: '#ce9178',
    func: '#dcdcaa',
    number: '#b5cea8',
    operator: '#94a3b8',
    text: '#d4d4d4',
    error: '#f44747',
    warning: '#cca700',
  };
}

export function classifyLineTone(lineText) {
  if (!lineText || !lineText.trim()) return 'empty';
  if (COMMENT_RE.test(lineText)) return 'comment';
  if (TAG_RE.test(lineText)) return 'tag';
  if (CONTROL_OR_DECL_RE.test(lineText)) return 'keyword';
  if (STRING_LINE_RE.test(lineText)) return 'string';
  if (FUNC_RE.test(lineText)) return 'func';
  if (NUMBER_RE.test(lineText)) return 'number';
  return 'text';
}

export function computeLineSegments(lineText, maxCols = 64) {
  if (!lineText) return [];
  const clipped = lineText.slice(0, maxCols);
  const segments = [];
  let start = -1;

  for (let i = 0; i < clipped.length; i++) {
    const isSpace = clipped[i] === ' ' || clipped[i] === '\t';
    if (!isSpace && start === -1) {
      start = i;
    } else if (isSpace && start !== -1) {
      segments.push({ start, length: i - start });
      start = -1;
    }
  }
  if (start !== -1) {
    segments.push({ start, length: clipped.length - start });
  }
  return segments;
}

export function tokenizeMinimapLine(lineText = '', maxCols = 84) {
  if (!lineText || !lineText.trim()) return [];
  const expanded = String(lineText).replace(/\t/g, '  ').slice(0, maxCols);
  if (COMMENT_RE.test(expanded)) {
    const trimmedStart = expanded.search(/\S/);
    const cleanText = expanded.trimEnd();
    return trimmedStart >= 0
      ? [
          {
            start: trimmedStart,
            length: cleanText.length - trimmedStart,
            tone: 'comment',
            text: cleanText.slice(trimmedStart),
          },
        ]
      : [];
  }

  const tokens = [];
  const tokenRe = /(['"`])(?:\\.|(?!\1).)*\1|<\/?[A-Za-z!][\w:-]*|\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|%)?\b|[A-Za-z_$][\w$]*|[^\sA-Za-z0-9_$'"]+/g;
  let match;
  while ((match = tokenRe.exec(expanded)) !== null) {
    const raw = match[0];
    const start = match.index;
    const length = raw.length;
    let tone = 'text';
    if (raw[0] === '"' || raw[0] === "'" || raw[0] === '`') {
      tone = 'string';
    } else if (raw[0] === '<' && /^<\/?[A-Za-z!]/.test(raw)) {
      tone = 'tag';
    } else if (/^\d/.test(raw)) {
      tone = 'number';
    } else if (KEYWORD_SET.has(raw)) {
      tone = 'keyword';
    } else if (/^[A-Za-z_$]/.test(raw)) {
      const nextChar = expanded[start + length];
      tone = nextChar === '(' ? 'func' : 'text';
    } else {
      tone = 'operator';
    }
    tokens.push({ start, length, tone, text: raw });
  }
  return tokens;
}

export function computeMinimapLayout({
  totalLines = 1,
  firstVisibleLine = 1,
  lastVisibleLine = 1,
  canvasHeight = 300,
  lineStepPx = 5.5,
}) {
  const safeTotal = Math.max(1, totalLines);
  const safeHeight = Math.max(40, canvasHeight);
  const naturalHeight = safeTotal * lineStepPx;
  const fitsInViewport = naturalHeight <= safeHeight;

  const clampedFirst = Math.min(Math.max(1, firstVisibleLine), safeTotal);
  const clampedLast = Math.min(Math.max(clampedFirst, lastVisibleLine), safeTotal);
  const visibleSpan = Math.max(1, clampedLast - clampedFirst + 1);

  if (fitsInViewport) {
    const contentHeight = naturalHeight;
    const scaleY = lineStepPx;
    const rawTop = (clampedFirst - 1) * scaleY;
    const rawSliderHeight = visibleSpan * scaleY;
    const sliderHeight = Math.min(safeHeight, Math.max(20, Math.round(rawSliderHeight)));
    const maxSliderTop = Math.max(0, contentHeight - sliderHeight);
    const sliderTop = Math.min(maxSliderTop, Math.max(0, Math.round(rawTop)));
    return {
      totalLines: safeTotal,
      contentHeight,
      naturalHeight,
      scrollOffsetPx: 0,
      scaleY,
      sliderTop,
      sliderHeight,
      fitsInViewport: true,
    };
  }

  // Sliding real-text minimap for long files (matches VS Code behavior so code characters stay readable!)
  const maxScrollLines = Math.max(1, safeTotal - visibleSpan);
  const scrollRatio = Math.min(1, Math.max(0, (clampedFirst - 1) / maxScrollLines));
  const maxMinimapScrollPx = Math.max(0, naturalHeight - safeHeight);
  const scrollOffsetPx = scrollRatio * maxMinimapScrollPx;

  const sliderHeight = Math.min(
    Math.round(safeHeight * 0.55),
    Math.max(22, Math.round(visibleSpan * lineStepPx))
  );
  const maxSliderTop = Math.max(0, safeHeight - sliderHeight);
  const sliderTop = Math.round(scrollRatio * maxSliderTop);

  return {
    totalLines: safeTotal,
    contentHeight: safeHeight,
    naturalHeight,
    scrollOffsetPx,
    scaleY: lineStepPx,
    sliderTop,
    sliderHeight,
    fitsInViewport: false,
  };
}

export function yToScrollRatio({ y, contentHeight, sliderHeight, fitsInViewport = true }) {
  const safeContent = Math.max(1, contentHeight);
  if (!fitsInViewport) {
    const track = Math.max(1, safeContent - sliderHeight);
    const centered = y - sliderHeight / 2;
    return Math.min(1, Math.max(0, centered / track));
  }
  const effectiveTrack = Math.max(1, safeContent - Math.min(sliderHeight, safeContent * 0.85));
  const centeredY = y - sliderHeight / 2;
  if (safeContent <= sliderHeight) {
    return Math.min(1, Math.max(0, y / safeContent));
  }
  return Math.min(1, Math.max(0, centeredY / effectiveTrack));
}
