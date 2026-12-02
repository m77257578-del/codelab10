'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Command as CommandIcon,
  CornerDownLeft,
  FileCode2,
  FolderOpen,
  Palette,
  Play,
  Search,
  Sparkles,
  Terminal,
  Wand2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';
import { detectLang } from '../lib/workspaces';
import LanguageIcon from './LanguageIcon';

const RECENT_COMMANDS_LS_KEY = 'codelab_palette_recent_v1';

function loadRecentCommandIds() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_COMMANDS_LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveRecentCommandId(cmdId) {
  if (typeof window === 'undefined' || !cmdId) return [];
  try {
    const prev = loadRecentCommandIds().filter((id) => id !== cmdId);
    const next = [cmdId, ...prev].slice(0, 6);
    localStorage.setItem(RECENT_COMMANDS_LS_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

function scoreMatch(text = '', query = '') {
  if (!query) return 1;
  const hay = String(text || '').toLowerCase();
  const needle = query.toLowerCase();
  if (!hay) return 0;
  if (hay === needle) return 120;
  if (hay.startsWith(needle)) return 95;
  const idx = hay.indexOf(needle);
  if (idx !== -1) return 75 - Math.min(25, idx);

  // Word-start / token match
  const tokens = needle.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every((tk) => hay.includes(tk))) {
    return 60;
  }

  // Subsequence fuzzy match
  let qi = 0;
  let streak = 0;
  let maxStreak = 0;
  for (let i = 0; i < hay.length && qi < needle.length; i += 1) {
    if (hay[i] === needle[qi]) {
      qi += 1;
      streak += 1;
      if (streak > maxStreak) maxStreak = streak;
    } else {
      streak = 0;
    }
  }
  if (qi === needle.length) {
    return 25 + maxStreak * 3;
  }
  return 0;
}

function getCommandIcon(cmd) {
  const id = String(cmd?.id || '');
  if (id === 'format') return <Wand2 className="w-4 h-4 text-violet-500 shrink-0" />;
  if (id === 'theme') return <Palette className="w-4 h-4 text-amber-500 shrink-0" />;
  if (id === 'run') return <Play className="w-4 h-4 text-emerald-500 shrink-0" />;
  if (id === 'quick-open' || id === 'search-files' || id === 'find') {
    return <FolderOpen className="w-4 h-4 text-sky-500 shrink-0" />;
  }
  if (id.startsWith('plugin-') || id.includes('ai') || id === 'add-custom-lang') {
    return <Sparkles className="w-4 h-4 text-cyan-500 shrink-0" />;
  }
  return <Terminal className="w-4 h-4 text-slate-400 shrink-0" />;
}

export default function CommandPalette({
  open,
  onClose,
  files = {},
  onSelectFile,
  commands = [],
  initialQuery = '',
}) {
  const { dir, locale, t } = useI18n();
  const isEn = locale === 'en';
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('all'); // 'all' | 'commands' | 'files'
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentIds, setRecentIds] = useState([]);
  const inputRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery || '');
      setScope(initialQuery?.startsWith('>') ? 'commands' : 'all');
      setSelectedIndex(0);
      setRecentIds(loadRecentCommandIds());
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open, initialQuery]);

  const effectiveCommandOnly = scope === 'commands' || query.trimStart().startsWith('>');
  const effectiveFilesOnly = scope === 'files' && !query.trimStart().startsWith('>');
  const cleanQuery = query.trimStart().startsWith('>')
    ? query.trimStart().slice(1).trim()
    : query.trim();

  const items = useMemo(() => {
    const fileEntries = Object.keys(files || {});
    const recentOrder = new Map(recentIds.map((id, idx) => [id, idx]));

    let matchedCmds = [];
    if (!effectiveFilesOnly) {
      matchedCmds = (commands || [])
        .map((c) => {
          const keywordsText = Array.isArray(c.keywords)
            ? c.keywords.join(' ')
            : String(c.keywords || '');
          const categoryText = String(c.category || '');
          const labelScore = scoreMatch(c.label, cleanQuery);
          const kwScore = scoreMatch(keywordsText, cleanQuery) * 0.9;
          const catScore = scoreMatch(categoryText, cleanQuery) * 0.6;
          const shortcutScore = scoreMatch(c.shortcut, cleanQuery) * 0.5;
          const bestScore = cleanQuery
            ? Math.max(labelScore, kwScore, catScore, shortcutScore)
            : 1;
          const isRecent = recentOrder.has(c.id);
          return {
            id: `cmd:${c.id}`,
            rawId: c.id,
            kind: 'cmd',
            category: c.category || (isEn ? 'Command' : 'أمر'),
            label: c.label,
            hint: c.shortcut || '',
            icon: getCommandIcon(c),
            isRecent,
            recentRank: isRecent ? recentOrder.get(c.id) : 999,
            score: bestScore + (isRecent && !cleanQuery ? 50 : 0),
            action: c.action,
          };
        })
        .filter((item) => item.score > 0);

      matchedCmds.sort((a, b) => {
        if (!cleanQuery) {
          if (a.isRecent !== b.isRecent) return a.isRecent ? -1 : 1;
          if (a.isRecent && b.isRecent) return a.recentRank - b.recentRank;
          return 0;
        }
        return b.score - a.score;
      });
    }

    let matchedFiles = [];
    if (!effectiveCommandOnly) {
      matchedFiles = fileEntries
        .map((path) => {
          const baseName = path.split('/').pop() || path;
          const bestScore = cleanQuery
            ? Math.max(scoreMatch(baseName, cleanQuery) * 1.1, scoreMatch(path, cleanQuery))
            : 1;
          return {
            id: `file:${path}`,
            kind: 'file',
            path,
            lang: detectLang(path),
            label: path,
            hint: t('openFileHint'),
            score: bestScore,
            action: () => onSelectFile?.(path),
          };
        })
        .filter((item) => item.score > 0);

      if (cleanQuery) {
        matchedFiles.sort((a, b) => b.score - a.score);
      }
    }

    return [...matchedCmds, ...matchedFiles];
  }, [commands, files, cleanQuery, effectiveCommandOnly, effectiveFilesOnly, recentIds, isEn, onSelectFile, t]);

  useEffect(() => {
    if (selectedIndex >= items.length) {
      setSelectedIndex(Math.max(0, items.length - 1));
    }
  }, [items.length, selectedIndex]);

  useEffect(() => {
    const activeEl = itemRefs.current[selectedIndex];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const executeItem = (item) => {
    if (!item) return;
    if (item.kind === 'cmd' && item.rawId) {
      setRecentIds(saveRecentCommandId(item.rawId));
    }
    item.action?.();
    onClose?.();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose?.();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        executeItem(items[selectedIndex]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, items, selectedIndex, onClose]);

  if (!open) return null;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-start justify-center pt-10 px-3 sm:pt-16 sm:px-4 bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Command Palette' : 'لوحة الأوامر السريعة'}
      onClick={onClose}
    >
      <div
        className="w-full min-w-0 max-w-full sm:max-w-xl max-h-[78dvh] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="shrink-0 flex items-center gap-2 px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
          <CommandIcon className="w-4 h-4 text-sky-500 shrink-0" />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              isEn
                ? 'Type a command (e.g. Format Code, Toggle Theme) or file name...'
                : 'ابحث عن أمر (مثل: تنسيق الكود، تبديل الثيم) أو اسم ملف...'
            }
            className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 outline-none placeholder:text-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
                inputRef.current?.focus();
              }}
              aria-label={isEn ? 'Clear search' : 'مسح البحث'}
              className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* Scope Filter Pills */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 text-[11px]">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: isEn ? 'All' : 'الكل' },
              { id: 'commands', label: isEn ? 'Commands (>)' : 'الأوامر (>)' },
              { id: 'files', label: isEn ? 'Files' : 'الملفات' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setScope(tab.id);
                  setSelectedIndex(0);
                  inputRef.current?.focus();
                }}
                className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition-colors ${
                  scope === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono text-slate-400 shrink-0">
            {items.length}
          </span>
        </div>

        {/* Results List */}
        <div className="flex-1 min-h-0 sm:max-h-80 overflow-auto p-1.5 space-y-0.5">
          {items.length ? (
            items.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm text-start transition-colors ${
                    isSelected
                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.kind === 'file' ? (
                      <LanguageIcon lang={item.lang} size={16} />
                    ) : (
                      item.icon || <FileCode2 className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0 flex items-center gap-2">
                      <span
                        className={`truncate ${item.kind === 'file' ? 'font-mono text-xs' : 'font-medium text-xs sm:text-sm'}`}
                        dir={item.kind === 'file' ? 'ltr' : dir}
                      >
                        {item.label}
                      </span>
                      {item.isRecent && !cleanQuery && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-semibold shrink-0">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{isEn ? 'Recent' : 'حديث'}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.kind === 'cmd' && item.category && (
                      <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
                        {item.category}
                      </span>
                    )}
                    {item.hint && (
                      <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {item.hint}
                      </kbd>
                    )}
                    {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-sky-500 shrink-0" />}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center space-y-1">
              <Search className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-xs sm:text-sm text-slate-500">{t('noMatchingResults')}</p>
            </div>
          )}
        </div>

        {/* Keyboard Navigation Footer */}
        <div className="shrink-0 hidden sm:flex items-center justify-between px-3.5 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ {isEn ? 'Navigate' : 'تنقل'}</span>
            <span>↵ {isEn ? 'Run' : 'تنفيذ'}</span>
            <span>&gt; {isEn ? 'Commands only' : 'الأوامر فقط'}</span>
          </div>
          <span className="font-mono">Ctrl+K / Esc</span>
        </div>
      </div>
    </div>
  );
}
