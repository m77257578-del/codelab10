'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  GraduationCap,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';
import { isBuiltInLanguageId, setCustomLanguagesRegistry } from '../lib/workspaces';
import {
  deleteCustomLanguage,
  loadCachedCustomLanguages,
  saveCustomLanguage,
} from '../lib/firebaseService';

const BADGE_COLORS = [
  '#0ea5e9',
  '#10b981',
  '#8b5cf6',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#06b6d4',
  '#6366f1',
];

const SYNTAX_FAMILIES = [
  { id: 'js', label: 'JavaScript / C-Style' },
  { id: 'python', label: 'Python-Style' },
  { id: 'cpp', label: 'C / C++' },
  { id: 'html', label: 'HTML / Markup' },
  { id: 'css', label: 'CSS / Styles' },
  { id: 'sql', label: 'SQL / Query' },
  { id: 'rust', label: 'Rust' },
  { id: 'go', label: 'Go' },
  { id: 'yaml', label: 'YAML / Config' },
  { id: 'none', label: 'Plain Text' },
];

const RUN_MODES = [
  { id: 'none', ar: 'محرر ومرجع فقط', en: 'Editor & Reference Only' },
  { id: 'js', ar: 'تشغيل بمحرك JavaScript', en: 'Run via JavaScript Engine' },
  { id: 'python', ar: 'تشغيل بمحرك Python', en: 'Run via Python Engine' },
  { id: 'web', ar: 'معاينة ويب مباشرة (HTML)', en: 'Live Web Preview (HTML)' },
];

const CATEGORIES = ['scripting', 'web', 'systems', 'data', 'ai', 'cloud', 'mobile', 'web3'];

function makeEmptyFunction() {
  return { name: '', signature: '', desc: '', example: '' };
}

function makeEmptyExample() {
  return { title: '', level: 'مثال أساسي', code: '' };
}

function makeEmptyMcq() {
  return { question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' };
}

function makeEmptyTf() {
  return { statement: '', correctAnswer: true, explanation: '' };
}

function makeEmptyLevel(idx = 1) {
  return {
    title: `المستوى ${idx}`,
    syntaxTag: '',
    explanation: '',
    task: '',
    hint: '',
    starterCode: '',
    solution: '',
    checksKeywordsText: '',
    mcq: [],
    tf: [],
  };
}

function slugifyLangId(text = '') {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

export default function AddCustomLanguageModal({
  open,
  onClose,
  initialLang = null,
  currentUser = null,
  onSaved,
  onDeleted,
}) {
  const { locale, dir, dict } = useI18n();
  const isEn = locale === 'en';
  const isEditing = Boolean(initialLang?.id);

  const [tab, setTab] = useState('basic');
  const [label, setLabel] = useState('');
  const [langId, setLangId] = useState('');
  const [idTouched, setIdTouched] = useState(false);
  const [ext, setExt] = useState('');
  const [category, setCategory] = useState('scripting');
  const [badge, setBadge] = useState('');
  const [badgeColor, setBadgeColor] = useState('#0ea5e9');
  const [syntaxFamily, setSyntaxFamily] = useState('js');
  const [runMode, setRunMode] = useState('none');
  const [creatorName, setCreatorName] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [starter, setStarter] = useState('');

  // Optional Dictionary
  const [hasDictionary, setHasDictionary] = useState(false);
  const [dictOverview, setDictOverview] = useState('');
  const [dictNotes, setDictNotes] = useState('');
  const [dictKeywordsText, setDictKeywordsText] = useState('');
  const [dictFunctions, setDictFunctions] = useState([makeEmptyFunction()]);
  const [dictExamples, setDictExamples] = useState([makeEmptyExample()]);

  // Optional Levels
  const [hasLevels, setHasLevels] = useState(false);
  const [levelsList, setLevelsList] = useState([makeEmptyLevel(1)]);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setTab('basic');
    setErrorMsg('');
    setConfirmDelete(false);
    setSaving(false);
    setDeleting(false);

    if (initialLang?.id) {
      setLabel(initialLang.label || '');
      setLangId(initialLang.id || '');
      setIdTouched(true);
      setExt(initialLang.ext || '');
      setCategory(initialLang.category || 'scripting');
      setBadge(initialLang.badge || '');
      setBadgeColor(initialLang.badgeColor || '#0ea5e9');
      setSyntaxFamily(initialLang.syntaxFamily || 'js');
      setRunMode(initialLang.runMode || 'none');
      setCreatorName(initialLang.creatorName || currentUser?.displayName || '');
      setDescriptionAr(initialLang.descriptionAr || '');
      setDescriptionEn(initialLang.descriptionEn || '');
      setStarter(initialLang.starter || '');

      const d = initialLang.dictionary || null;
      setHasDictionary(Boolean(initialLang.hasDictionary && d));
      setDictOverview(d?.overview || '');
      setDictNotes(d?.notes || '');
      setDictKeywordsText(Array.isArray(d?.keywords) ? d.keywords.join(', ') : '');
      setDictFunctions(
        Array.isArray(d?.functions) && d.functions.length
          ? d.functions.map((f) => ({
              name: f.name || '',
              signature: f.signature || '',
              desc: f.desc || '',
              example: f.example || '',
            }))
          : [makeEmptyFunction()]
      );
      setDictExamples(
        Array.isArray(d?.examples) && d.examples.length
          ? d.examples.map((ex) => ({
              title: ex.title || '',
              level: ex.level || '',
              code: ex.code || '',
            }))
          : [makeEmptyExample()]
      );

      const lvs = Array.isArray(initialLang.levels) ? initialLang.levels : [];
      setHasLevels(Boolean(initialLang.hasLevels && lvs.length));
      setLevelsList(
        lvs.length
          ? lvs.map((lv, idx) => ({
              title: lv.title || `المستوى ${idx + 1}`,
              syntaxTag: lv.syntaxTag || '',
              explanation: lv.explanation || '',
              task: lv.task || '',
              hint: lv.hint || '',
              starterCode: lv.starterCode || '',
              solution: lv.solution || '',
              checksKeywordsText: Array.isArray(lv.checksKeywords) ? lv.checksKeywords.join(', ') : '',
              mcq: Array.isArray(lv.mcq)
                ? lv.mcq.map((q) => ({
                    question: q.question || '',
                    options: Array.isArray(q.options) && q.options.length >= 2 ? [...q.options] : ['', '', '', ''],
                    correctIndex: Number(q.correctIndex) || 0,
                    explanation: q.explanation || '',
                  }))
                : [],
              tf: Array.isArray(lv.tf)
                ? lv.tf.map((q) => ({
                    statement: q.statement || '',
                    correctAnswer: Boolean(q.correctAnswer),
                    explanation: q.explanation || '',
                  }))
                : [],
            }))
          : [makeEmptyLevel(1)]
      );
    } else {
      setLabel('');
      setLangId('');
      setIdTouched(false);
      setExt('');
      setCategory('scripting');
      setBadge('');
      setBadgeColor('#0ea5e9');
      setSyntaxFamily('js');
      setRunMode('none');
      setCreatorName(currentUser?.displayName || '');
      setDescriptionAr('');
      setDescriptionEn('');
      setStarter('');
      setHasDictionary(false);
      setDictOverview('');
      setDictNotes('');
      setDictKeywordsText('');
      setDictFunctions([makeEmptyFunction()]);
      setDictExamples([makeEmptyExample()]);
      setHasLevels(false);
      setLevelsList([makeEmptyLevel(1)]);
    }
  }, [open, initialLang, currentUser?.displayName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const effectiveId = useMemo(() => {
    if (isEditing) return initialLang.id;
    const candidate = slugifyLangId(langId || label);
    return candidate;
  }, [isEditing, initialLang?.id, langId, label]);

  const handleLabelChange = (val) => {
    setLabel(val);
    if (!isEditing && !idTouched) {
      const slug = slugifyLangId(val);
      setLangId(slug);
      if (!ext && slug) setExt(slug.slice(0, 6));
      if (!badge && slug) setBadge(slug.slice(0, 3).toUpperCase());
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault?.();
    setErrorMsg('');

    const cleanLabel = label.trim();
    if (!cleanLabel) {
      setTab('basic');
      setErrorMsg(isEn ? 'Please enter a language name.' : 'يرجى كتابة اسم اللغة.');
      return;
    }
    if (!effectiveId || !/^[a-z0-9_-]{2,64}$/.test(effectiveId)) {
      setTab('basic');
      setErrorMsg(
        isEn
          ? 'Language ID must use English letters/numbers (at least 2 chars).'
          : 'معرّف اللغة يجب أن يحتوي على حروف إنجليزية أو أرقام (حرفين على الأقل).'
      );
      return;
    }
    if (!isEditing && isBuiltInLanguageId(effectiveId)) {
      setTab('basic');
      setErrorMsg(
        isEn
          ? 'This ID belongs to a built-in language. Choose a unique ID for your new language.'
          : 'هذا المعرّف محجوز للغة أساسية، اختر معرّفاً مختلفاً للغتك الجديدة.'
      );
      return;
    }
    const cleanExt = ext.trim().replace(/^\.+/, '').toLowerCase();
    if (!cleanExt || !/^[a-z0-9._-]{1,16}$/.test(cleanExt)) {
      setTab('basic');
      setErrorMsg(
        isEn
          ? 'Please enter a valid file extension (e.g. nv or mylang).'
          : 'يرجى إدخال امتداد ملف صحيح بالإنجليزية (مثل: nv أو mylang).'
      );
      return;
    }

    const keywords = dictKeywordsText
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const dictionaryPayload = hasDictionary
      ? {
          overview: dictOverview.trim(),
          notes: dictNotes.trim(),
          keywords,
          functions: dictFunctions.filter((f) => f.name.trim() || f.desc.trim() || f.example.trim()),
          examples: dictExamples.filter((ex) => ex.title.trim() || ex.code.trim()),
        }
      : null;

    const levelsPayload = hasLevels
      ? levelsList
          .map((lv) => ({
            title: lv.title.trim(),
            syntaxTag: lv.syntaxTag.trim(),
            explanation: lv.explanation.trim(),
            task: lv.task.trim(),
            hint: lv.hint.trim(),
            starterCode: lv.starterCode,
            solution: lv.solution,
            checksKeywords: String(lv.checksKeywordsText || '')
              .split(/[,،\n]+/)
              .map((s) => s.trim())
              .filter(Boolean),
            mcq: (lv.mcq || [])
              .filter((q) => q.question.trim() && q.options.filter((o) => o.trim()).length >= 2)
              .map((q) => ({
                question: q.question.trim(),
                options: q.options.map((o) => o.trim()).filter(Boolean),
                correctIndex: Number(q.correctIndex) || 0,
                explanation: q.explanation.trim(),
              })),
            tf: (lv.tf || [])
              .filter((q) => q.statement.trim())
              .map((q) => ({
                statement: q.statement.trim(),
                correctAnswer: Boolean(q.correctAnswer),
                explanation: q.explanation.trim(),
              })),
          }))
          .filter((lv) => lv.title || lv.task || lv.solution || lv.mcq.length || lv.tf.length)
      : [];

    setSaving(true);
    try {
      const saved = await saveCustomLanguage(
        {
          id: effectiveId,
          label: cleanLabel,
          ext: cleanExt,
          category,
          badge: (badge.trim() || cleanExt.slice(0, 3)).toUpperCase(),
          badgeColor,
          syntaxFamily,
          runMode,
          starter,
          descriptionAr: descriptionAr.trim(),
          descriptionEn: descriptionEn.trim(),
          creatorId: initialLang?.creatorId || undefined,
          creatorName: creatorName.trim() || currentUser?.displayName || (isEn ? 'Community Developer' : 'مطور من المجتمع'),
          createdAt: initialLang?.createdAt || undefined,
          hasDictionary,
          dictionary: dictionaryPayload,
          hasLevels: levelsPayload.length > 0,
          levels: levelsPayload,
        },
        currentUser
      );
      setCustomLanguagesRegistry(loadCachedCustomLanguages());
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      setErrorMsg(
        err?.message ||
          (isEn ? 'Could not save the language. Please try again.' : 'تعذر حفظ اللغة حالياً، حاول مرة أخرى.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    setErrorMsg('');
    try {
      await deleteCustomLanguage(initialLang.id);
      setCustomLanguagesRegistry(loadCachedCustomLanguages());
      onDeleted?.(initialLang.id);
      onClose?.();
    } catch (err) {
      setErrorMsg(
        err?.message ||
          (isEn ? 'Could not delete the language.' : 'تعذر حذف اللغة حالياً.')
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? (isEn ? 'Edit Custom Language' : 'تعديل اللغة المخصصة') : isEn ? 'Add New Language for Everyone' : 'إضافة لغة برمجة جديدة للجميع'}
      onClick={onClose}
    >
      <div
        className="w-full min-w-0 max-w-full sm:max-w-2xl max-h-[88dvh] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[11px] font-bold font-mono shrink-0"
              style={{ backgroundColor: badgeColor || '#0ea5e9' }}
            >
              {(badge || ext || 'LNG').slice(0, 4).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {isEditing
                  ? isEn
                    ? `Edit Language: ${initialLang.label}`
                    : `تعديل اللغة: ${initialLang.label}`
                  : isEn
                    ? 'Add New Programming Language'
                    : 'إضافة لغة برمجة جديدة للجميع'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isEn
                  ? 'Published to the global Languages list for all users — Dictionary & Levels are optional'
                  : 'تُحفظ في قائمة اللغات وتظهر للجميع فوراً — القاموس والمستويات اختياريان'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Close' : 'إغلاق'}</span>
          </button>
        </div>

        {/* Section Tabs */}
        <div className="shrink-0 flex items-center gap-1.5 px-4 sm:px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setTab('basic')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === 'basic'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{isEn ? '1. Basic Info' : '1. البيانات الأساسية'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('dictionary')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === 'dictionary'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isEn ? '2. Dictionary (Optional)' : '2. القاموس (اختياري)'}</span>
            {hasDictionary && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
          </button>
          <button
            type="button"
            onClick={() => setTab('levels')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === 'levels'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{isEn ? '3. Levels (Optional)' : '3. المستويات (اختياري)'}</span>
            {hasLevels && <span className="w-2 h-2 rounded-full bg-emerald-300" />}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            {errorMsg && (
              <div className="px-3 py-2 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {tab === 'basic' && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Language Name *' : 'اسم اللغة *'}
                    </label>
                    <input
                      autoFocus
                      value={label}
                      onChange={(e) => handleLabelChange(e.target.value)}
                      placeholder={isEn ? 'e.g. NovaLang' : 'مثال: NovaLang أو لغة النور'}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'File Extension *' : 'امتداد الملف *'}
                    </label>
                    <input
                      dir="ltr"
                      value={ext}
                      onChange={(e) => setExt(e.target.value.replace(/^\.+/, ''))}
                      placeholder="nv"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Language ID *' : 'المعرّف البرمجي (ID) *'}
                    </label>
                    <input
                      dir="ltr"
                      disabled={isEditing}
                      value={isEditing ? initialLang.id : langId}
                      onChange={(e) => {
                        setIdTouched(true);
                        setLangId(e.target.value);
                      }}
                      placeholder="novalang"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500 disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Category' : 'التصنيف'}
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {dict.langCategories?.[c] || c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Badge Symbol' : 'رمز الشارة (1-6 أحرف)'}
                    </label>
                    <input
                      dir="ltr"
                      maxLength={6}
                      value={badge}
                      onChange={(e) => setBadge(e.target.value.toUpperCase())}
                      placeholder="NV"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isEn ? 'Icon Color' : 'لون أيقونة اللغة'}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {BADGE_COLORS.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setBadgeColor(col)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          badgeColor === col ? 'scale-110 border-slate-900 dark:border-white' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: col }}
                        aria-label={col}
                      />
                    ))}
                    <input
                      type="color"
                      value={badgeColor}
                      onChange={(e) => setBadgeColor(e.target.value)}
                      className="w-7 h-7 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Syntax Highlighting' : 'نظام تلوين الكود في المحرر'}
                    </label>
                    <select
                      value={syntaxFamily}
                      onChange={(e) => setSyntaxFamily(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    >
                      {SYNTAX_FAMILIES.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Execution Mode' : 'وضع التشغيل'}
                    </label>
                    <select
                      value={runMode}
                      onChange={(e) => setRunMode(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    >
                      {RUN_MODES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {isEn ? m.en : m.ar}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Creator Name (Optional)' : 'اسم المبرمج / المبتكر (اختياري)'}
                    </label>
                    <input
                      value={creatorName}
                      onChange={(e) => setCreatorName(e.target.value)}
                      placeholder={isEn ? 'Your name' : 'اسمك أو لقبك'}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      {isEn ? 'Short Description (Optional)' : 'وصف مختصر للغة (اختياري)'}
                    </label>
                    <input
                      value={isEn ? descriptionEn : descriptionAr}
                      onChange={(e) => (isEn ? setDescriptionEn(e.target.value) : setDescriptionAr(e.target.value))}
                      placeholder={isEn ? 'What makes this language special?' : 'ما فكرة هذه اللغة وفيما تُستخدم؟'}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {isEn ? 'Starter Code Template (Optional)' : 'كود البداية الافتراضي عند إنشاء ملف (اختياري)'}
                  </label>
                  <textarea
                    dir="ltr"
                    rows={4}
                    value={starter}
                    onChange={(e) => setStarter(e.target.value)}
                    placeholder={`// Hello from ${label || 'MyLang'}\nprint("Hello World!");`}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100 outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            )}

            {tab === 'dictionary' && (
              <div className="space-y-4">
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-indigo-500/30 bg-indigo-500/5 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {isEn ? 'Include Custom Dictionary & Reference (Optional)' : 'إضافة قاموس ومرجع تعليمي لهذه اللغة (اختياري)'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isEn
                        ? 'Leave off if you only want to publish the language without a dictionary.'
                        : 'يمكنك تركه مغلقاً إذا أردت نشر اللغة فقط بدون قاموس، أو تفعيله متى شئت.'}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={hasDictionary}
                    onChange={(e) => setHasDictionary(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 shrink-0"
                  />
                </label>

                {hasDictionary && (
                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                        {isEn ? 'Language Overview' : 'شرح عام عن اللغة وقواعدها'}
                      </label>
                      <textarea
                        rows={3}
                        value={dictOverview}
                        onChange={(e) => setDictOverview(e.target.value)}
                        placeholder={isEn ? 'Explain how your language works...' : 'اشرح فكرة اللغة وطريقة كتابة الأوامر فيها...'}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                        {isEn ? 'Reserved Keywords (comma separated)' : 'الكلمات المحجوزة (مفصولة بفاصلة)'}
                      </label>
                      <input
                        dir="ltr"
                        value={dictKeywordsText}
                        onChange={(e) => setDictKeywordsText(e.target.value)}
                        placeholder="let, fn, if, else, return, print"
                        className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                      />
                    </div>

                    {/* Dictionary Functions */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {isEn ? 'Built-in Functions / Commands' : 'الدوال والأوامر الأساسية'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDictFunctions((prev) => [...prev, makeEmptyFunction()])}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{isEn ? 'Add Command' : 'إضافة دالة/أمر'}</span>
                        </button>
                      </div>
                      {dictFunctions.map((fn, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-slate-500">#{idx + 1}</span>
                            {dictFunctions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setDictFunctions((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-rose-500 hover:text-rose-400 text-[11px]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              dir="ltr"
                              value={fn.name}
                              onChange={(e) =>
                                setDictFunctions((prev) => prev.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it)))
                              }
                              placeholder="print()"
                              className="px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                            />
                            <input
                              dir="ltr"
                              value={fn.signature}
                              onChange={(e) =>
                                setDictFunctions((prev) => prev.map((it, i) => (i === idx ? { ...it, signature: e.target.value } : it)))
                              }
                              placeholder="print(value)"
                              className="px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <input
                            value={fn.desc}
                            onChange={(e) =>
                              setDictFunctions((prev) => prev.map((it, i) => (i === idx ? { ...it, desc: e.target.value } : it)))
                            }
                            placeholder={isEn ? 'What does it do?' : 'شرح وظيفة الأمر أو الدالة'}
                            className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                          />
                          <input
                            dir="ltr"
                            value={fn.example}
                            onChange={(e) =>
                              setDictFunctions((prev) => prev.map((it, i) => (i === idx ? { ...it, example: e.target.value } : it)))
                            }
                            placeholder='print("Hello")'
                            className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Dictionary Code Examples */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {isEn ? 'Code Examples' : 'أمثلة كود جاهزة'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDictExamples((prev) => [...prev, makeEmptyExample()])}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{isEn ? 'Add Example' : 'إضافة مثال'}</span>
                        </button>
                      </div>
                      {dictExamples.map((ex, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              value={ex.title}
                              onChange={(e) =>
                                setDictExamples((prev) => prev.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it)))
                              }
                              placeholder={isEn ? 'Example title' : 'عنوان المثال'}
                              className="flex-1 px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                            />
                            {dictExamples.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setDictExamples((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-rose-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <textarea
                            dir="ltr"
                            rows={2}
                            value={ex.code}
                            onChange={(e) =>
                              setDictExamples((prev) => prev.map((it, i) => (i === idx ? { ...it, code: e.target.value } : it)))
                            }
                            placeholder="// example code..."
                            className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100"
                          />
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                        {isEn ? 'Extra Notes (Optional)' : 'ملاحظات إضافية (اختياري)'}
                      </label>
                      <input
                        value={dictNotes}
                        onChange={(e) => setDictNotes(e.target.value)}
                        placeholder={isEn ? 'Any syntax tips or rules...' : 'أي نصائح أو قواعد مهمة للمستخدمين'}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'levels' && (
              <div className="space-y-4">
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {isEn ? 'Include Interactive Mastery Levels (Optional)' : 'إضافة مستويات واختبارات تفاعلية لهذه اللغة (اختياري)'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isEn
                        ? 'Leave off if you do not want to create levels right now.'
                        : 'يمكنك تركه مغلقاً إذا لم ترغب في إضافة مستويات، أو بناء مستوياتك وتدريباتك بالأسفل.'}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={hasLevels}
                    onChange={(e) => setHasLevels(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 shrink-0"
                  />
                </label>

                {hasLevels && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{isEn ? `Levels (${levelsList.length})` : `المستويات (${levelsList.length})`}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setLevelsList((prev) => [...prev, makeEmptyLevel(prev.length + 1)])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Add Level' : 'إضافة مستوى'}</span>
                      </button>
                    </div>

                    {levelsList.map((lv, lIdx) => (
                      <div key={lIdx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {isEn ? `Level ${lIdx + 1}` : `المستوى ${lIdx + 1}`}
                          </span>
                          {levelsList.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setLevelsList((prev) => prev.filter((_, i) => i !== lIdx))}
                              className="inline-flex items-center gap-1 text-[11px] text-rose-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Remove' : 'حذف'}</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            value={lv.title}
                            onChange={(e) =>
                              setLevelsList((prev) => prev.map((it, i) => (i === lIdx ? { ...it, title: e.target.value } : it)))
                            }
                            placeholder={isEn ? 'Level title' : 'عنوان المستوى'}
                            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                          />
                          <input
                            dir="ltr"
                            value={lv.syntaxTag}
                            onChange={(e) =>
                              setLevelsList((prev) => prev.map((it, i) => (i === idxCompat(lIdx, i) ? { ...it, syntaxTag: e.target.value } : it)))
                            }
                            placeholder={isEn ? 'Syntax tag (e.g. let)' : 'وسم الدرس (مثال: print)'}
                            className="px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                          />
                        </div>

                        <textarea
                          rows={2}
                          value={lv.explanation}
                          onChange={(e) =>
                            setLevelsList((prev) => prev.map((it, i) => (i === lIdx ? { ...it, explanation: e.target.value } : it)))
                          }
                          placeholder={isEn ? 'Lesson explanation...' : 'شرح الدرس للمتعلم...'}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                        />

                        <input
                          value={lv.task}
                          onChange={(e) =>
                            setLevelsList((prev) => prev.map((it, i) => (i === lIdx ? { ...it, task: e.target.value } : it)))
                          }
                          placeholder={isEn ? 'Practical coding task (optional)...' : 'المطلوب في التمرين العملي (اختياري)...'}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <textarea
                            dir="ltr"
                            rows={2}
                            value={lv.starterCode}
                            onChange={(e) =>
                              setLevelsList((prev) => prev.map((it, i) => (i === lIdx ? { ...it, starterCode: e.target.value } : it)))
                            }
                            placeholder="Starter code (optional)"
                            className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100"
                          />
                          <textarea
                            dir="ltr"
                            rows={2}
                            value={lv.solution}
                            onChange={(e) =>
                              setLevelsList((prev) => prev.map((it, i) => (i === lIdx ? { ...it, solution: e.target.value } : it)))
                            }
                            placeholder="Sample solution (optional)"
                            className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-[#0d1117] text-slate-100"
                          />
                        </div>

                        <input
                          dir="ltr"
                          value={lv.checksKeywordsText}
                          onChange={(e) =>
                            setLevelsList((prev) =>
                              prev.map((it, i) => (i === lIdx ? { ...it, checksKeywordsText: e.target.value } : it))
                            )
                          }
                          placeholder={
                            isEn
                              ? 'Required words to pass drill (comma separated, optional)'
                              : 'الكلمات المطلوب وجودها في الحل للتصحيح (مفصولة بفاصلة - اختياري)'
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                        />

                        {/* Quick MCQ & TF builders */}
                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setLevelsList((prev) =>
                                prev.map((it, i) => (i === lIdx ? { ...it, mcq: [...(it.mcq || []), makeEmptyMcq()] } : it))
                              )
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300 text-[11px] font-semibold"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{isEn ? 'Add MCQ' : 'إضافة سؤال اختيار من متعدد'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setLevelsList((prev) =>
                                prev.map((it, i) => (i === lIdx ? { ...it, tf: [...(it.tf || []), makeEmptyTf()] } : it))
                              )
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] font-semibold"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{isEn ? 'Add True/False' : 'إضافة سؤال صح / خطأ'}</span>
                          </button>
                        </div>

                        {(lv.mcq || []).map((q, qIdx) => (
                          <div key={qIdx} className="p-2 rounded-lg border border-sky-500/30 bg-sky-500/5 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                                {isEn ? `MCQ #${qIdx + 1}` : `اختيار من متعدد #${qIdx + 1}`}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setLevelsList((prev) =>
                                    prev.map((it, i) =>
                                      i === lIdx ? { ...it, mcq: it.mcq.filter((_, k) => k !== qIdx) } : it
                                    )
                                  )
                                }
                                className="text-rose-500"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <input
                              value={q.question}
                              onChange={(e) =>
                                setLevelsList((prev) =>
                                  prev.map((it, i) =>
                                    i === lIdx
                                      ? { ...it, mcq: it.mcq.map((m, k) => (k === qIdx ? { ...m, question: e.target.value } : m)) }
                                      : it
                                  )
                                )
                              }
                              placeholder={isEn ? 'Question text...' : 'نص السؤال...'}
                              className="w-full px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                            />
                            <div className="grid grid-cols-2 gap-1.5">
                              {q.options.map((opt, oIdx) => (
                                <label key={oIdx} className="flex items-center gap-1.5">
                                  <input
                                    type="radio"
                                    name={`mcq-${lIdx}-${qIdx}`}
                                    checked={q.correctIndex === oIdx}
                                    onChange={() =>
                                      setLevelsList((prev) =>
                                        prev.map((it, i) =>
                                          i === lIdx
                                            ? { ...it, mcq: it.mcq.map((m, k) => (k === qIdx ? { ...m, correctIndex: oIdx } : m)) }
                                            : it
                                        )
                                      )
                                    }
                                    className="accent-emerald-500 shrink-0"
                                  />
                                  <input
                                    value={opt}
                                    onChange={(e) =>
                                      setLevelsList((prev) =>
                                        prev.map((it, i) =>
                                          i === lIdx
                                            ? {
                                                ...it,
                                                mcq: it.mcq.map((m, k) =>
                                                  k === qIdx
                                                    ? { ...m, options: m.options.map((oo, oi) => (oi === oIdx ? e.target.value : oo)) }
                                                    : m
                                                ),
                                              }
                                            : it
                                        )
                                      )
                                    }
                                    placeholder={`${isEn ? 'Option' : 'خيار'} ${oIdx + 1}`}
                                    className="w-full min-w-0 px-2 py-1 text-[11px] rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                                  />
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}

                        {(lv.tf || []).map((q, qIdx) => (
                          <div key={qIdx} className="p-2 rounded-lg border border-violet-500/30 bg-violet-500/5 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400">
                                {isEn ? `True / False #${qIdx + 1}` : `صح / خطأ #${qIdx + 1}`}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setLevelsList((prev) =>
                                    prev.map((it, i) =>
                                      i === lIdx ? { ...it, tf: it.tf.filter((_, k) => k !== qIdx) } : it
                                    )
                                  )
                                }
                                className="text-rose-500"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                value={q.statement}
                                onChange={(e) =>
                                  setLevelsList((prev) =>
                                    prev.map((it, i) =>
                                      i === lIdx
                                        ? { ...it, tf: it.tf.map((tItem, k) => (k === qIdx ? { ...tItem, statement: e.target.value } : tItem)) }
                                        : it
                                    )
                                  )
                                }
                                placeholder={isEn ? 'Statement...' : 'اكتب العبارة هنا...'}
                                className="flex-1 min-w-[160px] px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                              />
                              <select
                                value={q.correctAnswer ? 'true' : 'false'}
                                onChange={(e) =>
                                  setLevelsList((prev) =>
                                    prev.map((it, i) =>
                                      i === lIdx
                                        ? {
                                            ...it,
                                            tf: it.tf.map((tItem, k) =>
                                              k === qIdx ? { ...tItem, correctAnswer: e.target.value === 'true' } : tItem
                                            ),
                                          }
                                        : it
                                    )
                                  )
                                }
                                className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                              >
                                <option value="true">{isEn ? 'True' : 'صح'}</option>
                                <option value="false">{isEn ? 'False' : 'خطأ'}</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
            <div>
              {isEditing && (
                <button
                  type="button"
                  disabled={deleting || saving}
                  onClick={handleDelete}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    confirmDelete
                      ? 'bg-rose-600 text-white'
                      : 'border border-rose-500/40 text-rose-500 hover:bg-rose-500/10'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    {deleting
                      ? isEn
                        ? 'Deleting...'
                        : 'جارٍ الحذف...'
                      : confirmDelete
                        ? isEn
                          ? 'Confirm Delete'
                          : 'تأكيد الحذف نهائياً'
                        : isEn
                          ? 'Delete Language'
                          : 'حذف اللغة'}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {isEn ? 'Cancel' : 'إلغاء'}
              </button>
              <button
                type="submit"
                disabled={saving || deleting}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm disabled:opacity-60"
              >
                {saving ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>
                  {saving
                    ? isEn
                      ? 'Publishing...'
                      : 'جارٍ الحفظ...'
                    : isEditing
                      ? isEn
                        ? 'Save Changes'
                        : 'حفظ التعديلات للجميع'
                      : isEn
                        ? 'Save & Publish to All'
                        : 'حفظ ونشر اللغة للجميع'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function idxCompat(a, b) {
  return a === b ? a : -1;
}
