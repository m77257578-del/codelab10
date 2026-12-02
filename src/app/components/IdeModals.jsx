'use client';

import { useEffect, useMemo, useState } from 'react';
import { X, FolderGit2, Keyboard, MessageCircle, Search, Download, Archive, FileJson, CheckCircle2, AlertTriangle, ShieldCheck, FileText, ArrowRight, BookmarkPlus, Trash2, RefreshCw, Database, Plus, Pencil } from 'lucide-react';
import { WORKSPACE_TEMPLATES, detectLang, getAllLanguageOptions } from '../lib/workspaces';
import { getOrCreateGuestCreatorId } from '../lib/firebaseService';
import { diagnose } from '../lib/diagnostics';
import { sanitizeProjectName } from '../lib/storage';
import LanguageIcon from './LanguageIcon';
import { useI18n } from '../lib/LocaleContext';

function ModalFrame({ title, onClose, maxWidth = 'max-w-xl', children }) {
  const { locale, t } = useI18n();
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full min-w-0 max-w-full ${maxWidth} max-h-[85dvh] sm:h-auto sm:max-h-[90vh] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('closeAria')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{locale === 'en' ? 'Exit' : 'خروج'}</span>
          </button>
        </div>
        <div className="p-4 sm:p-5 flex-1 min-h-0 overflow-auto">{children}</div>
      </div>
    </div>
  );
}

export function ExportProjectModal({ open, onClose, projectName, onRenameProject, fileCount, onDownloadZip, onDownloadJson, onSaveLocalProject }) {
  const { t } = useI18n();
  const [nameInput, setNameInput] = useState(projectName || 'my-codelab-project');

  useEffect(() => {
    if (open) setNameInput(projectName || 'my-codelab-project');
  }, [open, projectName]);

  if (!open) return null;
  const safe = sanitizeProjectName(nameInput);

  return (
    <ModalFrame title={t('exportModalTitle')} onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            {t('exportFolderLabel')}
          </label>
          <input
            autoFocus
            dir="ltr"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              onRenameProject?.(e.target.value);
            }}
            placeholder="my-awesome-project"
            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{t('includedFilesCount', fileCount)}</span>
            <span className="font-mono" dir="ltr">
              {safe}.zip
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onRenameProject?.(safe);
              onDownloadZip(safe);
              onClose();
            }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Archive className="w-4 h-4 shrink-0" />
              <div className="text-start">
                <div>{t('downloadZipTitle')}</div>
                <div className="text-[11px] font-normal text-sky-100">{t('downloadZipDesc')}</div>
              </div>
            </div>
            <Download className="w-4 h-4 shrink-0" />
          </button>

          {onSaveLocalProject && (
            <button
              type="button"
              onClick={() => {
                onRenameProject?.(safe);
                onSaveLocalProject(safe);
                onClose();
              }}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg border border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-semibold transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <BookmarkPlus className="w-4 h-4 text-violet-500 shrink-0" />
                <div className="text-start">
                  <div>{t('saveLocalModalActionTitle')}</div>
                  <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">{t('saveLocalModalActionDesc')}</div>
                </div>
              </div>
              <Database className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onRenameProject?.(safe);
              onDownloadJson(safe);
              onClose();
            }}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-sky-500 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <FileJson className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{t('downloadJsonLabel')}</span>
            </div>
            <Download className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

const LANG_CATEGORY_IDS = ['all', 'community', 'web', 'systems', 'scripting', 'data', 'ai', 'cloud', 'mobile', 'web3'];

export function LanguagesModal({
  open,
  onClose,
  onCreateLanguageFile,
  customLanguages = [],
  currentUser = null,
  onOpenAddCustomLang,
  onEditCustomLang,
  onDeleteCustomLang,
}) {
  const { t, dict, locale } = useI18n();
  const isEn = locale === 'en';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    if (open) {
      setSearch('');
      setCategory('all');
    }
  }, [open]);

  const allLanguageOptions = useMemo(() => {
    void customLanguages;
    return getAllLanguageOptions();
  }, [customLanguages]);

  const currentCreatorId = currentUser?.uid || getOrCreateGuestCreatorId();

  const categoryCounts = useMemo(() => {
    const counts = { all: allLanguageOptions.length, community: 0 };
    for (const l of allLanguageOptions) {
      if (l.isCustom) counts.community += 1;
      counts[l.category] = (counts[l.category] || 0) + 1;
    }
    return counts;
  }, [allLanguageOptions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allLanguageOptions.filter((l) => {
      if (category === 'community') {
        if (!l.isCustom) return false;
      } else if (category !== 'all' && l.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        l.label.toLowerCase().includes(q) ||
        l.ext.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q) ||
        (l.creatorName && l.creatorName.toLowerCase().includes(q))
      );
    });
  }, [allLanguageOptions, search, category]);

  if (!open) return null;

  return (
    <ModalFrame title={t('languagesModalTitle', allLanguageOptions.length)} onClose={onClose} maxWidth="max-w-3xl">
      <div className="space-y-3 mb-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5 pointer-events-none" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchLangPlaceholder')}
              className="w-full ps-9 pe-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />
          </div>
          {onOpenAddCustomLang && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAddCustomLang();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold whitespace-nowrap shrink-0 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? 'Add New Language' : 'إضافة لغة جديدة للجميع'}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {LANG_CATEGORY_IDS.map((catId) => (
            <button
              key={catId}
              type="button"
              onClick={() => setCategory(catId)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                category === catId
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span>{dict.langCategories[catId]}</span>
              <span className={`text-[10px] font-mono px-1 rounded ${category === catId ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-slate-700/80 text-slate-500 dark:text-slate-400'}`}>
                {categoryCounts[catId] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {filtered.map((lang) => {
          const canManage = Boolean(lang.isCustom && (lang.creatorId === currentCreatorId || currentUser?.isAdmin));
          return (
            <div
              key={lang.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500 dark:hover:border-sky-500 bg-slate-50 dark:bg-slate-900/60 transition-colors min-w-0"
            >
              <button
                type="button"
                onClick={() => {
                  onCreateLanguageFile(lang);
                  onClose();
                }}
                className="flex-1 min-w-0 flex items-center justify-between gap-2 text-start"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <LanguageIcon lang={lang.id} size={20} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate" dir="ltr">
                        {lang.label}
                      </span>
                    </div>
                    {lang.isCustom && (
                      <div className="flex flex-wrap items-center gap-1 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="px-1 py-0.2 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400 font-semibold">
                          {isEn ? 'Community' : 'مجتمع'}
                        </span>
                        {lang.hasDictionary && (
                          <span className="px-1 rounded bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                            {isEn ? 'Dict' : 'قاموس'}
                          </span>
                        )}
                        {lang.hasLevels && (
                          <span className="px-1 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                            {isEn ? `${lang.levels?.length || 0} Lv` : `${lang.levels?.length || 0} مستوى`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0" dir="ltr">
                  .{lang.ext}
                </span>
              </button>

              {canManage && (
                <div className="flex items-center gap-1 shrink-0 border-s border-slate-200 dark:border-slate-800 ps-1.5">
                  {onEditCustomLang && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                        onEditCustomLang(lang);
                      }}
                      title={isEn ? 'Edit language' : 'تعديل اللغة'}
                      className="p-1 rounded hover:bg-sky-500/15 text-slate-400 hover:text-sky-500"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onDeleteCustomLang && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustomLang(lang);
                      }}
                      title={isEn ? 'Delete language' : 'حذف اللغة'}
                      className="p-1 rounded hover:bg-rose-500/15 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ModalFrame>
  );
}

export function TemplatesModal({
  open,
  onClose,
  onLoadTemplate,
  savedProjects = [],
  currentProjectName = 'my-codelab-project',
  currentFiles = {},
  activeFile = '',
  onSaveProjectTemplate,
  onDeleteSavedProject,
}) {
  const { t, dict, locale } = useI18n();
  const [tab, setTab] = useState('saved');
  const [nameInput, setNameInput] = useState(currentProjectName || 'my-codelab-project');
  const [descInput, setDescInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setNameInput(currentProjectName || 'my-codelab-project');
      setDescInput('');
      setConfirmDeleteId(null);
      setTab(savedProjects.length > 0 ? 'saved' : 'builtin');
    }
  }, [open, currentProjectName, savedProjects.length]);

  if (!open) return null;

  const currentFileCount = Object.keys(currentFiles || {}).length;

  const handleSaveNew = async (e) => {
    e.preventDefault();
    if (!onSaveProjectTemplate || currentFileCount === 0) return;
    setSaving(true);
    try {
      await onSaveProjectTemplate({
        name: nameInput.trim() || currentProjectName || 'my-codelab-project',
        description: descInput.trim(),
        entryFile: activeFile,
      });
      setDescInput('');
      setTab('saved');
    } finally {
      setSaving(false);
    }
  };

  const formatTimestamp = (ts) => {
    if (!ts) return '';
    try {
      return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'ar-EG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(ts));
    } catch {
      return '';
    }
  };

  return (
    <ModalFrame title={t('templatesModalTitle')} onClose={onClose} maxWidth="max-w-2xl">
      <div className="space-y-4">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t('templatesModalDesc')}
        </p>

        {/* Save current project locally form */}
        {onSaveProjectTemplate && (
          <form
            onSubmit={handleSaveNew}
            className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3.5 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookmarkPlus className="w-4 h-4 text-violet-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {t('saveCurrentProjectTitle')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('saveCurrentProjectDesc')}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 shrink-0">
                {t('filesBadgeCount', currentFileCount)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t('savedProjectNamePlaceholder')}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-violet-500"
              />
              <input
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder={t('savedProjectDescPlaceholder')}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-violet-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || currentFileCount === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>{t('saveProjectAsTemplateBtn')}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tabs: Saved Local Projects vs Built-in Starter Templates */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'saved'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>{t('templatesSavedTab')}</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${tab === 'saved' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
              {savedProjects.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('builtin')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'builtin'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>{t('templatesBuiltInTab')}</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${tab === 'builtin' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
              {WORKSPACE_TEMPLATES.length}
            </span>
          </button>
        </div>

        {/* Saved User Projects Tab */}
        {tab === 'saved' && (
          <div className="space-y-2.5">
            {savedProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {t('noSavedProjectsYet')}
              </div>
            ) : (
              savedProjects.map((proj) => {
                const count = proj.fileCount || Object.keys(proj.files || {}).length;
                const confirming = confirmDeleteId === proj.id;
                return (
                  <div
                    key={proj.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <BookmarkPlus className="w-4 h-4 text-violet-500 shrink-0" />
                          <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                            {proj.name}
                          </span>
                        </div>
                        {proj.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            {proj.description}
                          </p>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                        {t('filesBadgeCount', count)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1 flex-wrap" dir="ltr">
                        {(proj.extensions || []).slice(0, 6).map((ext) => (
                          <span
                            key={ext}
                            className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[10px]"
                          >
                            .{ext}
                          </span>
                        ))}
                      </div>
                      <span>
                        {t('savedAtLabel')} {formatTimestamp(proj.updatedAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      {onSaveProjectTemplate && (
                        <button
                          type="button"
                          onClick={() =>
                            onSaveProjectTemplate({
                              id: proj.id,
                              name: proj.name,
                              description: proj.description,
                              entryFile: activeFile,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-violet-500 text-slate-700 dark:text-slate-300 text-xs transition-colors"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{t('updateSavedProjectBtn')}</span>
                        </button>
                      )}

                      {onDeleteSavedProject && (
                        confirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteSavedProject(proj);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                            >
                              {t('confirmDeleteYes')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                            >
                              {t('confirmDeleteCancel')}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(proj.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-500/30 hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{t('deleteSavedProjectBtn')}</span>
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onLoadTemplate({ ...proj, isUserProject: true });
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
                      >
                        <ArrowRight className="w-3 h-3" />
                        <span>{t('openSavedProjectBtn')}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Built-in Starter Templates Tab */}
        {tab === 'builtin' && (
          <div className="space-y-2.5">
            {WORKSPACE_TEMPLATES.map((tpl) => {
              const localized = dict.templates?.[tpl.id];
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onLoadTemplate(tpl);
                    onClose();
                  }}
                  className="w-full text-start p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500 dark:hover:border-sky-500 bg-slate-50 dark:bg-slate-900/60 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <FolderGit2 className="w-4 h-4 text-sky-500 shrink-0" />
                      <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {localized?.name || tpl.name}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {t('filesBadgeCount', Object.keys(tpl.files).length)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {localized?.description || tpl.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </ModalFrame>
  );
}

export function ShortcutsModal({ open, onClose }) {
  const { t, dict } = useI18n();
  if (!open) return null;
  return (
    <ModalFrame title={t('shortcutsModalTitle')} onClose={onClose}>
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {dict.shortcutsList.map(([keys, desc]) => (
          <div key={keys} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Keyboard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{desc}</span>
            </div>
            <kbd
              dir="ltr"
              className="px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
            >
              {keys}
            </kbd>
          </div>
        ))}
      </div>
    </ModalFrame>
  );
}

export function DeveloperModal({ open, onClose }) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <ModalFrame title={t('developerModalTitle')} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t('devName')}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-7">{t('devBio')}</p>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-2 gap-y-1">
          {DEV.tech.map((techName, idx) => (
            <span key={techName}>
              {idx > 0 && <span className="me-2 text-slate-400">·</span>}
              <span className="font-mono text-slate-700 dark:text-slate-300">{techName}</span>
            </span>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono" dir="ltr">
            {DEV.phone}
          </span>
          <a
            href={DEV.wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{t('contactWhatsapp')}</span>
          </a>
        </div>
      </div>
    </ModalFrame>
  );
}

export function CodeReviewModal({ open, onClose, files, onSelectFile }) {
  const { locale, t, dict } = useI18n();
  if (!open) return null;

  const allProblems = [];
  let totalLines = 0;

  for (const [path, content] of Object.entries(files)) {
    if (typeof content !== 'string') continue;
    totalLines += content.split('\n').length;
    const lang = detectLang(path);
    const diags = diagnose(content, lang, locale);
    for (const d of diags) {
      allProblems.push({ ...d, file: path });
    }
  }

  const errorCount = allProblems.filter((p) => p.severity === 'error' || !p.severity).length;
  const warningCount = allProblems.filter((p) => p.severity === 'warning').length;
  const fileCount = Object.keys(files).length;

  const score = Math.max(15, Math.min(100, 100 - errorCount * 12 - warningCount * 4));
  const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'D';
  const gradeColor = score >= 80 ? 'text-emerald-500 bg-emerald-500/10' : score >= 60 ? 'text-amber-500 bg-amber-500/10' : 'text-rose-500 bg-rose-500/10';

  return (
    <ModalFrame title={t('codeReviewTitle')} onClose={onClose} maxWidth="max-w-2xl">
      <div className="space-y-5 text-xs sm:text-sm">
        {/* Score & Summary Card */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/85">
          <div className="space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t('projectQualityLabel')}</div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span>{score} / 100</span>
              <span className={`px-2.5 py-0.5 rounded-lg text-sm font-bold ${gradeColor}`}>{grade}</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {errorCount === 0 && warningCount === 0 ? t('excellentCode') : t('issuesFound', errorCount, warningCount)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center font-mono">
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-base font-bold text-sky-600 dark:text-sky-400">{fileCount}</div>
              <div className="text-[10px] text-slate-500">{t('filesStat')}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">{totalLines}</div>
              <div className="text-[10px] text-slate-500">{t('totalLinesStat')}</div>
            </div>
          </div>
        </div>

        {/* Problems / Issues List (VS Code Problems style) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>{t('problemsHeader', allProblems.length)}</span>
            </span>
            <span className="text-xs font-normal text-slate-500">{t('problemsHint')}</span>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-slate-800 rounded-lg p-2 bg-white dark:bg-[#0b1120]">
            {allProblems.length === 0 ? (
              <div className="py-8 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center justify-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                <span>{t('noSyntaxIssues')}</span>
              </div>
            ) : (
              allProblems.map((prob, idx) => (
                <button
                  key={`${prob.file}-${prob.line}-${idx}`}
                  type="button"
                  onClick={() => {
                    onSelectFile?.(prob.file, prob.line);
                    onClose();
                  }}
                  className="w-full text-start group flex items-start justify-between gap-3 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-sky-500 dark:hover:border-sky-500 bg-slate-50 dark:bg-slate-900/60 cursor-pointer transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 font-mono text-xs text-sky-600 dark:text-sky-400">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{prob.file}</span>
                      <span className="text-slate-400">{t('lineLabel', prob.line)}</span>
                    </div>
                    <div className="text-slate-800 dark:text-slate-200 font-medium">{prob.why}</div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono">{t('fixSuggestion', prob.fix)}</div>
                  </div>
                  <ArrowRight className={`w-4 h-4 text-slate-400 group-hover:text-sky-500 shrink-0 self-center ${locale === 'ar' ? 'rotate-180' : ''}`} />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Quality Recommendations */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-500" />
            <span>{t('bestPracticesTitle')}</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside leading-relaxed">
            {dict.bestPractices.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </ModalFrame>
  );
}

export { DependencyGraphModal } from './DependencyGraphModal';
