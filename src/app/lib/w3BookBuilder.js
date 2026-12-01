// W3Schools-Style Multi-Hundred-Page Interactive Textbook Builder per Language
// Builds 104 to 304 paginated study pages organized by chapters from the unique concept banks
// and language specifications, with syntax tables, traps, bad/good contrasts, and Try-in-IDE snippets.

import { getLangMeta } from './workspaces';
import { getLangSyntaxFamily, getLanguageLevelCount } from './languageCurriculum';
import { getConceptBankForFamily } from './conceptsDomains';
import { getDeepProfile } from './languageEncyclopediaData';

const BOOK_CACHE = new Map();

const CHAPTER_LABELS = {
  ar: {
    intro: 'الفصل 1: التمهيد والأساسيات والأسلوب النظيف',
    types: 'الفصل 2: الأنواع والقيم الفارغة والتحويلات',
    ops: 'الفصل 3: المعاملات والأولوية والتفكيك والبتات',
    flow: 'الفصل 4: الشروط والتدفق والحلقات والتكرار',
    strings: 'الفصل 5: النصوص والتعبيرات النمطية والتواريخ',
    arrays: 'الفصل 6: المصفوفات والمجموعات وهياكل البيانات',
    alg: 'الفصل 7: الخوارزميات والبحث والفرز والتعقيد الزمني',
    fn: 'الفصل 8: الدوال والإغلاق والنطاقات البرمجية',
    class: 'الفصل 9: البرمجة الكائنية والوحدات والأنماط المعمارية',
    error: 'الفصل 10: الأخطاء والتزامن وإدارة الموارد',
    sec: 'الفصل 11: الأمان والاختبارات وضمان الجودة',
    arch: 'الفصل 12: الأداء والهندسة الإنتاجية والنشر',
    sql: 'فصول SQL وهندسة قواعد البيانات والاستعلامات',
    markup: 'فصول الترميز الدلالي والواجهات وإتاحة الوصول',
    style: 'فصول CSS والتخطيط المتجاوب وأنظمة التصميم',
    infra: 'فصول البنية التحتية والتهيئة والحاويات والأمان',
    ref: 'الفصل التمهيدي: مرجع المواصفات والمكتبة القياسية',
  },
  en: {
    intro: 'Chapter 1: Foundations, Syntax & Clean Style',
    types: 'Chapter 2: Data Types, Null Safety & Casting',
    ops: 'Chapter 3: Operators, Bitwise & Destructuring',
    flow: 'Chapter 4: Control Flow, Conditions & Loops',
    strings: 'Chapter 5: Strings, Regex & Date/Time',
    arrays: 'Chapter 6: Arrays, Maps, Sets & Collections',
    alg: 'Chapter 7: Algorithms, Search, Sort & Big-O',
    fn: 'Chapter 8: Functions, Scope & Closures',
    class: 'Chapter 9: OOP, Modules & Design Patterns',
    error: 'Chapter 10: Error Handling, Concurrency & I/O',
    sec: 'Chapter 11: Security, Testing & QA',
    arch: 'Chapter 12: Performance, Observability & Production',
    sql: 'SQL Schema, Queries, Joins & Window Functions',
    markup: 'Semantic Markup, Forms, Templates & Accessibility',
    style: 'CSS Selectors, Box Model, Grid, Tokens & Motion',
    infra: 'Infrastructure, Containers, CI/CD & Cloud Security',
    ref: 'Chapter 0: Language Specs, Types & Standard Library',
  },
};

function getSubchapterLabel(family, cat, index, isEn) {
  const dict = CHAPTER_LABELS[isEn ? 'en' : 'ar'];
  if (cat === 'sql') {
    const part = Math.floor(index / 20) + 1;
    const titlesAr = [
      'الفصل 1: الاستعلام الأساسي والتصفية WHERE',
      'الفصل 2: الربط JOINs والتجميع GROUP BY',
      'الفصل 3: تصميم الجداول والفهارس والمخططات DDL',
      'الفصل 4: الاستعلامات المشتركة CTE والدوال النوافذية',
      'الفصل 5: المعاملات والأمان وضبط الأداء الإنتاجي',
    ];
    const titlesEn = [
      'Chapter 1: Querying, Filtering & Ordering',
      'Chapter 2: Relational Joins & Aggregation',
      'Chapter 3: Schema Design, Keys & Indexes',
      'Chapter 4: CTEs & Analytical Window Functions',
      'Chapter 5: Transactions, Security & Tuning',
    ];
    return (isEn ? titlesEn : titlesAr)[Math.min(4, Math.max(0, part - 1))];
  }
  if (cat === 'markup') {
    const part = Math.floor(index / 20) + 1;
    const titlesAr = [
      'الفصل 1: هيكل المستند والوسوم الدلالية',
      'الفصل 2: الروابط والصور والوسائط والجداول',
      'الفصل 3: النماذج والمدخلات والتحقق التفاعلي',
      'الفصل 4: إتاحة الوصول ARIA والقوالب والمكونات',
      'الفصل 5: تحسين SEO والأداء وأمان المتصفح',
    ];
    const titlesEn = [
      'Chapter 1: Document Tree & Semantic Elements',
      'Chapter 2: Links, Media, Tables & SVG',
      'Chapter 3: Forms, Controls & Validation',
      'Chapter 4: Accessibility (ARIA) & Modern Templates',
      'Chapter 5: SEO, Performance & Markup Security',
    ];
    return (isEn ? titlesEn : titlesAr)[Math.min(4, Math.max(0, part - 1))];
  }
  if (cat === 'style') {
    const part = Math.floor(index / 20) + 1;
    const titlesAr = [
      'الفصل 1: المحددات والأولوية ونموذج الصندوق',
      'الفصل 2: Flexbox و CSS Grid والتخطيط الحديث',
      'الفصل 3: الألوان والمتغيرات والوحدات المرنة',
      'الفصل 4: الخطوط والحركة والظلال والوضع الداكن',
      'الفصل 5: التجاوب والأداء وأنظمة التصميم الاحترافية',
    ];
    const titlesEn = [
      'Chapter 1: Selectors, Specificity & Box Model',
      'Chapter 2: Flexbox, CSS Grid & Layout Mastery',
      'Chapter 3: Color Spaces, Tokens & Fluid Units',
      'Chapter 4: Typography, Motion & Dark Mode',
      'Chapter 5: Responsive Architecture & Audit',
    ];
    return (isEn ? titlesEn : titlesAr)[Math.min(4, Math.max(0, part - 1))];
  }
  if (cat === 'infra') {
    const part = Math.floor(index / 20) + 1;
    const titlesAr = [
      'الفصل 1: تنسيقات التهيئة (JSON / YAML / TOML / Docs)',
      'الفصل 2: الحاويات و Docker وبناء الصور الآمنة',
      'الفصل 3: تزامن الخدمات Kubernetes و البنية كشيفرة',
      'الفصل 4: مسارات CI/CD والشبكات والشهادات والأمان',
      'الفصل 5: المراقبة والجاهزية والإطلاق الإنتاجي',
    ];
    const titlesEn = [
      'Chapter 1: Config Formats (JSON, YAML, TOML & Docs)',
      'Chapter 2: Containers & Hardened Docker Builds',
      'Chapter 3: Kubernetes & Infrastructure as Code',
      'Chapter 4: CI/CD Pipelines, Networking & Security',
      'Chapter 5: Reliability, Observability & Production',
    ];
    return (isEn ? titlesEn : titlesAr)[Math.min(4, Math.max(0, part - 1))];
  }
  return dict[cat] || dict.intro;
}

function buildTryCodeForBook(family, langId, label, concept) {
  const comment = family === 'python' || family === 'yaml' || family === 'dockerfile' || family === 'shell' || family === 'ruby'
    ? `# ${label} — ${concept.en} (${concept.syntaxTag})`
    : family === 'sql'
      ? `-- ${label} — ${concept.en}`
      : family === 'markup'
        ? `<!-- ${label}: ${concept.en} -->`
        : family === 'style'
          ? `/* ${label}: ${concept.en} */`
          : `// ${label} — ${concept.en} (${concept.syntaxTag})`;

  const rawGood = String(concept.goodExpr || '').trim();
  if (!rawGood || rawGood.startsWith('//') || rawGood.startsWith('#') || rawGood.startsWith('--')) {
    return `${comment}\n${rawGood || concept.syntaxTag}`;
  }
  return `${comment}\n${rawGood}`;
}

export function getLanguageBook(langId = 'js', locale = 'ar') {
  const key = `${String(langId).toLowerCase()}::${locale}`;
  if (BOOK_CACHE.has(key)) return BOOK_CACHE.get(key);

  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  const label = meta?.label || String(langId).toUpperCase();
  const ext = meta?.ext || langId;
  const family = getLangSyntaxFamily(langId);
  const totalLevels = getLanguageLevelCount(langId);
  const totalExams = Math.floor(totalLevels / 6);
  const totalLessons = totalLevels - totalExams;

  const bank = getConceptBankForFamily(family);
  const lessonsSlice = bank.slice(0, Math.min(bank.length, totalLessons));
  const deep = getDeepProfile(family, langId, locale);

  const pages = [];
  const refChapterTitle = CHAPTER_LABELS[isEn ? 'en' : 'ar'].ref;

  // Chapter 0 Pages (4 rich W3Schools Reference Pages matching specs, types, operators, and stdlib)
  pages.push({
    pageNumber: 1,
    chapterId: 'ref',
    chapterTitle: refChapterTitle,
    title: isEn ? `${label} Architecture, Spec & Execution Model` : `مواصفات وبنية التشغيل في ${label} (.${ext})`,
    syntaxTag: `.${ext} / ${family.toUpperCase()}`,
    tierLabel: isEn ? 'Reference Overview' : 'مرجع المواصفات',
    summary: deep?.overview || (isEn ? `Complete technical overview for ${label}.` : `نظرة تقنية شاملة لبنية ${label}.`),
    pitfall: deep?.quirksAndGotchas?.[0]?.detail || (isEn ? 'Follow strict idioms and avoid implicit coercion.' : 'اتبع قواعد اللغة الصريحة وتجنب التحويلات الضمنية.'),
    syntaxTable: deep?.specs
      ? Object.entries(deep.specs).map(([k, v]) => ({ key: k, value: String(v), note: label }))
      : [],
    goodExample: deep?.invocation?.importSyntax || `// ${label} entry module`,
    badExample: null,
    tryCode: deep?.invocation?.importSyntax || `// ${label} Starter`,
    linkedLevel: 1,
  });

  const primitivesArr = Array.isArray(deep?.dataTypes?.primitives) ? deep.dataTypes.primitives : [];
  const compositesArr = Array.isArray(deep?.dataTypes?.composites) ? deep.dataTypes.composites : [];
  const controlFlowArr = Array.isArray(deep?.controlFlow) ? deep.controlFlow : [];
  const operatorGroups = Array.isArray(deep?.operators) ? deep.operators : [];
  const fnOopArr = Array.isArray(deep?.functionsAndOop) ? deep.functionsAndOop : [];
  const stdlibCats = Array.isArray(deep?.stdlibCategories) ? deep.stdlibCategories : [];

  pages.push({
    pageNumber: 2,
    chapterId: 'ref',
    chapterTitle: refChapterTitle,
    title: isEn ? `${label} Data Types, Primitives & Null/Empty Semantics` : `أنواع البيانات والقيم الفارغة والذاكرة في ${label}`,
    syntaxTag: 'Primitives / Reference / Null',
    tierLabel: isEn ? 'Type System' : 'نظام الأنواع',
    summary: [
      primitivesArr.map((p) => `• ${p.name} (${p.syntax}): ${p.detail}`).join('\n'),
      compositesArr.map((c) => `• ${c.name} (${c.syntax}): ${c.detail}`).join('\n'),
      deep?.dataTypes?.scopingRules || '',
    ]
      .filter(Boolean)
      .join('\n\n') || label,
    pitfall: deep?.dataTypes?.falsyValues || (isEn ? 'Guard optional/nullable fields explicitly.' : 'تحقق من القيم الفارغة والاختيارية قبل الاستخدام.'),
    syntaxTable: [
      ...primitivesArr.map((p) => ({ key: p.name, value: p.detail, note: p.syntax })),
      ...compositesArr.map((c) => ({ key: c.name, value: c.detail, note: c.syntax })),
      ...controlFlowArr.map((line, i) => ({
        key: isEn ? `Flow #${i + 1}` : `التدفق #${i + 1}`,
        value: typeof line === 'string' ? line : `${line?.name || ''} ${line?.desc || ''}`,
        note: label,
      })),
    ],
    goodExample: deep?.invocation?.callSyntax || '',
    badExample: null,
    tryCode: deep?.invocation?.callSyntax || `// ${label} call`,
    linkedLevel: 2,
  });

  pages.push({
    pageNumber: 3,
    chapterId: 'ref',
    chapterTitle: refChapterTitle,
    title: isEn ? `${label} Operators, Precedence & Functions Reference` : `مرجع المعاملات والدوال والبرمجة الكائنية في ${label}`,
    syntaxTag: 'Operators + Functions + OOP',
    tierLabel: isEn ? 'Syntax Tables' : 'جداول الصياغة',
    summary: isEn
      ? `Complete reference table of operators, functions, closures, and OOP/module rules for ${label}.\n\n${fnOopArr.join('\n')}`
      : `جدول مرجعي متكامل لجميع المعاملات وأولويتها وقواعد الدوال والأصناف في ${label}.\n\n${fnOopArr.join('\n')}`,
    pitfall: deep?.invocation?.notes || '',
    syntaxTable: [
      ...operatorGroups.flatMap((g) =>
        Array.isArray(g?.items)
          ? g.items.map((o) => ({
              key: o.symbol || o.op || g.group,
              value: `${o.name ? `${o.name} — ` : ''}${o.detail || o.meaning || ''}`,
              note: o.example || o.gotcha || g.group || '',
            }))
          : [{ key: g?.op || g?.group || 'Op', value: g?.meaning || g?.detail || '', note: g?.gotcha || '' }]
      ),
      ...fnOopArr.map((f, i) => ({
        key: typeof f === 'string' ? `${isEn ? 'Fn/OOP' : 'دوال/كائنات'} #${i + 1}` : (f.title || `#${i + 1}`),
        value: typeof f === 'string' ? f : (f.detail || ''),
        note: 'Fn/OOP',
      })),
    ],
    goodExample: deep?.functions?.[0]?.example || '',
    badExample: null,
    tryCode: deep?.functions?.[0]?.example || `// ${label} functions`,
    linkedLevel: 3,
  });

  pages.push({
    pageNumber: 4,
    chapterId: 'ref',
    chapterTitle: refChapterTitle,
    title: isEn ? `${label} Standard Library, Packages, Security & Quirks` : `المكتبة القياسية والحزم والأسرار الخفية في ${label}`,
    syntaxTag: 'Stdlib · Packages · Quirks',
    tierLabel: isEn ? 'Ecosystem & Gotchas' : 'المكتبة والحيل',
    summary: stdlibCats
      .map((s) => `${s.category || s.cat || ''}: ${Array.isArray(s.items) ? s.items.map((it) => `${it.name} (${it.desc})`).join(' · ') : (s.apis || '')}`)
      .filter(Boolean)
      .join('\n\n') || label,
    pitfall: (deep?.quirksAndGotchas || []).map((q) => `• ${q.title}: ${q.detail}`).join('\n'),
    syntaxTable: (deep?.functions || []).map((f) => ({
      key: f.name,
      value: f.desc,
      note: f.signature,
    })),
    goodExample: (deep?.functions || []).map((f) => f.example).filter(Boolean).join('\n'),
    badExample: null,
    tryCode: (deep?.functions || [])[0]?.example || `// ${label} stdlib`,
    linkedLevel: 4,
  });

  // All 100-300 Unique Concept Study Pages (1:1 with non-exam curriculum levels)
  lessonsSlice.forEach((concept, idx) => {
    const levelNum = idx + 1 + Math.floor(idx / 5); // exact reverse of lessonIdx formula!
    const cat = concept.cat || 'intro';
    const chapterTitle = getSubchapterLabel(family, cat, idx, isEn);
    const chapterId = `${cat}_${Math.floor(idx / 20)}`;

    pages.push({
      pageNumber: pages.length + 1,
      chapterId,
      chapterTitle,
      conceptId: concept.id,
      title: isEn ? concept.en : concept.ar,
      syntaxTag: concept.syntaxTag,
      tierLabel: isEn
        ? (concept.tier === 'zero' ? 'Foundations' : concept.tier === 'intermediate' ? 'Intermediate' : concept.tier === 'advanced' ? 'Advanced' : 'Pro Mastery')
        : (concept.tier === 'zero' ? 'التأسيس' : concept.tier === 'intermediate' ? 'المتوسط' : concept.tier === 'advanced' ? 'المتقدم' : 'الاحتراف'),
      summary: isEn ? concept.explainEn : concept.explainAr,
      pitfall: isEn ? concept.trapEn : concept.trapAr,
      falseMyth: isEn ? concept.falseClaimEn : concept.falseClaimAr,
      goodExample: concept.goodExpr,
      badExample: concept.badExpr,
      syntaxTable: [
        {
          key: isEn ? 'Syntax / Keyword' : 'الصياغة / الكلمة المفتاحية',
          value: concept.syntaxTag,
          note: label,
        },
        {
          key: isEn ? 'Clean Pattern' : 'النمط السليم',
          value: concept.goodExpr,
          note: isEn ? 'Recommended' : 'موصى به',
        },
        {
          key: isEn ? 'Anti-Pattern' : 'النمط الخاطئ',
          value: concept.badExpr,
          note: isEn ? 'Avoid' : 'تجنبه',
        },
      ],
      tryCode: buildTryCodeForBook(family, langId, label, concept),
      linkedLevel: levelNum,
    });
  });

  // Group pages cleanly into Chapters list for W3Schools left TOC sidebar
  const chapterMap = new Map();
  pages.forEach((p) => {
    if (!chapterMap.has(p.chapterTitle)) {
      chapterMap.set(p.chapterTitle, {
        id: p.chapterId,
        title: p.chapterTitle,
        startPage: p.pageNumber,
        pages: [],
      });
    }
    chapterMap.get(p.chapterTitle).pages.push({
      pageNumber: p.pageNumber,
      title: p.title,
      syntaxTag: p.syntaxTag,
      linkedLevel: p.linkedLevel,
    });
  });

  const result = {
    langId: String(langId).toLowerCase(),
    label,
    ext,
    family,
    totalPages: pages.length,
    chapters: Array.from(chapterMap.values()),
    pages,
  };

  if (BOOK_CACHE.size > 40) {
    const firstKey = BOOK_CACHE.keys().next().value;
    BOOK_CACHE.delete(firstKey);
  }
  BOOK_CACHE.set(key, result);
  return result;
}
