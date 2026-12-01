// Universal VS Code-style Color Swatch Decorator & Parser for CodeMirror 6 (works across all 300 languages)

import { RangeSetBuilder } from '@codemirror/state';
import { Decoration, ViewPlugin, WidgetType } from '@codemirror/view';

const NAMED_COLORS = {
  black: '#000000',
  white: '#ffffff',
  red: '#ff0000',
  green: '#008000',
  blue: '#0000ff',
  yellow: '#ffff00',
  cyan: '#00ffff',
  magenta: '#ff00ff',
  orange: '#ffa500',
  purple: '#800080',
  pink: '#ffc0cb',
  brown: '#a52a2a',
  gray: '#808080',
  grey: '#808080',
  silver: '#c0c0c0',
  maroon: '#800000',
  olive: '#808000',
  lime: '#00ff00',
  aqua: '#00ffff',
  teal: '#008080',
  navy: '#000080',
  fuchsia: '#ff00ff',
  coral: '#ff7f50',
  crimson: '#dc143c',
  gold: '#ffd700',
  indigo: '#4b0082',
  ivory: '#fffff0',
  khaki: '#f0e68c',
  lavender: '#e6e6fa',
  orchid: '#da70d6',
  plum: '#dda0dd',
  salmon: '#fa8072',
  sienna: '#a0522d',
  skyblue: '#87ceeb',
  slateblue: '#6a5acd',
  steelblue: '#4682b4',
  tan: '#d2b48c',
  tomato: '#ff6347',
  turquoise: '#40e0d0',
  violet: '#ee82ee',
  wheat: '#f5deb3',
  rebeccapurple: '#663399',
  cornflowerblue: '#6495ed',
  dodgerblue: '#1e90ff',
  deepskyblue: '#00bfff',
  royalblue: '#4169e1',
  midnightblue: '#191970',
  mediumseagreen: '#3cb371',
  seagreen: '#2e8b57',
  springgreen: '#00ff7f',
  firebrick: '#b22222',
  darkred: '#8b0000',
  darkgreen: '#006400',
  darkblue: '#00008b',
  slategray: '#708090',
  slategrey: '#708090',
};

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function toHex2(n) {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
}

export function rgbToHex(r, g, b) {
  return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`;
}

export function hexToRgba(hex) {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length === 3 || clean.length === 4) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    const a = clean.length === 4 ? parseInt(clean[3] + clean[3], 16) / 255 : 1;
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b, a: Number.isNaN(a) ? 1 : Number(a.toFixed(2)) };
  }
  if (clean.length === 6 || clean.length === 8) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1;
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b, a: Number.isNaN(a) ? 1 : Number(a.toFixed(2)) };
  }
  return null;
}

export function hslToRgb(h, s, l) {
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const hn = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hn < 60) [rp, gp, bp] = [c, x, 0];
  else if (hn < 120) [rp, gp, bp] = [x, c, 0];
  else if (hn < 180) [rp, gp, bp] = [0, c, x];
  else if (hn < 240) [rp, gp, bp] = [0, x, c];
  else if (hn < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function rgbToHsv(r, g, b) {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : Math.round((d / max) * 100);
  const v = Math.round(max * 100);
  return { h, s, v };
}

export function hsvToRgb(h, s, v) {
  const hn = ((Number(h) || 0) % 360 + 360) % 360;
  const sn = clamp(Number(s) || 0, 0, 100) / 100;
  const vn = clamp(Number(v) || 0, 0, 100) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = vn - c;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hn < 60) [rp, gp, bp] = [c, x, 0];
  else if (hn < 120) [rp, gp, bp] = [x, c, 0];
  else if (hn < 180) [rp, gp, bp] = [0, c, x];
  else if (hn < 240) [rp, gp, bp] = [0, x, c];
  else if (hn < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

export function hsvToHex(h, s, v) {
  const { r, g, b } = hsvToRgb(h, s, v);
  return rgbToHex(r, g, b);
}

export function hexToHsv(hex) {
  const rgba = hexToRgba(hex) || { r: 0, g: 0, b: 0, a: 1 };
  return rgbToHsv(rgba.r, rgba.g, rgba.b);
}

export function getContrastTextColor(hex, alpha = 1) {
  if (Number(alpha) < 0.45) return '#e5e7eb';
  const rgba = hexToRgba(hex) || { r: 0, g: 0, b: 0 };
  const luminance = (0.299 * rgba.r + 0.587 * rgba.g + 0.114 * rgba.b) / 255;
  return luminance > 0.56 ? '#111827' : '#f9fafb';
}

export function parseColorToken(raw = '') {
  const text = String(raw || '').trim();
  if (!text) return null;

  if (text.startsWith('#')) {
    const rgba = hexToRgba(text);
    if (!rgba) return null;
    return {
      rgba,
      hex: rgbToHex(rgba.r, rgba.g, rgba.b),
      alpha: rgba.a,
      format: 'hex',
      cssValue: text,
    };
  }

  const rgbMatch = text.match(
    /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (rgbMatch) {
    const r = clamp(Number(rgbMatch[1]), 0, 255);
    const g = clamp(Number(rgbMatch[2]), 0, 255);
    const b = clamp(Number(rgbMatch[3]), 0, 255);
    let a = 1;
    if (rgbMatch[4] !== undefined) {
      a = rgbMatch[4].endsWith('%')
        ? clamp(parseFloat(rgbMatch[4]) / 100, 0, 1)
        : clamp(parseFloat(rgbMatch[4]), 0, 1);
    }
    return {
      rgba: { r, g, b, a },
      hex: rgbToHex(r, g, b),
      alpha: Number(a.toFixed(2)),
      format: 'rgb',
      cssValue: `rgba(${r}, ${g}, ${b}, ${a})`,
    };
  }

  const hslMatch = text.match(
    /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*[,\s]\s*(\d+(?:\.\d+)?)%\s*[,\s]\s*(\d+(?:\.\d+)?)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (hslMatch) {
    const h = Number(hslMatch[1]);
    const s = Number(hslMatch[2]);
    const l = Number(hslMatch[3]);
    let a = 1;
    if (hslMatch[4] !== undefined) {
      a = hslMatch[4].endsWith('%')
        ? clamp(parseFloat(hslMatch[4]) / 100, 0, 1)
        : clamp(parseFloat(hslMatch[4]), 0, 1);
    }
    const { r, g, b } = hslToRgb(h, s, l);
    return {
      rgba: { r, g, b, a },
      hex: rgbToHex(r, g, b),
      alpha: Number(a.toFixed(2)),
      format: 'hsl',
      cssValue: `hsla(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%, ${a})`,
    };
  }

  const lower = text.toLowerCase();
  if (NAMED_COLORS[lower]) {
    const rgba = hexToRgba(NAMED_COLORS[lower]);
    return {
      rgba,
      hex: NAMED_COLORS[lower],
      alpha: 1,
      format: 'hex',
      cssValue: NAMED_COLORS[lower],
    };
  }

  return null;
}

export function formatColorToken(hex, alpha = 1, format = 'hex') {
  const rgba = hexToRgba(hex) || { r: 14, g: 165, b: 233, a: 1 };
  const a = clamp(Number(alpha), 0, 1);
  const roundedA = Math.round(a * 100) / 100;

  if (format === 'rgb') {
    if (roundedA >= 1) return `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`;
    return `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${roundedA})`;
  }
  if (format === 'hsl') {
    const { h, s, l } = rgbToHsl(rgba.r, rgba.g, rgba.b);
    if (roundedA >= 1) return `hsl(${h}, ${s}%, ${l}%)`;
    return `hsla(${h}, ${s}%, ${l}%, ${roundedA})`;
  }
  const baseHex = rgbToHex(rgba.r, rgba.g, rgba.b);
  if (roundedA >= 1) return baseHex;
  return `${baseHex}${toHex2(roundedA * 255)}`;
}

// Match hex, rgb/rgba, hsl/hsla, and contextual named CSS colors in any language file
const COLOR_REGEX =
  /(#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b|rgba?\(\s*\d{1,3}\s*[,\s]\s*\d{1,3}\s*[,\s]\s*\d{1,3}(?:\s*[,/]\s*[\d.]+%?)?\s*\)|hsla?\(\s*-?\d+(?:\.\d+)?(?:deg)?\s*[,\s]\s*\d+(?:\.\d+)?%\s*[,\s]\s*\d+(?:\.\d+)?%(?:\s*[,/]\s*[\d.]+%?)?\s*\))/gi;

const NAMED_COLOR_CONTEXT_REGEX = new RegExp(
  `(?:(?:color|background|background-color|border-color|fill|stroke|accent|tint|bg|fg)\\s*[:=]\\s*['"\`]?)(${Object.keys(
    NAMED_COLORS
  ).join('|')})\\b`,
  'gi'
);

class ColorSwatchWidget extends WidgetType {
  constructor(cssValue, from, to, rawText, onPick) {
    super();
    this.cssValue = cssValue;
    this.from = from;
    this.to = to;
    this.rawText = rawText;
    this.onPick = onPick;
  }

  eq(other) {
    return (
      other instanceof ColorSwatchWidget &&
      other.cssValue === this.cssValue &&
      other.from === this.from &&
      other.to === this.to &&
      other.rawText === this.rawText
    );
  }

  toDOM() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cm-color-swatch';
    btn.title = `${this.rawText} — Click to pick color`;
    btn.setAttribute('aria-label', `Color picker for ${this.rawText}`);
    btn.style.display = 'inline-block';
    btn.style.width = '10px';
    btn.style.height = '10px';
    btn.style.marginRight = '4px';
    btn.style.marginLeft = '1px';
    btn.style.verticalAlign = 'middle';
    btn.style.borderRadius = '1px';
    btn.style.border = '1px solid rgba(156, 163, 175, 0.72)';
    btn.style.backgroundColor = this.cssValue;
    btn.style.cursor = 'pointer';
    btn.style.padding = '0';
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = btn.getBoundingClientRect();
      this.onPick?.({
        from: this.from,
        to: this.to,
        rawText: this.rawText,
        rect,
      });
    });
    return btn;
  }

  ignoreEvent() {
    return true;
  }
}

export function createColorDecoratorExtension(onPickRef) {
  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = this.buildDecos(view);
      }

      update(update) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = this.buildDecos(update.view);
        }
      }

      buildDecos(view) {
        const builder = new RangeSetBuilder();
        const matches = [];
        const doc = view.state.doc;

        for (const { from, to } of view.visibleRanges) {
          let line = doc.lineAt(from);
          while (line.from <= to) {
            const lineText = line.text;
            COLOR_REGEX.lastIndex = 0;
            let m;
            while ((m = COLOR_REGEX.exec(lineText)) !== null) {
              const absFrom = line.from + m.index;
              const absTo = absFrom + m[0].length;
              // Guard against matching inside longer alphanumeric tokens like #123abcXYZ
              const prevChar = m.index > 0 ? lineText[m.index - 1] : '';
              if (prevChar && /[a-zA-Z0-9_]/.test(prevChar)) continue;
              const parsed = parseColorToken(m[0]);
              if (parsed) {
                matches.push({
                  from: absFrom,
                  to: absTo,
                  raw: m[0],
                  cssValue: parsed.cssValue,
                });
              }
            }

            NAMED_COLOR_CONTEXT_REGEX.lastIndex = 0;
            let nm;
            while ((nm = NAMED_COLOR_CONTEXT_REGEX.exec(lineText)) !== null) {
              const colorName = nm[1];
              const nameOffset = nm[0].lastIndexOf(colorName);
              const absFrom = line.from + nm.index + nameOffset;
              const absTo = absFrom + colorName.length;
              const parsed = parseColorToken(colorName);
              if (parsed) {
                matches.push({
                  from: absFrom,
                  to: absTo,
                  raw: colorName,
                  cssValue: parsed.cssValue,
                });
              }
            }

            if (line.to >= to || line.number >= doc.lines) break;
            line = doc.line(line.number + 1);
          }
        }

        matches.sort((a, b) => a.from - b.from);
        let lastFrom = -1;
        for (const item of matches) {
          if (item.from === lastFrom) continue;
          lastFrom = item.from;
          builder.add(
            item.from,
            item.from,
            Decoration.widget({
              widget: new ColorSwatchWidget(
                item.cssValue,
                item.from,
                item.to,
                item.raw,
                (payload) => onPickRef?.current?.(payload)
              ),
              side: -1,
            })
          );
        }

        return builder.finish();
      }
    },
    {
      decorations: (v) => v.decorations,
    }
  );
}
