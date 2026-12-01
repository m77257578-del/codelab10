'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import {
  formatColorToken,
  getContrastTextColor,
  hexToHsv,
  hexToRgba,
  hsvToHex,
  parseColorToken,
} from '../lib/colorDecorator';

const CHECKERBOARD_BG =
  'linear-gradient(45deg, rgba(128,128,128,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.22) 75%)';

export default function VsCodeColorPicker({
  colorPickerState,
  onChangeColor,
  onClose,
  isDark = true,
  isEn = false,
}) {
  const [hsv, setHsv] = useState(() => hexToHsv(colorPickerState?.hex || '#000000'));
  const [copied, setCopied] = useState(false);
  const [inputDraft, setInputDraft] = useState('');
  const [editingInput, setEditingInput] = useState(false);

  const satBoxRef = useRef(null);
  const hueBarRef = useRef(null);
  const alphaBarRef = useRef(null);
  const draggingRef = useRef(null);

  const hex = colorPickerState?.hex || '#000000';
  const alpha = typeof colorPickerState?.alpha === 'number' ? colorPickerState.alpha : 1;
  const format = colorPickerState?.format || 'hex';
  const formattedToken = formatColorToken(hex, alpha, format);

  // Sync HSV when a different token instance is opened
  useEffect(() => {
    if (!colorPickerState) return;
    const parsedHsv = hexToHsv(colorPickerState.hex);
    setHsv(parsedHsv);
    setEditingInput(false);
    setInputDraft(formatColorToken(colorPickerState.hex, colorPickerState.alpha, colorPickerState.format));
  }, [colorPickerState?.from, colorPickerState?.rawText]);

  useEffect(() => {
    if (!editingInput && colorPickerState) {
      setInputDraft(formattedToken);
    }
  }, [formattedToken, editingInput, colorPickerState]);

  const applyHsvAndAlpha = useCallback(
    (nextHsv, nextAlpha = alpha, nextFormat = format) => {
      setHsv(nextHsv);
      const nextHex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
      onChangeColor?.({
        hex: nextHex,
        alpha: Math.max(0, Math.min(1, Math.round(nextAlpha * 100) / 100)),
        format: nextFormat,
      });
    },
    [alpha, format, onChangeColor]
  );

  const updateSatFromPointer = useCallback(
    (clientX, clientY) => {
      const box = satBoxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const xRatio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const yRatio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nextS = Math.round(xRatio * 100);
      const nextV = Math.round((1 - yRatio) * 100);
      applyHsvAndAlpha({ h: hsv.h, s: nextS, v: nextV });
    },
    [applyHsvAndAlpha, hsv.h]
  );

  const updateHueFromPointer = useCallback(
    (clientY) => {
      const bar = hueBarRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      if (!rect.height) return;
      const yRatio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nextH = Math.round(yRatio * 360) % 360;
      applyHsvAndAlpha({ h: nextH, s: hsv.s, v: hsv.v });
    },
    [applyHsvAndAlpha, hsv.s, hsv.v]
  );

  const updateAlphaFromPointer = useCallback(
    (clientY) => {
      const bar = alphaBarRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      if (!rect.height) return;
      const yRatio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nextAlpha = Math.round((1 - yRatio) * 100) / 100;
      applyHsvAndAlpha(hsv, nextAlpha);
    },
    [applyHsvAndAlpha, hsv]
  );

  if (!colorPickerState) return null;

  const solidHeaderRgba = formatColorToken(hex, alpha, 'rgb');
  const headerContrastColor = getContrastTextColor(hex, alpha);
  const rgba = hexToRgba(hex) || { r: 0, g: 0, b: 0 };

  const cycleFormat = () => {
    const order = ['hex', 'rgb', 'hsl'];
    const nextFmt = order[(order.indexOf(format) + 1) % order.length];
    onChangeColor?.({ hex, alpha, format: nextFmt });
  };

  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard?.writeText(formattedToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };

  const commitDraftInput = (rawVal) => {
    const parsed = parseColorToken(rawVal);
    if (!parsed) return;
    setHsv(hexToHsv(parsed.hex));
    onChangeColor?.({
      hex: parsed.hex,
      alpha: parsed.alpha,
      format: parsed.format,
    });
  };

  // Safe desktop positioning within viewport for 376x330 widget
  const desktopTop =
    typeof window !== 'undefined'
      ? Math.min(Math.max(12, colorPickerState.top || 100), Math.max(12, window.innerHeight - 340))
      : 100;
  const desktopLeft =
    typeof window !== 'undefined'
      ? Math.min(Math.max(12, colorPickerState.left || 80), Math.max(12, window.innerWidth - 392))
      : 80;

  return (
    <div
      data-testid="vscode-color-picker-backdrop"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onMouseDown={() => onClose?.()}
    >
      <div
        data-testid="vscode-color-picker-widget"
        dir="ltr"
        onMouseDown={(e) => e.stopPropagation()}
        className={`w-full max-w-[360px] flex flex-col rounded-xl border shadow-2xl overflow-hidden select-none animate-in fade-in zoom-in-95 duration-150 ${
          isDark
            ? 'bg-[#252526] border-[#454545] text-[#cccccc]'
            : 'bg-[#f3f3f3] border-[#c8c8c8] text-[#333333]'
        }`}
      >
        {/* VS Code Color Header Bar (clickable to cycle HEX / RGB / HSL) */}
        <div
          className="relative h-10 shrink-0 flex items-center justify-between border-b border-black/25 px-2"
          style={{
            backgroundImage: CHECKERBOARD_BG,
            backgroundSize: '12px 12px',
            backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: solidHeaderRgba }}
          />
          <button
            type="button"
            data-testid="color-picker-header-cycle"
            onClick={cycleFormat}
            title={isEn ? 'Click to switch format (HEX / RGB / HSL)' : 'اضغط لتبديل صيغة اللون (HEX / RGB / HSL)'}
            style={{ color: headerContrastColor }}
            className="relative z-10 flex-1 h-full px-3 flex items-center justify-start gap-2 font-mono text-xs sm:text-[13px] font-semibold tracking-tight hover:bg-black/10 transition-colors text-left"
          >
            <span className="truncate">{formattedToken}</span>
            <span className="text-[10px] opacity-75 uppercase font-normal">({format})</span>
          </button>

          <div className="relative z-10 flex items-center gap-1 pr-2">
            <button
              type="button"
              onClick={handleCopy}
              title={isEn ? 'Copy color' : 'نسخ اللون'}
              style={{ color: headerContrastColor }}
              className="p-1.5 rounded-[2px] hover:bg-black/15 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              data-testid="color-picker-close-btn"
              onClick={() => onClose?.()}
              aria-label={isEn ? 'Close color picker' : 'خروج'}
              style={{ color: headerContrastColor }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[2px] hover:bg-black/15 transition-colors text-xs font-medium"
            >
              <X className="w-3.5 h-3.5" />
              <span className="sm:hidden">{isEn ? 'Exit' : 'خروج'}</span>
            </button>
          </div>
        </div>

        {/* VS Code Wide Saturation/Brightness Canvas + Vertical Hue & Alpha Spectrum Bars */}
        <div className="flex-1 sm:flex-none p-3 flex items-stretch gap-2.5 min-h-0">
          {/* Wide 2D Saturation / Value Canvas */}
          <div
            ref={satBoxRef}
            data-testid="color-picker-saturation-area"
            onPointerDown={(e) => {
              e.preventDefault();
              draggingRef.current = 'sat';
              e.currentTarget.setPointerCapture?.(e.pointerId);
              updateSatFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current !== 'sat') return;
              updateSatFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === 'sat') {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }
            }}
            style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
            className="relative flex-1 min-h-[220px] sm:h-[208px] sm:min-h-0 rounded-[2px] border border-black/35 dark:border-white/15 cursor-crosshair touch-none overflow-hidden"
          >
            {/* White -> Transparent horizontal saturation gradient */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(to right, #ffffff, rgba(255,255,255,0))' }}
            />
            {/* Black -> Transparent vertical value/brightness gradient */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(to top, #000000, rgba(0,0,0,0))' }}
            />
            {/* Reticle cursor */}
            <div
              style={{
                left: `${hsv.s}%`,
                top: `${100 - hsv.v}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute w-3 h-3 rounded-full border-[1.5px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.8)] pointer-events-none"
            />
          </div>

          {/* Vertical Hue Spectrum Strip */}
          <div
            ref={hueBarRef}
            data-testid="color-picker-hue-bar"
            onPointerDown={(e) => {
              e.preventDefault();
              draggingRef.current = 'hue';
              e.currentTarget.setPointerCapture?.(e.pointerId);
              updateHueFromPointer(e.clientY);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current !== 'hue') return;
              updateHueFromPointer(e.clientY);
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === 'hue') {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }
            }}
            style={{
              background:
                'linear-gradient(to bottom, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
            }}
            className="relative w-6 sm:w-[20px] min-h-[220px] sm:h-[208px] sm:min-h-0 rounded-[2px] border border-black/35 dark:border-white/15 cursor-ns-resize touch-none shrink-0"
          >
            <div
              style={{ top: `${(hsv.h / 360) * 100}%`, transform: 'translateY(-50%)' }}
              className="absolute inset-x-[-2px] h-[4px] bg-white border border-black/70 pointer-events-none"
            />
          </div>

          {/* Vertical Opacity / Alpha Strip */}
          <div
            ref={alphaBarRef}
            data-testid="color-picker-alpha-bar"
            onPointerDown={(e) => {
              e.preventDefault();
              draggingRef.current = 'alpha';
              e.currentTarget.setPointerCapture?.(e.pointerId);
              updateAlphaFromPointer(e.clientY);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current !== 'alpha') return;
              updateAlphaFromPointer(e.clientY);
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === 'alpha') {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }
            }}
            style={{
              backgroundImage: CHECKERBOARD_BG,
              backgroundSize: '10px 10px',
              backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0',
            }}
            className="relative w-6 sm:w-[20px] min-h-[220px] sm:h-[208px] sm:min-h-0 rounded-[2px] border border-black/35 dark:border-white/15 cursor-ns-resize touch-none overflow-hidden shrink-0"
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `linear-gradient(to bottom, ${hex}, rgba(0,0,0,0))`,
              }}
            />
            <div
              style={{ top: `${(1 - alpha) * 100}%`, transform: 'translateY(-50%)' }}
              className="absolute inset-x-[-2px] h-[4px] bg-white border border-black/70 pointer-events-none"
            />
          </div>
        </div>

        {/* VS Code Precision Footer: Direct Token Input, Format Switcher & Channel Readout */}
        <div
          className={`shrink-0 px-3 pb-3 pt-2 border-t space-y-2 ${
            isDark ? 'border-[#333333] bg-[#1e1e1e]/60' : 'border-[#dddddd] bg-white/70'
          }`}
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              data-testid="color-picker-hex-input"
              value={editingInput ? inputDraft : formattedToken}
              onFocus={() => {
                setEditingInput(true);
                setInputDraft(formattedToken);
              }}
              onChange={(e) => {
                setInputDraft(e.target.value);
                commitDraftInput(e.target.value);
              }}
              onBlur={() => setEditingInput(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  commitDraftInput(inputDraft);
                  setEditingInput(false);
                } else if (e.key === 'Escape') {
                  onClose?.();
                }
              }}
              aria-label={isEn ? 'Color value' : 'قيمة اللون'}
              className={`flex-1 min-w-0 px-2 py-1 rounded-[2px] border font-mono text-xs focus:outline-none focus:border-[#007acc] ${
                isDark
                  ? 'bg-[#3c3c3c] border-[#3c3c3c] text-[#cccccc]'
                  : 'bg-white border-[#cecece] text-[#1e1e1e]'
              }`}
            />
            <div className="flex items-center rounded-[2px] overflow-hidden border border-[#3c3c3c]/60 shrink-0">
              {['hex', 'rgb', 'hsl'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onChangeColor?.({ hex, alpha, format: fmt })}
                  className={`px-2 py-1 text-[10px] font-mono font-semibold uppercase transition-colors ${
                    format === fmt
                      ? 'bg-[#007acc] text-white'
                      : isDark
                        ? 'bg-[#2d2d2d] text-[#bbbbbb] hover:bg-[#383838]'
                        : 'bg-[#e8e8e8] text-[#444444] hover:bg-[#dcdcdc]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid grid-cols-4 gap-1.5 font-mono text-[10px] ${
              isDark ? 'text-[#9d9d9d]' : 'text-[#555555]'
            }`}
          >
            <div className={`px-1.5 py-0.5 rounded-[2px] flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>R</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{rgba.r}</span>
            </div>
            <div className={`px-1.5 py-0.5 rounded-[2px] flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>G</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{rgba.g}</span>
            </div>
            <div className={`px-1.5 py-0.5 rounded-[2px] flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>B</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{rgba.b}</span>
            </div>
            <div className={`px-1.5 py-0.5 rounded-[2px] flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>A</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{Math.round(alpha * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
