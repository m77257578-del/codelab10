'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeMinimapLayout,
  getMinimapPalette,
  tokenizeMinimapLine,
  yToScrollRatio,
} from '../lib/minimap';
import { useI18n } from '../lib/LocaleContext';

export default function CodeMinimap({
  code,
  theme,
  viewport,
  activeLine = 1,
  diagnostics = [],
  onScrollToRatio,
  onWheelScroll,
}) {
  const { t } = useI18n();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [size, setSize] = useState({ width: 90, height: 320 });
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hoverInfo, setHoverInfo] = useState(null);

  const rawLines = useMemo(
    () => (typeof code === 'string' ? code : '').split('\n'),
    [code]
  );

  const totalLines = rawLines.length;
  const palette = useMemo(() => getMinimapPalette(theme), [theme]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(56, Math.round(entry.contentRect.width));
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
        lineStepPx: 3,
      }),
    [totalLines, viewport?.firstVisibleLine, viewport?.lastVisibleLine, size.height]
  );

  // Render crisp high-DPI minimap with per-token syntax colors, indent guides, shadow & overview ruler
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

    // Base background
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, size.width, size.height);

    const drawPaddingLeft = 8;
    const rulerWidth = 5;
    const drawAreaWidth = Math.max(28, size.width - drawPaddingLeft - rulerWidth - 4);
    const colWidth = drawAreaWidth / 72;
    const blockHeight = Math.max(1.25, Math.min(2.2, layout.scaleY * 0.68));

    // Subtle indent columns (2, 4, 6 spaces)
    ctx.fillStyle = palette.indentGuide;
    for (const indentCol of [2, 4, 8]) {
      const gx = Math.round(drawPaddingLeft + indentCol * colWidth);
      ctx.fillRect(gx, 0, 1, Math.min(size.height, layout.contentHeight));
    }

    // Active cursor line highlight band + gutter accent
    if (activeLine >= 1 && activeLine <= totalLines) {
      const ay = (activeLine - 1) * layout.scaleY;
      ctx.fillStyle = palette.activeLine;
      ctx.fillRect(0, ay, size.width, Math.max(2.5, layout.scaleY));
      ctx.fillStyle = palette.activeAccent;
      ctx.fillRect(0, ay, 2.5, Math.max(2.5, layout.scaleY));
      ctx.fillRect(size.width - rulerWidth, ay, rulerWidth, Math.max(2.5, layout.scaleY));
    }

    // Per-token syntax-colored micro-glyphs
    const stride = totalLines > size.height * 2 ? Math.max(1, Math.floor(totalLines / (size.height * 1.5))) : 1;
    for (let i = 0; i < totalLines; i += stride) {
      const line = rawLines[i];
      if (!line) continue;
      const y = i * layout.scaleY;
      if (y > size.height) break;

      const tokens = tokenizeMinimapLine(line, 72);
      if (!tokens.length) continue;

      for (const tok of tokens) {
        const x = drawPaddingLeft + tok.start * colWidth;
        const w = Math.max(1.4, tok.length * colWidth);
        ctx.fillStyle = palette[tok.tone] || palette.text;
        ctx.fillRect(x, y, w, blockHeight);
      }
    }

    // Diagnostics overview ruler ticks on right edge
    if (Array.isArray(diagnostics) && diagnostics.length > 0) {
      for (const d of diagnostics) {
        const lineIdx = Math.min(Math.max(1, d.line || 1), totalLines) - 1;
        const dy = Math.round(lineIdx * layout.scaleY);
        ctx.fillStyle = d.severity === 'warning' ? palette.warning : palette.error;
        ctx.fillRect(size.width - rulerWidth, dy, rulerWidth, Math.max(2.5, Math.round(layout.scaleY)));
      }
    }

    // Hover indicator line
    if (hoverInfo && hoverInfo.y >= 0 && hoverInfo.y <= size.height) {
      ctx.fillStyle = palette.activeLine;
      ctx.fillRect(0, hoverInfo.y, size.width, 2);
    }

    // Smooth VS Code viewport slider overlay
    ctx.fillStyle = hovered || dragging ? palette.sliderHoverBg : palette.sliderBg;
    ctx.fillRect(0, layout.sliderTop, size.width, layout.sliderHeight);

    ctx.fillStyle = palette.sliderBorder;
    ctx.fillRect(0, layout.sliderTop, size.width, 1);
    ctx.fillRect(0, layout.sliderTop + layout.sliderHeight - 1, size.width, 1);
    ctx.fillRect(0, layout.sliderTop, 2, layout.sliderHeight);

    // Subtle left shadow depth gradient separating editor from minimap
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
    const lineNum = Math.min(
      totalLines,
      Math.max(1, Math.floor(y / Math.max(0.01, layout.scaleY)) + 1)
    );
    const preview = (rawLines[lineNum - 1] || '').trim().slice(0, 40);
    setHoverInfo({ y, lineNum, preview });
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
      className="hidden sm:block w-[74px] md:w-[88px] xl:w-[100px] h-full shrink-0 border-l border-[#e5e5e5]/80 dark:border-[#2b2b2b] select-none cursor-pointer relative overflow-visible"
    >
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
      {(hovered || dragging) && hoverInfo && (
        <div
          dir="ltr"
          style={{ top: `${Math.max(6, Math.min(size.height - 28, hoverInfo.y - 12))}px` }}
          className="pointer-events-none absolute right-full mr-2 z-30 flex items-center gap-1.5 px-2 py-1 rounded-md shadow-lg border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#1e293b]/95 text-[10px] font-mono whitespace-nowrap backdrop-blur-sm"
        >
          <span className="font-bold text-sky-600 dark:text-sky-400">Ln {hoverInfo.lineNum}</span>
          {hoverInfo.preview && (
            <span className="text-slate-600 dark:text-slate-300 max-w-[170px] truncate">
              {hoverInfo.preview}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
