// Contextual Flashcards Engine — Pulls definitions & examples from the 300-language reference
// and supports hovering words inside CodeMirror + saving cards for spaced review.

import { getLanguageReference } from './languageReferences';

const STORAGE_SAVED_FLASHCARDS = 'codelab_saved_flashcards_v1';

const BUILTIN_FLASHCARDS = {
  map: {
    title: '.map()',
    ar: 'تُنشئ مصفوفة جديدة بتحويل كل عنصر باستخدام دالة تمررها لها دون تعديل المصفوفة الأصلية.',
    en: 'Creates a new array by transforming every element without mutating the original array.',
    example: 'const doubled = [1, 2, 3].map(n => n * 2); // [2, 4, 6]',
  },
  filter: {
    title: '.filter()',
    ar: 'ترجع مصفوفة جديدة تحتوي فقط على العناصر التي تحقق الشرط (true).',
    en: 'Returns a new array containing only elements that pass the predicate test.',
    example: 'const adults = ages.filter(a => a >= 18);',
  },
  reduce: {
    title: '.reduce()',
    ar: 'تختصر عناصر المصفوفة في قيمة واحدة نهائية (مثل المجموع أو كائن مُجمع).',
    en: 'Reduces an array into a single accumulated value (sum, count, object).',
    example: 'const sum = [10, 20, 30].reduce((acc, n) => acc + n, 0);',
  },
  async: {
    title: 'async / await',
    ar: 'تتيح كتابة العمليات غير المتزامنة (مثل طلبات الشبكة) بشكل متسلسل وسهل القراءة.',
    en: 'Marks a function as asynchronous so you can await Promises cleanly.',
    example: 'async function load() {\n  const res = await fetch("/api/data");\n  return res.json();\n}',
  },
  await: {
    title: 'await',
    ar: 'توقف تنفيذ الدالة مؤقتاً حتى يكتمل الـ Promise ويرجع النتيجة.',
    en: 'Pauses an async function until the awaited Promise resolves.',
    example: 'const data = await fetchUser();',
  },
  fetch: {
    title: 'fetch()',
    ar: 'واجهة المتصفح القياسية لإرسال طلبات HTTP وجلب البيانات من الخادم.',
    en: 'Standard browser API for making HTTP requests and reading responses.',
    example: 'const res = await fetch("https://api.example.com/items");',
  },
  promise: {
    title: 'Promise',
    ar: 'كائن يمثل نتيجة عملية غير متزامنة ستنجح (resolve) أو تفشل (reject) مستقبلاً.',
    en: 'Represents the eventual completion or failure of an async operation.',
    example: 'new Promise((resolve) => setTimeout(() => resolve("Done"), 500));',
  },
  usestate: {
    title: 'useState()',
    ar: 'Hook في React يحفظ حالة تفاعلية داخل المكون ويعيد رسم الواجهة عند تحديثها.',
    en: 'React Hook that stores component state and triggers re-render on update.',
    example: 'const [count, setCount] = useState(0);',
  },
  useeffect: {
    title: 'useEffect()',
    ar: 'Hook في React لتنفيذ آثار جانبية مثل جلب البيانات أو الاستماع للأحداث بعد الرسم.',
    en: 'React Hook for running side effects (fetching, timers, listeners) after render.',
    example: 'useEffect(() => { document.title = `Count: ${count}`; }, [count]);',
  },
  flex: {
    title: 'display: flex',
    ar: 'نظام تخطيط CSS لترتيب العناصر في صف أو عمود مع محاذاة وتوزيع مرن للمساحات.',
    en: '1D CSS layout model for aligning and distributing items along a row or column.',
    example: '.row { display: flex; align-items: center; gap: 12px; }',
  },
  grid: {
    title: 'display: grid',
    ar: 'نظام تخطيط شبكي ثنائي الأبعاد (صفوف وأعمدة) لبناء هياكل متجاوبة بسهولة.',
    en: '2D CSS layout system with rows, columns, and responsive tracks.',
    example: '.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }',
  },
  select: {
    title: 'SELECT',
    ar: 'أمر SQL لاسترجاع أعمدة وصفوف محددة من جدول أو أكثر.',
    en: 'SQL statement used to query and return columns/rows from tables.',
    example: 'SELECT name, email FROM users WHERE active = true;',
  },
  join: {
    title: 'JOIN',
    ar: 'يربط صفوف جدولين أو أكثر بناءً على عمود مشترك (مثل المفتاح الأجنبي).',
    en: 'Combines rows from two or more tables using a related key column.',
    example: 'SELECT u.name, o.total FROM users u JOIN orders o ON o.user_id = u.id;',
  },
  def: {
    title: 'def (Python)',
    ar: 'تُعرّف دالة جديدة في بايثون تستقبل معاملات وتُرجع قيمة عبر return.',
    en: 'Defines a Python function with parameters and optional return value.',
    example: 'def greet(name):\n    return f"Hello, {name}"',
  },
  function: {
    title: 'function',
    ar: 'كتلة برمجية قابلة لإعادة الاستخدام تنفذ مهمة محددة عند استدعائها.',
    en: 'Reusable block of logic executed when invoked with arguments.',
    example: 'function add(a, b) { return a + b; }',
  },
  const: {
    title: 'const',
    ar: 'يُعرّف متغيراً ثابت المرجع لا يُسمح بإعادة إسناده في نفس النطاق.',
    en: 'Declares a block-scoped constant binding that cannot be reassigned.',
    example: 'const maxRetries = 3;',
  },
  let: {
    title: 'let',
    ar: 'يُعرّف متغيراً قابلاً للتعديل محصوراً داخل نطاق الأقواس { } فقط.',
    en: 'Declares a block-scoped variable that can be reassigned.',
    example: 'let score = 0; score += 10;',
  },
  addeventlistener: {
    title: 'addEventListener()',
    ar: 'يربط دالة معينة بحدث في العنصر مثل النقر (click) أو الكتابة (input).',
    en: 'Attaches an event handler callback to a DOM element event.',
    example: 'btn.addEventListener("click", () => alert("Clicked!"));',
  },
  section: {
    title: '<section>',
    ar: 'وسم HTML دلالي يمثل قسماً موضوعياً مستقلاً داخل الصفحة.',
    en: 'Semantic HTML element representing a standalone thematic section.',
    example: '<section aria-label="Features">...</section>',
  },
  header: {
    title: '<header>',
    ar: 'وسم دلالي يمثل ترويسة الصفحة أو البطاقة وعادة يحتوي الشعار والتنقل.',
    en: 'Semantic landmark element for introductory content or navigation.',
    example: '<header><nav>...</nav></header>',
  },
};

export function getFlashcardsForLanguage(langId = 'js', locale = 'ar') {
  const isEn = locale === 'en';
  const ref = getLanguageReference(langId, locale);
  const cards = [];

  if (Array.isArray(ref?.keywords)) {
    ref.keywords.slice(0, 12).forEach((kw) => {
      const norm = String(kw || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
      const builtin = BUILTIN_FLASHCARDS[norm];
      const matchingEx = (ref.examples || []).find((ex) =>
        String(ex.code || '').toLowerCase().includes(String(kw).toLowerCase())
      );
      cards.push({
        id: `${langId}:${kw}`,
        token: kw,
        langId,
        title: builtin?.title || kw,
        summary:
          (isEn ? builtin?.en : builtin?.ar) ||
          matchingEx?.title ||
          (isEn
            ? `Core ${ref?.name || langId} keyword / construct (${kw}).`
            : `كلمة مفتاحية أو عنصر أساسي في ${ref?.name || langId}: ${kw}.`),
        example: builtin?.example || matchingEx?.code || '',
      });
    });
  }

  Object.entries(BUILTIN_FLASHCARDS).forEach(([k, item]) => {
    if (!cards.some((c) => c.token.toLowerCase() === k)) {
      cards.push({
        id: `core:${k}`,
        token: k,
        langId: 'core',
        title: item.title,
        summary: isEn ? item.en : item.ar,
        example: item.example,
      });
    }
  });

  return cards;
}

export function lookupContextualFlashcard(rawToken = '', langId = 'js', locale = 'ar') {
  const clean = String(rawToken || '').trim().replace(/^<|>|\/$/g, '');
  if (!clean || clean.length < 2) return null;
  const lower = clean.toLowerCase();
  const isEn = locale === 'en';

  if (BUILTIN_FLASHCARDS[lower]) {
    const b = BUILTIN_FLASHCARDS[lower];
    return {
      id: `${langId}:${lower}`,
      token: clean,
      langId,
      title: b.title,
      summary: isEn ? b.en : b.ar,
      example: b.example,
    };
  }

  const ref = getLanguageReference(langId, locale);
  if (ref) {
    const matchedKw = (ref.keywords || []).find((kw) => String(kw).toLowerCase() === lower);
    const matchedEx = (ref.examples || []).find((ex) =>
      String(ex.code || '').toLowerCase().includes(lower)
    );
    const matchedPitfall = (ref.pitfalls || []).find((p) =>
      String(p || '').toLowerCase().includes(lower)
    );

    if (matchedKw || matchedEx || matchedPitfall) {
      return {
        id: `${langId}:${lower}`,
        token: matchedKw || clean,
        langId,
        title: matchedKw || clean,
        summary:
          matchedPitfall ||
          matchedEx?.title ||
          (isEn
            ? `Built-in ${ref.name || langId} keyword (${matchedKw || clean}).`
            : `أحد عناصر وكلمات لغة ${ref.name || langId} الأساسية (${matchedKw || clean}).`),
        example: matchedEx?.code?.split('\n').slice(0, 4).join('\n') || '',
      };
    }
  }

  return null;
}

export function loadSavedFlashcards() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_FLASHCARDS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFlashcardToDeck(card) {
  if (typeof window === 'undefined' || !card?.id) return loadSavedFlashcards();
  const existing = loadSavedFlashcards();
  if (existing.some((c) => c.id === card.id)) return existing;
  const next = [{ ...card, savedAt: Date.now() }, ...existing].slice(0, 100);
  try {
    localStorage.setItem(STORAGE_SAVED_FLASHCARDS, JSON.stringify(next));
  } catch {}
  return next;
}

export function removeFlashcardFromDeck(cardId) {
  if (typeof window === 'undefined') return [];
  const next = loadSavedFlashcards().filter((c) => c.id !== cardId);
  try {
    localStorage.setItem(STORAGE_SAVED_FLASHCARDS, JSON.stringify(next));
  } catch {}
  return next;
}
