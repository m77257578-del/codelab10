// Lightweight Plugin Registry & Persistence for CodeLab IDE

const STORAGE_ENABLED_PLUGINS = 'codelab_enabled_plugins_v1';

export const PLUGIN_CATEGORIES = [
  {
    id: 'ai',
    ar: 'الذكاء الاصطناعي (BYOK)',
    en: 'AI Assistants (BYOK)',
  },
  {
    id: 'learning',
    ar: 'التعلم التفاعلي والتدريب',
    en: 'Interactive Learning',
  },
  {
    id: 'ecosystem',
    ar: 'التوسع والحزم والترجمة',
    en: 'Ecosystem & Packages',
  },
];

export const PLUGIN_DEFINITIONS = [
  {
    id: 'ai-autofixer',
    category: 'ai',
    requiresApiKey: true,
    defaultEnabled: true,
    titleAr: 'مُصلح الأخطاء التلقائي',
    titleEn: 'AI Auto-Fixer',
    descAr: 'يشرح سبب الخطأ ويصلح السطر فوراً بضغطة واحدة باستخدام مفتاح Gemini الخاص بك.',
    descEn: 'Explains error causes and applies a one-click fix using your own Gemini key.',
  },
  {
    id: 'comment-to-code',
    category: 'ai',
    requiresApiKey: true,
    defaultEnabled: true,
    titleAr: 'محول التعليقات لكود',
    titleEn: 'Comment-to-Code',
    descAr: 'حوّل أي تعليق بالعربي أو الإنجليزي مثل // اعمل زرار أزرق إلى كود فعلي تحته مباشرة.',
    descEn: 'Turn Arabic or English comments directly into working code below the comment line.',
  },
  {
    id: 'code-reviewer',
    category: 'ai',
    requiresApiKey: true,
    defaultEnabled: true,
    titleAr: 'مُراجع الكود والأمان',
    titleEn: 'Code & Security Reviewer',
    descAr: 'يفحص الملف بحثاً عن ثغرات أمنية مثل XSS ويعطي نصائح لتحسين الأداء والجودة.',
    descEn: 'Audits your file for security issues (like XSS) and performance improvements.',
  },
  {
    id: 'unit-test-gen',
    category: 'ai',
    requiresApiKey: true,
    defaultEnabled: true,
    titleAr: 'مُولد الاختبارات',
    titleEn: 'Unit Test Generator',
    descAr: 'ينشئ حالات اختبار تلقائية لدوالك للتحقق من عملها في جميع الحالات.',
    descEn: 'Generates automated unit tests for your functions covering edge cases.',
  },
  {
    id: 'code-visualizer',
    category: 'learning',
    requiresApiKey: false,
    defaultEnabled: true,
    titleAr: 'متتبع التنفيذ خطوة بخطوة',
    titleEn: 'Code Visualizer & Stepper',
    descAr: 'شاهد تنفيذ الكود سطراً بسطر مع تغيّر قيم المتغيرات في الذاكرة لحظياً.',
    descEn: 'Step through execution line by line and watch variables update live in memory.',
  },
  {
    id: 'smart-diff',
    category: 'learning',
    requiresApiKey: false,
    defaultEnabled: true,
    titleAr: 'مُقارن الحلول الذكي',
    titleEn: 'Smart Diff Checker',
    descAr: 'يقارن حلك بالحل النموذجي بالألوان ويقترح طرقاً أقصر وأنظف لكتابة الكود.',
    descEn: 'Compares your code against a reference solution with color diffs and concise tips.',
  },
  {
    id: 'flashcards',
    category: 'learning',
    requiresApiKey: false,
    defaultEnabled: true,
    titleAr: 'البطاقات التعليمية السريعة',
    titleEn: 'Contextual Flashcards',
    descAr: 'مرر الماوس على أي دالة أو وسم داخل المحرر لترى شرحاً سريعاً ومثالاً مع إمكانية حفظه.',
    descEn: 'Hover any keyword or tag in the editor for a quick explanation, example, and deck save.',
  },
  {
    id: 'pomodoro-stats',
    category: 'learning',
    requiresApiKey: false,
    defaultEnabled: true,
    titleAr: 'مؤقت التركيز وإحصائياتك',
    titleEn: 'Pomodoro & Coding Stats',
    descAr: 'يحسب عدد أسطر الكود ووقت التعلم اليومي مع مؤقت بومودورو لتنظيم التركيز والراحة.',
    descEn: 'Tracks daily lines written and focus time alongside a Pomodoro study/break timer.',
  },
  {
    id: 'cdn-manager',
    category: 'ecosystem',
    requiresApiKey: false,
    defaultEnabled: true,
    titleAr: 'مدير الحزم السريع (CDN)',
    titleEn: 'Quick CDN Package Manager',
    descAr: 'ابحث عن أي مكتبة (Tailwind, Chart.js, FontAwesome...) وأضف رابطها لمشروعك بضغطة زر.',
    descEn: 'Search libraries like Tailwind, Chart.js, or FontAwesome and inject them in one click.',
  },
  {
    id: 'code-translator',
    category: 'ecosystem',
    requiresApiKey: false,
    defaultEnabled: true,
    titleAr: 'مُحول الأكواد بين اللغات',
    titleEn: 'Cross-Language Translator',
    descAr: 'حوّل الدوال والأكواد بين لغات البرمجة لفهم الفروقات بين اللغات المدعومة.',
    descEn: 'Translate functions across programming languages to compare syntax and idioms.',
  },
];

export function getDefaultEnabledPlugins() {
  const map = {};
  for (const p of PLUGIN_DEFINITIONS) {
    map[p.id] = Boolean(p.defaultEnabled);
  }
  return map;
}

export function loadEnabledPlugins() {
  const defaults = getDefaultEnabledPlugins();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(STORAGE_ENABLED_PLUGINS);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

export function saveEnabledPlugins(map) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_ENABLED_PLUGINS, JSON.stringify(map || {}));
  } catch {}
}
