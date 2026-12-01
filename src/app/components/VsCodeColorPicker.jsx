'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import {
  formatColorToken,
  getContrastTextColor,
  hexToHsv,
  hexToRgba,
  hslToRgb,
  hsvToHex,
  parseColorToken,
  rgbToHex,
  rgbToHsl,
} from '../lib/colorDecorator';

const CHECKERBOARD_BG =
  'linear-gradient(45deg, rgba(128,128,128,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.22) 75%)';

const QUICK_SWATCHES = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#0ea5e9',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#ffffff',
  '#0f172a',
];

const SHADE_LIGHTNESS_STEPS = [94, 84, 72, 60, 50, 40, 30, 20, 12];

export default function VsCodeColorPicker({
  colorPickerState,
  onChangeColor,
  onClose,
  isDark = true,
  isEn = false,
}) {
  const [hsv, setHsv] = useState(() => hexToHsv(colorPickerState?.hex || '#000000'));
  const [localAlpha, setLocalAlpha] = useState(() =>
    typeof colorPickerState?.alpha === 'number' ? colorPickerState.alpha : 1
  );
  const [localFormat, setLocalFormat] = useState(() => colorPickerState?.format || 'hex');
  const [copied, setCopied] = useState(false);
  const [inputDraft, setInputDraft] = useState('');
  const [editingInput, setEditingInput] = useState(false);

  const satBoxRef = useRef(null);
  const hueBarRef = useRef(null);
  const alphaBarRef = useRef(null);
  const draggingRef = useRef(null);
  const hsvRef = useRef(hsv);
  const alphaRef = useRef(localAlpha);
  const formatRef = useRef(localFormat);
  const syncTimerRef = useRef(null);
  const pendingPayloadRef = useRef(null);
  const onChangeColorRef = useRef(onChangeColor);
  onChangeColorRef.current = onChangeColor;

  hsvRef.current = hsv;
  alphaRef.current = localAlpha;
  formatRef.current = localFormat;

  const sessionKey = colorPickerState
    ? `${colorPickerState.openSeq || colorPickerState.from || 0}`
    : '';

  // Sync local state ONLY when opening a different color token (never while dragging!)
  useEffect(() => {
    if (!colorPickerState) return;
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    pendingPayloadRef.current = null;
    const parsedHsv = hexToHsv(colorPickerState.hex);
    const nextAlpha = typeof colorPickerState.alpha === 'number' ? colorPickerState.alpha : 1;
    const nextFormat = colorPickerState.format || 'hex';
    setHsv(parsedHsv);
    setLocalAlpha(nextAlpha);
    setLocalFormat(nextFormat);
    hsvRef.current = parsedHsv;
    alphaRef.current = nextAlpha;
    formatRef.current = nextFormat;
    setEditingInput(false);
    setInputDraft(formatColorToken(colorPickerState.hex, nextAlpha, nextFormat));
  }, [sessionKey]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  const hex = useMemo(() => hsvToHex(hsv.h, hsv.s, hsv.v), [hsv.h, hsv.s, hsv.v]);
  const formattedToken = useMemo(
    () => formatColorToken(hex, localAlpha, localFormat),
    [hex, localAlpha, localFormat]
  );

  useEffect(() => {
    if (!editingInput && colorPickerState) {
      setInputDraft(formattedToken);
    }
  }, [formattedToken, editingInput, colorPickerState]);

  const flushPendingToEditor = useCallback(() => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    if (pendingPayloadRef.current) {
      const payload = pendingPayloadRef.current;
      pendingPayloadRef.current = null;
      onChangeColorRef.current?.(payload);
    }
  }, []);

  const scheduleEditorSync = useCallback((payload, immediate = false) => {
    pendingPayloadRef.current = payload;
    if (immediate) {
      flushPendingToEditor();
      return;
    }
    if (!syncTimerRef.current) {
      syncTimerRef.current = setTimeout(() => {
        syncTimerRef.current = null;
        if (pendingPayloadRef.current) {
          const p = pendingPayloadRef.current;
          pendingPayloadRef.current = null;
          onChangeColorRef.current?.(p);
        }
      }, 75);
    }
  }, [flushPendingToEditor]);

  const applyHsvAndAlpha = useCallback(
    (nextHsv, nextAlpha = alphaRef.current, nextFormat = formatRef.current, immediate = false) => {
      const clampedAlpha = Math.max(0, Math.min(1, Math.round(nextAlpha * 100) / 100));
      setHsv(nextHsv);
      setLocalAlpha(clampedAlpha);
      setLocalFormat(nextFormat);
      hsvRef.current = nextHsv;
      alphaRef.current = clampedAlpha;
      formatRef.current = nextFormat;

      const nextHex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
      scheduleEditorSync(
        {
          hex: nextHex,
          alpha: clampedAlpha,
          format: nextFormat,
        },
        immediate
      );
    },
    [scheduleEditorSync]
  );

  const updateSatFromPointer = useCallback(
    (clientX, clientY, immediate = false) => {
      const box = satBoxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const xRatio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const yRatio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nextS = Math.round(xRatio * 100);
      const nextV = Math.round((1 - yRatio) * 100);
      applyHsvAndAlpha({ h: hsvRef.current.h, s: nextS, v: nextV }, alphaRef.current, formatRef.current, immediate);
    },
    [applyHsvAndAlpha]
  );

  const updateHueFromPointer = useCallback(
    (clientY, immediate = false) => {
      const bar = hueBarRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      if (!rect.height) return;
      const yRatio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nextH = Math.round(yRatio * 359);
      applyHsvAndAlpha({ h: nextH, s: hsvRef.current.s, v: hsvRef.current.v }, alphaRef.current, formatRef.current, immediate);
    },
    [applyHsvAndAlpha]
  );

  const updateAlphaFromPointer = useCallback(
    (clientY, immediate = false) => {
      const bar = alphaBarRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      if (!rect.height) return;
      const yRatio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nextAlpha = Math.round((1 - yRatio) * 100) / 100;
      applyHsvAndAlpha(hsvRef.current, nextAlpha, formatRef.current, immediate);
    },
    [applyHsvAndAlpha]
  );

  const shadePalette = useMemo(() => {
    const rgba = hexToRgba(hex) || { r: 14, g: 165, b: 233 };
    const hsl = rgbToHsl(rgba.r, rgba.g, rgba.b);
    const activeHue = hsv.s > 2 ? hsv.h : hsl.h;
    const activeSat = hsv.s <= 4 ? 75 : Math.max(35, hsl.s);
    return SHADE_LIGHTNESS_STEPS.map((lightness) => {
      const rgb = hslToRgb(activeHue, activeSat, lightness);
      return rgbToHex(rgb.r, rgb.g, rgb.b);
    });
  }, [hex, hsv.h, hsv.s]);

  if (!colorPickerState) return null;

  const solidHeaderRgba = formatColorToken(hex, localAlpha, 'rgb');
  const headerContrastColor = getContrastTextColor(hex, localAlpha);
  const rgba = hexToRgba(hex) || { r: 0, g: 0, b: 0 };

  const cycleFormat = () => {
    const order = ['hex', 'rgb', 'hsl'];
    const nextFmt = order[(order.indexOf(localFormat) + 1) % order.length];
    applyHsvAndAlpha(hsvRef.current, alphaRef.current, nextFmt, true);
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
    const nextHsv = hexToHsv(parsed.hex);
    applyHsvAndAlpha(nextHsv, parsed.alpha, parsed.format, true);
  };

  const handleSelectSwatchHex = (swatchHex) => {
    const nextHsv = hexToHsv(swatchHex);
    applyHsvAndAlpha(nextHsv, alphaRef.current, formatRef.current, true);
  };

  return (
    <div
      data-testid="vscode-color-picker-backdrop"
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 sm:p-4"
      onMouseDown={() => {
        flushPendingToEditor();
        onClose?.();
      }}
    >
      <div
        data-testid="vscode-color-picker-widget"
        dir="ltr"
        onMouseDown={(e) => e.stopPropagation()}
        className={`w-full max-w-[372px] flex flex-col rounded-xl border shadow-2xl overflow-hidden select-none ${
          isDark
            ? 'bg-[#252526] border-[#454545] text-[#cccccc]'
            : 'bg-[#f3f3f3] border-[#c8c8c8] text-[#333333]'
        }`}
      >
        {/* Color Header Bar (clickable to cycle HEX / RGB / HSL) */}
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
            <span className="text-[10px] opacity-75 uppercase font-normal">({localFormat})</span>
          </button>

          <div className="relative z-10 flex items-center gap-1 pr-1">
            <button
              type="button"
              onClick={handleCopy}
              title={isEn ? 'Copy color' : 'نسخ اللون'}
              style={{ color: headerContrastColor }}
              className="p-1.5 rounded hover:bg-black/15 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              data-testid="color-picker-close-btn"
              onClick={() => {
                flushPendingToEditor();
                onClose?.();
              }}
              aria-label={isEn ? 'Close color picker' : 'خروج'}
              style={{ color: headerContrastColor }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-black/15 transition-colors text-xs font-medium"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2D Saturation/Brightness Canvas + Vertical Hue & Alpha Bars */}
        <div className="p-3 flex items-stretch gap-2.5">
          {/* 2D Saturation / Brightness Box */}
          <div
            ref={satBoxRef}
            data-testid="color-picker-saturation-area"
            onPointerDown={(e) => {
              e.preventDefault();
              draggingRef.current = 'sat';
              e.currentTarget.setPointerCapture?.(e.pointerId);
              updateSatFromPointer(e.clientX, e.clientY, false);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current !== 'sat') return;
              updateSatFromPointer(e.clientX, e.clientY, false);
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === 'sat') {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture?.(e.pointerId);
                flushPendingToEditor();
              }
            }}
            onPointerCancel={() => {
              draggingRef.current = null;
              flushPendingToEditor();
            }}
            style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
            className="relative flex-1 h-[196px] rounded-[4px] border border-black/35 dark:border-white/15 cursor-crosshair touch-none overflow-hidden"
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(to right, #ffffff, rgba(255,255,255,0))' }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(to top, #000000, rgba(0,0,0,0))' }}
            />
            <div
              style={{
                left: `${hsv.s}%`,
                top: `${100 - hsv.v}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute w-3.5 h-3.5 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.85)] pointer-events-none"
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
              updateHueFromPointer(e.clientY, false);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current !== 'hue') return;
              updateHueFromPointer(e.clientY, false);
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === 'hue') {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture?.(e.pointerId);
                flushPendingToEditor();
              }
            }}
            onPointerCancel={() => {
              draggingRef.current = null;
              flushPendingToEditor();
            }}
            style={{
              background:
                'linear-gradient(to bottom, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
            }}
            className="relative w-6 h-[196px] rounded-[4px] border border-black/35 dark:border-white/15 cursor-ns-resize touch-none shrink-0"
          >
            <div
              style={{ top: `${(hsv.h / 360) * 100}%`, transform: 'translateY(-50%)' }}
              className="absolute inset-x-[-3px] h-[6px] rounded-full bg-white border border-black/75 shadow pointer-events-none"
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
              updateAlphaFromPointer(e.clientY, false);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current !== 'alpha') return;
              updateAlphaFromPointer(e.clientY, false);
            }}
            onPointerUp={(e) => {
              if (draggingRef.current === 'alpha') {
                draggingRef.current = null;
                e.currentTarget.releasePointerCapture?.(e.pointerId);
                flushPendingToEditor();
              }
            }}
            onPointerCancel={() => {
              draggingRef.current = null;
              flushPendingToEditor();
            }}
            style={{
              backgroundImage: CHECKERBOARD_BG,
              backgroundSize: '10px 10px',
              backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0',
            }}
            className="relative w-6 h-[196px] rounded-[4px] border border-black/35 dark:border-white/15 cursor-ns-resize touch-none overflow-hidden shrink-0"
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `linear-gradient(to bottom, ${hex}, rgba(0,0,0,0))`,
              }}
            />
            <div
              style={{ top: `${(1 - localAlpha) * 100}%`, transform: 'translateY(-50%)' }}
              className="absolute inset-x-[-3px] h-[6px] rounded-full bg-white border border-black/75 shadow pointer-events-none"
            />
          </div>
        </div>

        {/* Instant Color Shades Strip (Light -> Dark) + Quick Color Presets */}
        <div
          className={`px-3 pb-2.5 space-y-2 border-t pt-2.5 ${
            isDark ? 'border-[#333333] bg-[#1e1e1e]/40' : 'border-[#dddddd] bg-white/50'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-medium opacity-75">
              <span>{isEn ? 'Color Shades (1-Click)' : 'درجات اللون (اختر بضغطة واحدة)'}</span>
              <span className="font-mono">{hex.toUpperCase()}</span>
            </div>
            <div className="grid grid-cols-9 gap-1">
              {shadePalette.map((shadeHex) => {
                const isActiveShade = shadeHex.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={shadeHex}
                    type="button"
                    onClick={() => handleSelectSwatchHex(shadeHex)}
                    title={shadeHex}
                    style={{ backgroundColor: shadeHex }}
                    className={`h-6 rounded-[4px] border transition-transform hover:scale-105 ${
                      isActiveShade
                        ? 'ring-2 ring-[#007acc] border-white scale-105'
                        : 'border-black/25 dark:border-white/20'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] font-medium opacity-75">
              {isEn ? 'Quick Palette' : 'ألوان سريعة'}
            </div>
            <div className="grid grid-cols-12 gap-1">
              {QUICK_SWATCHES.map((preset) => {
                const isActivePreset = preset.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectSwatchHex(preset)}
                    title={preset}
                    style={{ backgroundColor: preset }}
                    className={`h-5 rounded-[3px] border transition-transform hover:scale-110 ${
                      isActivePreset
                        ? 'ring-2 ring-[#007acc] border-white'
                        : 'border-black/25 dark:border-white/20'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer: Direct Token Input, Format Switcher & Channel Readout */}
        <div
          className={`shrink-0 px-3 pb-3 pt-2 border-t space-y-2 ${
            isDark ? 'border-[#333333] bg-[#1e1e1e]/70' : 'border-[#dddddd] bg-white/80'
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
                  flushPendingToEditor();
                  onClose?.();
                }
              }}
              aria-label={isEn ? 'Color value' : 'قيمة اللون'}
              className={`flex-1 min-w-0 px-2 py-1 rounded border font-mono text-xs focus:outline-none focus:border-[#007acc] ${
                isDark
                  ? 'bg-[#3c3c3c] border-[#3c3c3c] text-[#cccccc]'
                  : 'bg-white border-[#cecece] text-[#1e1e1e]'
              }`}
            />
            <div className="flex items-center rounded overflow-hidden border border-[#3c3c3c]/60 shrink-0">
              {['hex', 'rgb', 'hsl'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => applyHsvAndAlpha(hsvRef.current, alphaRef.current, fmt, true)}
                  className={`px-2 py-1 text-[10px] font-mono font-semibold uppercase transition-colors ${
                    localFormat === fmt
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
            <div className={`px-1.5 py-0.5 rounded flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>R</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{rgba.r}</span>
            </div>
            <div className={`px-1.5 py-0.5 rounded flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>G</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{rgba.g}</span>
            </div>
            <div className={`px-1.5 py-0.5 rounded flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>B</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{rgba.b}</span>
            </div>
            <div className={`px-1.5 py-0.5 rounded flex justify-between ${isDark ? 'bg-[#2d2d2d]' : 'bg-[#eaeaea]'}`}>
              <span>A</span>
              <span className={isDark ? 'text-[#e2e2e2]' : 'text-[#111111]'}>{Math.round(localAlpha * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
