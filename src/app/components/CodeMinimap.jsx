'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeMinimapLayout,
  getMinimapPalette,
  tokenizeMinimapLine,
  yToScrollRatio,
} from '../lib/minimap';
import { EDITOR_THEMES } from '../lib/marketplaceCatalog';
import { useI18n } from '../lib/LocaleContext';

const LINE_STEP_PX = 5.5;
const MAX_COLS = 72;

export default function CodeMinimap({
  code,
  theme,
  editorThemeId = 'default',
  viewport,
  activeLine = 1,
  diagnostics = [],
  onScrollToRatio,
  onWheelScroll,
}) {
  const { t } = useI18n();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [size, setSize] = useState({ width: 112, height: 320 });
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hoverInfo, setHoverInfo] = useState(null);

  const rawLines = useMemo(
    () => (typeof code === 'string' ? code : '').split('\n'),
    [code]
  );

  const totalLines = rawLines.length;
  const customTheme = EDITOR_THEMES[editorThemeId] || null;
  const palette = useMemo(
    () => getMinimapPalette(theme, customTheme),
    [theme, customTheme]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(72, Math.round(entry.contentRect.width));
        const h = Math.max(80, Math.round(entry.contentRect.height));
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(
    () =>
      computeMinimapLayout({
        totalLines,
        firstVisibleLine: viewport?.firstVisibleLine || 1,
        lastVisibleLine: viewport?.lastVisibleLine || Math.min(totalLines, 30),
        canvasHeight: size.height,
        lineStepPx: LINE_STEP_PX,
      }),
    [totalLines, viewport?.firstVisibleLine, viewport?.lastVisibleLine, size.height]
  );

  // Render authentic high-DPI scaled real source code characters on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const targetW = Math.round(size.width * dpr);
    const targetH = Math.round(size.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Base canvas background
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, size.width, size.height);

    const drawPaddingLeft = 7;
    const rulerWidth = 5;
    const drawAreaWidth = Math.max(40, size.width - drawPaddingLeft - rulerWidth - 4);
    const charWidth = drawAreaWidth / MAX_COLS;
    const fontPx = Math.max(3.6, Math.min(5.0, charWidth * 2.15));

    ctx.font = `500 ${fontPx.toFixed(2)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textBaseline = 'top';

    const scrollOffset = layout.scrollOffsetPx || 0;
    const startLineIdx = Math.max(0, Math.floor(scrollOffset / LINE_STEP_PX));
    const endLineIdx = Math.min(
      totalLines - 1,
      Math.ceil((scrollOffset + size.height) / LINE_STEP_PX)
    );

    // Subtle indent columns (2, 4, 8 spaces)
    ctx.fillStyle = palette.indentGuide;
    for (const indentCol of [2, 4, 8]) {
      const gx = Math.round(drawPaddingLeft + indentCol * charWidth);
      ctx.fillRect(gx, 0, 1, Math.min(size.height, layout.naturalHeight - scrollOffset));
    }

    // Active cursor line highlight band + ruler mark
    if (activeLine >= 1 && activeLine <= totalLines) {
      const ay = (activeLine - 1) * LINE_STEP_PX - scrollOffset;
      if (ay + LINE_STEP_PX >= 0 && ay <= size.height) {
        ctx.fillStyle = palette.activeLine;
        ctx.fillRect(0, ay, size.width, LINE_STEP_PX);
        ctx.fillStyle = palette.activeAccent;
        ctx.fillRect(0, ay, 2, LINE_STEP_PX);
        ctx.fillRect(size.width - rulerWidth, ay, rulerWidth, LINE_STEP_PX);
      }
    }

    // Render REAL scaled source text per syntax token
    for (let i = startLineIdx; i <= endLineIdx; i++) {
      const line = rawLines[i];
      if (!line || !line.trim()) continue;
      const y = i * LINE_STEP_PX - scrollOffset;
      const tokens = tokenizeMinimapLine(line, MAX_COLS);
      if (!tokens.length) continue;

      for (const tok of tokens) {
        const x = drawPaddingLeft + tok.start * charWidth;
        ctx.fillStyle = palette[tok.tone] || palette.text;
        // Scale horizontally slightly if charWidth is narrower than natural glyph advance
        ctx.fillText(tok.text, x, y + 0.35, Math.max(4, drawAreaWidth - tok.start * charWidth));
      }
    }

    // Overview ruler ticks (diagnostics across the full document mapped proportionally)
    if (Array.isArray(diagnostics) && diagnostics.length > 0) {
      for (const d of diagnostics) {
        const lineIdx = Math.min(Math.max(1, d.line || 1), totalLines) - 1;
        const dy = layout.fitsInViewport
          ? Math.round(lineIdx * LINE_STEP_PX)
          : Math.round((lineIdx / Math.max(1, totalLines - 1)) * (size.height - 4));
        ctx.fillStyle = d.severity === 'warning' ? palette.warning : palette.error;
        ctx.fillRect(size.width - rulerWidth, dy, rulerWidth, 3);
      }
    }

    // Hover line hairline
    if (hoverInfo && hoverInfo.y >= 0 && hoverInfo.y <= size.height) {
      ctx.fillStyle = palette.activeLine;
      ctx.fillRect(0, hoverInfo.y - 1, size.width, 3);
    }

    // Viewport slider frame
    ctx.fillStyle = hovered || dragging ? palette.sliderHoverBg : palette.sliderBg;
    ctx.fillRect(0, layout.sliderTop, size.width, layout.sliderHeight);

    ctx.fillStyle = palette.sliderBorder;
    ctx.fillRect(0, layout.sliderTop, size.width, 1);
    ctx.fillRect(0, layout.sliderTop + layout.sliderHeight - 1, size.width, 1);
    ctx.fillRect(0, layout.sliderTop, 2, layout.sliderHeight);

    // Subtle left shadow depth separator
    const grad = ctx.createLinearGradient(0, 0, 8, 0);
    grad.addColorStop(0, palette.shadowStart);
    grad.addColorStop(1, palette.shadowEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 8, size.height);

    ctx.restore();
  }, [size, palette, rawLines, totalLines, layout, activeLine, diagnostics, hovered, dragging, hoverInfo]);

  const updateHoverAtClientY = (clientY) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const docY = y + (layout.scrollOffsetPx || 0);
    const lineNum = Math.min(
      totalLines,
      Math.max(1, Math.floor(docY / LINE_STEP_PX) + 1)
    );
    const snippetStart = Math.max(0, lineNum - 2);
    const snippetEnd = Math.min(totalLines, lineNum + 2);
    const snippetLines = rawLines.slice(snippetStart, snippetEnd).map((txt, idx) => ({
      num: snippetStart + idx + 1,
      text: txt,
    }));
    setHoverInfo({ y, lineNum, snippetLines });
  };

  const scrubToClientY = (clientY) => {
    const el = containerRef.current;
    if (!el || !onScrollToRatio) return;
    const rect = el.getBoundingClientRect();
    const y = clientY - rect.top;
    const ratio = yToScrollRatio({
      y,
      contentHeight: layout.contentHeight,
      sliderHeight: layout.sliderHeight,
      fitsInViewport: layout.fitsInViewport,
    });
    onScrollToRatio(ratio);
  };

  return (
    <div
      ref={containerRef}
      data-testid="code-minimap"
      data-total-lines={totalLines}
      data-first-line={viewport?.firstVisibleLine || 1}
      data-last-line={viewport?.lastVisibleLine || totalLines}
      role="slider"
      tabIndex={0}
      aria-label={t('minimapAria')}
      aria-valuemin={1}
      aria-valuemax={Math.max(1, totalLines)}
      aria-valuenow={viewport?.firstVisibleLine || 1}
      title={t('minimapTitle')}
      onMouseEnter={(e) => {
        setHovered(true);
        updateHoverAtClientY(e.clientY);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setHoverInfo(null);
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDragging(true);
        updateHoverAtClientY(e.clientY);
        scrubToClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        updateHoverAtClientY(e.clientY);
        if (!dragging) return;
        scrubToClientY(e.clientY);
      }}
      onPointerUp={(e) => {
        if (!dragging) return;
        setDragging(false);
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      }}
      onPointerCancel={() => setDragging(false)}
      onWheel={(e) => {
        onWheelScroll?.(e.deltaY);
      }}
      onKeyDown={(e) => {
        if (!onScrollToRatio) return;
        const curRatio = totalLines > 1 ? ((viewport?.firstVisibleLine || 1) - 1) / (totalLines - 1) : 0;
        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
          e.preventDefault();
          onScrollToRatio(Math.min(1, curRatio + 0.1));
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
          e.preventDefault();
          onScrollToRatio(Math.max(0, curRatio - 0.1));
        } else if (e.key === 'Home') {
          e.preventDefault();
          onScrollToRatio(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          onScrollToRatio(1);
        }
      }}
      className="hidden sm:block w-[94px] md:w-[116px] xl:w-[132px] h-full shrink-0 border-l border-[#e5e5e5]/80 dark:border-[#2b2b2b] select-none cursor-pointer relative overflow-visible"
    >
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
      {(hovered || dragging) && hoverInfo && (
        <div
          dir="ltr"
          style={{ top: `${Math.max(6, Math.min(size.height - 96, hoverInfo.y - 24))}px` }}
          className="pointer-events-none absolute right-full mr-2 z-30 w-72 rounded-lg shadow-xl border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#0f172a]/95 p-2 font-mono text-[10px] backdrop-blur-sm space-y-0.5"
        >
          <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-200 dark:border-slate-800 text-[10px]">
            <span className="font-bold text-sky-600 dark:text-sky-400">Ln {hoverInfo.lineNum}</span>
            <span className="text-slate-400 tabular-nums">{totalLines} lines</span>
          </div>
          {hoverInfo.snippetLines?.map((s) => (
            <div
              key={s.num}
              className={`flex items-start gap-2 px-1 rounded ${
                s.num === hoverInfo.lineNum
                  ? 'bg-sky-500/15 text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span className="w-5 text-right tabular-nums opacity-60 shrink-0">{s.num}</span>
              <span className="truncate whitespace-pre">{s.text || ' '}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
