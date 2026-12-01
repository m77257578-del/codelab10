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

export function getMinimapPalette(theme = 'dark') {
  if (theme === 'light') {
    return {
      bg: '#ffffff',
      border: '#e2e8f0',
      shadowStart: 'rgba(15, 23, 42, 0.08)',
      shadowEnd: 'rgba(15, 23, 42, 0)',
      sliderBg: 'rgba(14, 165, 233, 0.12)',
      sliderHoverBg: 'rgba(14, 165, 233, 0.22)',
      sliderBorder: 'rgba(2, 132, 199, 0.35)',
      activeLine: 'rgba(14, 165, 233, 0.12)',
      activeAccent: '#0284c7',
      indentGuide: 'rgba(148, 163, 184, 0.18)',
      comment: 'rgba(22, 163, 74, 0.65)',
      keyword: 'rgba(147, 51, 234, 0.78)',
      tag: 'rgba(185, 28, 28, 0.76)',
      string: 'rgba(194, 65, 12, 0.74)',
      func: 'rgba(161, 98, 7, 0.80)',
      number: 'rgba(5, 150, 105, 0.78)',
      operator: 'rgba(100, 116, 139, 0.58)',
      text: 'rgba(30, 58, 138, 0.68)',
      error: '#dc2626',
      warning: '#d97706',
    };
  }
  return {
    bg: '#1e1e1e',
    border: '#2b2b2b',
    shadowStart: 'rgba(0, 0, 0, 0.38)',
    shadowEnd: 'rgba(0, 0, 0, 0)',
    sliderBg: 'rgba(56, 189, 248, 0.14)',
    sliderHoverBg: 'rgba(56, 189, 248, 0.25)',
    sliderBorder: 'rgba(56, 189, 248, 0.38)',
    activeLine: 'rgba(56, 189, 248, 0.12)',
    activeAccent: '#38bdf8',
    indentGuide: 'rgba(148, 163, 184, 0.10)',
    comment: 'rgba(106, 153, 85, 0.78)',
    keyword: 'rgba(197, 134, 192, 0.85)',
    tag: 'rgba(86, 156, 214, 0.86)',
    string: 'rgba(206, 145, 120, 0.84)',
    func: 'rgba(220, 220, 170, 0.86)',
    number: 'rgba(181, 206, 168, 0.84)',
    operator: 'rgba(148, 163, 184, 0.55)',
    text: 'rgba(156, 220, 254, 0.72)',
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

export function tokenizeMinimapLine(lineText = '', maxCols = 72) {
  if (!lineText || !lineText.trim()) return [];
  const expanded = String(lineText).replace(/\t/g, '  ').slice(0, maxCols);
  if (COMMENT_RE.test(expanded)) {
    const trimmedStart = expanded.search(/\S/);
    return trimmedStart >= 0
      ? [{ start: trimmedStart, length: expanded.trimEnd().length - trimmedStart, tone: 'comment' }]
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
    tokens.push({ start, length, tone });
  }
  return tokens;
}

export function computeMinimapLayout({
  totalLines = 1,
  firstVisibleLine = 1,
  lastVisibleLine = 1,
  canvasHeight = 300,
  lineStepPx = 3,
}) {
  const safeTotal = Math.max(1, totalLines);
  const safeHeight = Math.max(40, canvasHeight);
  const naturalHeight = safeTotal * lineStepPx;
  const fitsInViewport = naturalHeight <= safeHeight;
  const contentHeight = fitsInViewport ? naturalHeight : safeHeight;
  const scaleY = fitsInViewport ? lineStepPx : safeHeight / safeTotal;

  const clampedFirst = Math.min(Math.max(1, firstVisibleLine), safeTotal);
  const clampedLast = Math.min(Math.max(clampedFirst, lastVisibleLine), safeTotal);
  const visibleSpan = Math.max(1, clampedLast - clampedFirst + 1);

  const rawTop = (clampedFirst - 1) * scaleY;
  const rawSliderHeight = visibleSpan * scaleY;
  const sliderHeight = Math.min(
    safeHeight,
    Math.max(18, Math.round(rawSliderHeight))
  );
  const maxSliderTop = Math.max(0, contentHeight - sliderHeight);
  const sliderTop = Math.min(maxSliderTop, Math.max(0, Math.round(rawTop)));

  return {
    totalLines: safeTotal,
    contentHeight,
    scaleY,
    sliderTop,
    sliderHeight,
    fitsInViewport,
  };
}

export function yToScrollRatio({ y, contentHeight, sliderHeight }) {
  const safeContent = Math.max(1, contentHeight);
  const effectiveTrack = Math.max(1, safeContent - Math.min(sliderHeight, safeContent * 0.85));
  const centeredY = y - sliderHeight / 2;
  if (safeContent <= sliderHeight) {
    return Math.min(1, Math.max(0, y / safeContent));
  }
  return Math.min(1, Math.max(0, centeredY / effectiveTrack));
}
