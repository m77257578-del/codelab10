'use client';

import { useRef, useState } from 'react';
import { X, FileJson, Download, Upload, Check, ShieldCheck } from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';

export default function JsonBackupModal({
  open,
  onClose,
  projectName,
  files,
  onImportJsonProject,
  onShowNotice,
}) {
  const { t, dir } = useI18n();
  const fileInputRef = useRef(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleExportJson = () => {
    try {
      const safe = (projectName || 'codelab-project').replace(/[^a-zA-Z0-9_-]/g, '-');
      const payload = {
        version: 1,
        projectName: projectName || 'codelab-project',
        exportedAt: new Date().toISOString(),
        files,
      };
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safe}.codelab.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onShowNotice?.(t('jsonExportedNotice') || 'JSON backup downloaded successfully');
    } catch (err) {
      onShowNotice?.(t('jsonExportError') || 'Could not export JSON backup');
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === 'object' && parsed.files && typeof parsed.files === 'object') {
        onImportJsonProject?.(parsed.files, parsed.projectName || projectName);
        onShowNotice?.(t('jsonImportedNotice') || 'Project restored from JSON successfully');
        onClose();
      } else {
        onShowNotice?.(t('jsonInvalidFormat') || 'Invalid JSON project backup format');
      }
    } catch (err) {
      onShowNotice?.(t('jsonParseError') || 'Could not parse JSON backup file');
    }
    e.target.value = '';
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md h-[100dvh] sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-xl border-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161b22] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1117]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileJson className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('jsonBackupModalTitle')}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {projectName || 'codelab-project'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>{dir === 'ltr' ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 flex-1 min-h-0 overflow-y-auto">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('jsonBackupModalSubtitle')}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 transition-all text-center group"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <Download className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold">{t('downloadJsonBtn')}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 transition-all text-center group"
            >
              <div className="w-10 h-10 rounded-full bg-sky-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <Upload className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold">{t('uploadJsonBtn')}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/60 text-[11px] text-slate-600 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{t('jsonBackupNote') || 'الملف آمن بالكامل ويتم تنزيله محلياً دون إرسال أي بيانات لخوادم خارجية.'}</span>
          </div>
        </div>

        <div className="flex items-center justify-end px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1117]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            {t('cancelBtn')}
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
