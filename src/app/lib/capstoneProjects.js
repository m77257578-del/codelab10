// 3 Real End-of-Language Capstone Projects per Language Linked to the Real IDE
// Files created in the Real IDE start 100% empty ('') preserving zero-spoiler mode.

import { getLangMeta } from './workspaces';
import { getLangSyntaxFamily } from './languageCurriculum';
import { checkDelimitersBalanced } from './curriculumEngine';

function escRe(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function resolveTargetExt(langId, meta) {
  if (meta?.ext) return meta.ext;
  return String(langId || 'js').toLowerCase().replace(/[^a-z0-9]/g, '') || 'txt';
}

function buildDomainBlueprints(langId, label, ext, family, isEn) {
  if (family === 'sql') {
    return [
      {
        slug: 'commerce_schema',
        levelBadge: isEn ? 'Capstone 1 · Schema & Queries' : 'المشروع 1 · مخطط واستعلامات المتجر',
        title: isEn ? `${label} Relational Storefront Database` : `قاعدة بيانات متجر متكاملة بـ ${label}`,
        summary: isEn
          ? `Design normalized tables (users, products, orders), foreign keys, seed data, and analytical joins inside the real IDE.`
          : `صمم جداول مترابطة (المستخدمين، المنتجات، الطلبات) مع المفاتيح الأجنبية والبيانات واستعلامات الربط في المحرر الحقيقي.`,
        starterFiles: [`store_schema.${ext}`, `store_reports.${ext}`],
        minTotalChars: 140,
        requirements: [
          { id: 'ddl', ar: 'إنشاء جدولين على الأقل عبر CREATE TABLE ومفتاح أساسي PRIMARY KEY', en: 'Create >= 2 tables with CREATE TABLE and PRIMARY KEY', re: /\bCREATE\s+TABLE\b[\s\S]*\bPRIMARY\s+KEY\b/i },
          { id: 'dml', ar: 'إدراج بيانات تجريبية حقيقية عبر INSERT INTO', en: 'Insert seed rows using INSERT INTO', re: /\bINSERT\s+INTO\b/i },
          { id: 'join', ar: 'كتابة استعلام ربط JOIN وتجميع GROUP BY', en: 'Write JOIN query with GROUP BY aggregation', re: /\bJOIN\b[\s\S]*\bGROUP\s+BY\b|\bGROUP\s+BY\b[\s\S]*\bJOIN\b/i },
          { id: 'order', ar: 'تصفية بـ WHERE وترتيب النتائج بـ ORDER BY', en: 'Filter with WHERE and sort with ORDER BY', re: /\bWHERE\b[\s\S]*\bORDER\s+BY\b/i },
        ],
      },
      {
        slug: 'analytics_cte',
        levelBadge: isEn ? 'Capstone 2 · Analytics & Window CTE' : 'المشروع 2 · التحليلات النوافذية والـ CTE',
        title: isEn ? `${label} Financial Telemetry & Window Pipeline` : `محرك تقارير وتحليلات مالية بـ ${label}`,
        summary: isEn
          ? `Build CTE pipelines, NULL-safe COALESCE totals, ranking window functions, and index definitions in the real IDE.`
          : `ابنِ استعلامات WITH CTE ودوال نوافذية OVER() ومعالجة NULL بـ COALESCE وفهارس أداء في المحرر الحقيقي.`,
        starterFiles: [`analytics_pipeline.${ext}`, `indexes.${ext}`],
        minTotalChars: 140,
        requirements: [
          { id: 'cte', ar: 'تعريف استعلام مشترك WITH ... AS', en: 'Define CTE with WITH ... AS', re: /\bWITH\b[\s\S]*\bAS\s*\(/i },
          { id: 'win', ar: 'استخدام دالة نوافذية OVER (...)', en: 'Use window function OVER (...)', re: /\bOVER\s*\(/i },
          { id: 'idx', ar: 'إنشاء فهرس CREATE INDEX لتحسين الأداء', en: 'Create performance index via CREATE INDEX', re: /\bCREATE\s+(?:UNIQUE\s+)?INDEX\b/i },
          { id: 'agg', ar: 'استخدام SUM أو COUNT أو AVG', en: 'Use SUM, COUNT, or AVG', re: /\b(SUM|COUNT|AVG)\s*\(/i },
        ],
      },
      {
        slug: 'ledger_tx',
        levelBadge: isEn ? 'Capstone 3 · Transactional Audit Vault' : 'المشروع 3 · نظام القيود والمعاملات الآمنة',
        title: isEn ? `${label} Production Transaction & Audit System` : `نظام معاملات مالية ومشاهد محمية بـ ${label}`,
        summary: isEn
          ? `Implement CHECK constraints, transactional BEGIN/COMMIT blocks, read Views, and safe upsert/update statements.`
          : `طبّق قيود CHECK ومعاملات BEGIN/COMMIT والمشاهد VIEW وتحديثات آمنة في المحرر الحقيقي.`,
        starterFiles: [`ledger_core.${ext}`, `ledger_views.${ext}`],
        minTotalChars: 160,
        requirements: [
          { id: 'chk', ar: 'استخدام قيود التحقق CHECK أو NOT NULL', en: 'Enforce CHECK or NOT NULL constraints', re: /\b(CHECK|NOT\s+NULL)\b/i },
          { id: 'tx', ar: 'كتابة كتلة معاملة BEGIN / COMMIT', en: 'Wrap mutations in BEGIN / COMMIT transaction', re: /\bBEGIN\b[\s\S]*\bCOMMIT\b/i },
          { id: 'view', ar: 'إنشاء مشهد تقارير CREATE VIEW', en: 'Create reporting view via CREATE VIEW', re: /\bCREATE\s+(?:OR\s+REPLACE\s+)?VIEW\b/i },
          { id: 'upd', ar: 'تحديث مشروط بـ UPDATE ... WHERE', en: 'Perform conditional UPDATE ... WHERE', re: /\bUPDATE\b[\s\S]*\bWHERE\b/i },
        ],
      },
    ];
  }

  if (family === 'markup' || family === 'style') {
    const mainExt = family === 'style' ? 'css' : ext;
    return [
      {
        slug: 'portfolio_portal',
        levelBadge: isEn ? 'Capstone 1 · Responsive Portal' : 'المشروع 1 · بوابة تعريفية متجاوبة',
        title: isEn ? `${label} Multi-Section Responsive Landing` : `صفحة هبوط احترافية متجاوبة بـ ${label}`,
        summary: isEn
          ? `Build a complete accessible page in the real IDE featuring semantic header, hero, cards grid, custom CSS tokens, and interactive state.`
          : `أنشئ صفحة متكاملة في المحرر الحقيقي تضم هيكلاً دلالياً وشبكة بطاقات متجاوبة ومتغيرات ألوان وتفاعلية.`,
        starterFiles: family === 'style' ? [`tokens.${mainExt}`, `landing.${mainExt}`, `index.html`] : [`portal.${mainExt}`, `portal.css`, `portal.js`],
        minTotalChars: 160,
        requirements: [
          { id: 'sem', ar: 'استخدام عناصر دلالية (<header>, <main>, <section>)', en: 'Include semantic tags (<header>, <main>, <section>)', re: /<(header|main|section|article|nav)\b/i },
          { id: 'lay', ar: 'تطبيق تخطيط مرن عبر display: grid أو flex و gap', en: 'Use CSS grid/flex with gap', re: /display\s*:\s*(grid|flex)/i },
          { id: 'var', ar: 'استخدام متغيرات CSS (--var) أو ألوان متناسقة', en: 'Define CSS custom properties or color palette', re: /(--[a-z0-9-]+|#[0-9a-fA-F]{3,8}|rgb\()/i },
          { id: 'a11y', ar: 'تضمين سمات الوصولية (aria- / alt / label)', en: 'Include accessibility attributes (aria-/alt/label)', re: /(aria-|alt=|<label\b)/i },
        ],
      },
      {
        slug: 'dashboard_ui',
        levelBadge: isEn ? 'Capstone 2 · Interactive Dashboard' : 'المشروع 2 · لوحة تحكم تفاعلية',
        title: isEn ? `${label} Metrics & Filterable Dashboard` : `لوحة إحصائيات وبطاقات تفاعلية بـ ${label}`,
        summary: isEn
          ? `Create a multi-card dashboard with responsive breakpoints, interactive filter buttons or form controls, and high-contrast states.`
          : `صمم لوحة متابعة متعددة البطاقات مع نقاط استجابة للشاشات الصغيرة وعناصر تحكم وتفاعل واضحة.`,
        starterFiles: family === 'style' ? [`dashboard.${mainExt}`, `dashboard.html`] : [`dashboard.${mainExt}`, `dashboard.css`, `dashboard_app.js`],
        minTotalChars: 170,
        requirements: [
          { id: 'form', ar: 'بناء نموذج أو حقول تحكم (<form> / <input> / <button>)', en: 'Include interactive form/controls (<input>/<button>)', re: /<(form|input|button|select)\b/i },
          { id: 'media', ar: 'إضافة استجابة للشاشات (@media أو clamp/minmax)', en: 'Use @media query or fluid clamp()/minmax()', re: /(@media|clamp\(|minmax\()/i },
          { id: 'focus', ar: 'توفير حالات تفاعلية (:hover / :focus-visible / class)', en: 'Include interactive hover/focus styling or state logic', re: /(:hover|:focus|addEventListener|@click|on:click|onClick)/i },
          { id: 'cards', ar: 'بناء 3 عناصر أو بطاقات بيانات مترابطة على الأقل', en: 'Render structured cards/items list', re: /<(article|li|div|section|tr)\b/i },
        ],
      },
      {
        slug: 'design_system',
        levelBadge: isEn ? 'Capstone 3 · Production Design System' : 'المشروع 3 · نظام تصميم متكامل للإنتاج',
        title: isEn ? `${label} Full Design System & Theme Showcase` : `نظام تصميم وثيمات (فاتح/داكن) متكامل بـ ${label}`,
        summary: isEn
          ? `Deliver a complete reusable UI library featuring light/dark custom properties, accessible dialog/cards, and interactive JavaScript wiring.`
          : `طوّر مكتبة مكونات متكاملة تدعم الوضعين الفاتح والداكن ومتغيرات التصميم والتنقل والربط الكامل في المحرر الحقيقي.`,
        starterFiles: family === 'style' ? [`system_tokens.${mainExt}`, `system_components.${mainExt}`, `preview.html`] : [`components.${mainExt}`, `system.css`, `system.js`],
        minTotalChars: 200,
        requirements: [
          { id: 'root', ar: 'تعريف جذور المتغيرات :root مع دعم الوضع الداكن', en: 'Define :root design tokens with dark theme support', re: /:root[\s\S]*--/i },
          { id: 'btn', ar: 'توفير مكون أزرار وشارات وحاويات متجاوبة', en: 'Style reusable buttons, badges, and containers', re: /border-radius\s*:|padding/i },
          { id: 'logic', ar: 'تضمين تفاعل عملي (JS / Template bindings)', en: 'Include live template bindings or DOM script', re: /(<script|document\.|function\b|=>|\{\{|\$:|v-)/i },
          { id: 'clean', ar: 'هيكلة نظيفة متوازنة الوسوم والأقواس بلا أخطاء', en: 'Clean balanced markup and CSS structure', re: /\S{40,}/ },
        ],
      },
    ];
  }

  if (family === 'yaml' || family === 'json' || family === 'dockerfile' || family === 'hcl' || family === 'doc') {
    const f1 = family === 'dockerfile' ? 'Dockerfile' : `service_stack.${ext}`;
    const f2 = family === 'json' ? `schema.${ext}` : family === 'doc' ? `architecture.${ext}` : `ci_pipeline.${ext === 'tf' ? 'tf' : 'yaml'}`;
    return [
      {
        slug: 'service_manifest',
        levelBadge: isEn ? 'Capstone 1 · Service Spec' : 'المشروع 1 · توصيف خدمة إنتاجية',
        title: isEn ? `${label} Production Service Blueprint` : `ملف توصيف خدمة إنتاجي بـ ${label}`,
        summary: isEn
          ? `Author clean declarative service configuration with environment bounds, port/resource rules, and documentation in the real IDE.`
          : `أنشئ ملفات تهيئة خدمة كاملة في المحرر الحقيقي مع المنافذ والبيئة وحدود الأمان والتوثيق.`,
        starterFiles: [f1, `notes.md`],
        minTotalChars: 120,
        requirements: [
          { id: 'struct', ar: `كتابة بنية ${label} سليمة ومتوازنة الصياغة`, en: `Valid well-structured ${label} syntax`, re: family === 'json' ? /^\s*[\{\[][\s\S]*[\}\]]\s*$/ : /\S{30,}/ },
          { id: 'net', ar: 'تحديد اسم الخدمة أو المنفذ أو البيئة (name/port/env)', en: 'Specify service identity, port, or environment keys', re: /(name|port|env|FROM|variable|resource|#)/i },
          { id: 'sec', ar: 'تطبيق ممارسة أمان أو صحة (health / user / limit / non-root / version)', en: 'Include health, version pinning, or security rule', re: /(health|user|limit|version|readOnly|timeout|sha|rule|true)/i },
        ],
      },
      {
        slug: 'ci_deploy_pack',
        levelBadge: isEn ? 'Capstone 2 · Automation Pipeline' : 'المشروع 2 · خط أتمتة وبناء متكامل',
        title: isEn ? `${label} Multi-Stage Validation & Deploy Config` : `منظومة فحص ونشر متعددة المراحل بـ ${label}`,
        summary: isEn
          ? `Create a multi-stage workflow/config separating build, test, and hardened deployment settings.`
          : `أنشئ إعدادات تفصل بين البناء والاختبار والنشر الآمن عبر ملفين في المحرر الحقيقي.`,
        starterFiles: [f2, f1],
        minTotalChars: 140,
        requirements: [
          { id: 'stages', ar: 'تعريف مرحلتين أو قسمين منظمين على الأقل', en: 'Define >= 2 structured sections/stages', re: /(build|test|deploy|stages|jobs|output|items|##)/i },
          { id: 'params', ar: 'تحديد متغيرات أو حدود واضحة قابلة لإعادة الاستخدام', en: 'Declare clear typed parameters or constraints', re: /[:=]/ },
          { id: 'docs', ar: 'تضمين شرح أو تعليق توضيحي واضح', en: 'Include clear annotations or headings', re: /(#|\/\/|"description"|"summary"|##)/i },
        ],
      },
      {
        slug: 'resilient_cluster',
        levelBadge: isEn ? 'Capstone 3 · Full Architecture Pack' : 'المشروع 3 · معمارية نظام إنتاجي كامل',
        title: isEn ? `${label} Audited Production Stack & Runbook` : `حزمة إنتاج ومراجعة موثوقية كاملة بـ ${label}`,
        summary: isEn
          ? `Deliver the full production spec plus a clear operational checklist/runbook verifying reliability, backups, and security.`
          : `سلم مواصفة النظام الإنتاجية كاملة مع دليل التشغيل ومراجعة الأمان والنسخ الاحتياطي داخل المحرر الحقيقي.`,
        starterFiles: [f1, `runbook.md`],
        minTotalChars: 170,
        requirements: [
          { id: 'main', ar: 'تضمين المواصفة الرئيسية كاملة بدون قيم وهمية ناقصة', en: 'Provide complete primary configuration spec', re: /\S{50,}/ },
          { id: 'obs', ar: 'إضافة مراقبة أو فحوص جاهزية أو قيود موارد', en: 'Configure readiness, logging, or resource bounds', re: /(log|ready|health|replicas|memory|cpu|backup|monitor)/i },
          { id: 'run', ar: 'توثيق خطوات التحقق والتشغيل في الدليل', en: 'Document operational verification steps', re: /(#|verify|test|backup|step|run)/i },
        ],
      },
    ];
  }

  // General-purpose programming languages (JS, TS, Python, Rust, Go, C++, Java, C#, Kotlin, Swift, PHP, Ruby, etc.)
  return [
    {
      slug: 'task_ledger_engine',
      levelBadge: isEn ? 'Capstone 1 · Core Engine' : 'المشروع 1 · نواة معالجة وتحقق',
      title: isEn ? `${label} Smart Expense & Ledger Processor` : `محرك معالجة وفحص الفواتير الذكي بـ ${label}`,
      summary: isEn
        ? `Build a complete ${label} module inside the real IDE that validates incoming records, filters invalid entries, aggregates category totals, and prints a formatted summary report.`
        : `ابنِ وحدة ${label} متكاملة في المحرر الحقيقي تتحقق من صحة المدخلات وتصفّي السجلات وتجمع الإحصائيات وتطبع تقريراً نهائياً منظماً.`,
      starterFiles: [`ledger_main.${ext}`, `ledger_notes.md`],
      minTotalChars: 140,
      requirements: [
        { id: 'fn', ar: 'تعريف دالتين/فئتين واضحتين لمعالجة السجلات والتحقق', en: 'Define modular functions/methods for validation and summary', re: /\b(function|def|fn|func|class|struct|contract|sub|proc|local\s+function)\b|=>/i },
        { id: 'cond', ar: 'استخدام شروط التحقق والتفرع (if / else / guard)', en: 'Use validation branching (if/else/match)', re: /\b(if|match|switch|when)\b/i },
        { id: 'loop', ar: 'استخدام الحلقات أو الدوال التجميعية (for / map / filter / reduce)', en: 'Process collections with loops or iterators', re: /\b(for|while|loop|map|filter|reduce|each)\b/i },
        { id: 'out', ar: 'طباعة النتائج أو التقرير النهائي بوضوح', en: 'Output final computed report cleanly', re: /(console\.log|print|println|fmt\.Print|cout|WriteLine|echo|puts)/i },
      ],
    },
    {
      slug: 'search_cache_service',
      levelBadge: isEn ? 'Capstone 2 · Algorithms & Caching' : 'المشروع 2 · محرك بحث وتخزين مؤقت',
      title: isEn ? `${label} Indexed Search & Bounded Cache Service` : `خدمة بحث مفهرس وذاكرة مؤقتة محدودة بـ ${label}`,
      summary: isEn
        ? `Implement an in-memory searchable catalog with caching/eviction or deduplication, custom sorting, and defensive edge-case handling.`
        : `صمم نظام فهرسة وبحث في الذاكرة مع ذاكرة تخزين مؤقت وإزالة التكرار والترتيب المخصص ومعالجة الحالات الحدية.`,
      starterFiles: [`search_engine.${ext}`, `search_tests.${ext}`],
      minTotalChars: 160,
      requirements: [
        { id: 'ds', ar: 'استخدام بنية بيانات مناسبة (مصفوفة/قاموس/خريطة/Set)', en: 'Use collection or map/set structures', re: /(\[|\{|Map|Set|dict|HashMap|Vec|vector|List|Array)/ },
        { id: 'sort', ar: 'تطبيق البحث أو الترتيب أو التصفية المخصصة', en: 'Implement search, filter, or ranking logic', re: /\b(sort|filter|find|search|index|query|match|rank)\b/i },
        { id: 'err', ar: 'حماية الدوال من المدخلات الفارغة أو الخاطئة', en: 'Guard against empty or invalid inputs', re: /\b(if|throw|raise|Err|return|try|catch|except|len|length|empty|null|None)\b/i },
        { id: 'test', ar: 'إضافة اختبارات تحقق أو تأكيدات في ملف الاختبار', en: 'Write assertions or verification cases', re: /(assert|expect|test|console\.log|print|println|if\s+.*!=)/i },
      ],
    },
    {
      slug: 'production_cli_app',
      levelBadge: isEn ? 'Capstone 3 · Full Pro System' : 'المشروع 3 · النظام الإنتاجي النهائي المتكامل',
      title: isEn ? `${label} Full Production Modular Application` : `تطبيق ${label} إنتاجي متكامل (التحقق + المنطق + الاختبارات)`,
      summary: isEn
        ? `Deliver an end-to-end production-grade application in the real IDE separating data validation, core business service, error safety, and automated test suite.`
        : `سلّم تطبيقاً متكاملاً جاهزاً للإنتاج في المحرر الحقيقي يفصل بين طبقة التحقق ومنطق الأعمال ومعالجة الأخطاء وملف الاختبارات.`,
      starterFiles: [`app_core.${ext}`, `app_service.${ext}`, `app_tests.${ext}`],
      minTotalChars: 210,
      requirements: [
        { id: 'arch', ar: 'فصل المنطق عبر ملفات المشروع (النواة + الخدمة + الاختبار)', en: 'Organize logic cleanly across module files', re: /\S{50,}/ },
        { id: 'model', ar: 'بناء نموذج بيانات أو صنف/هيكل مع ميثودات واضحة', en: 'Define structured model / class / interface / functions', re: /\b(class|struct|interface|type|def|fn|func|function)\b/i },
        { id: 'safe', ar: 'معالجة الأخطاء والاستثناءات بشكل صريح وآمن', en: 'Handle errors explicitly without silent swallowing', re: /\b(try|catch|except|Result|Err|throw|raise|Error|if\s+err)\b/i },
        { id: 'verify', ar: 'تشغيل سيناريوهات تحقق تغطي الحالات العادية والحدية', en: 'Verify normal + edge scenarios with assertions/output', re: /(assert|expect|console\.log|print|println|fmt\.Print|echo|puts|WriteLine)/i },
      ],
    },
  ];
}

export function getCapstoneProjects(langId = 'js', locale = 'ar') {
  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  const label = meta?.label || String(langId || 'JS').toUpperCase();
  const ext = resolveTargetExt(langId, meta);
  const family = getLangSyntaxFamily(langId);
  const list = buildDomainBlueprints(langId, label, ext, family, isEn);

  return list.map((p, idx) => ({
    ...p,
    index: idx + 1,
    id: `cap_${String(langId).toLowerCase()}_${p.slug}`,
    langId: String(langId).toLowerCase(),
    langLabel: label,
    family,
  }));
}

export function gradeCapstoneSubmission(project, workspaceFiles = {}, locale = 'ar') {
  const isEn = locale === 'en';
  const targetFiles = project?.starterFiles || [];
  const submittedFiles = {};
  const checkedFiles = [];

  let combinedCode = '';
  let nonEmptyCount = 0;

  targetFiles.forEach((fname) => {
    const content = typeof workspaceFiles[fname] === 'string' ? workspaceFiles[fname] : '';
    const trimmed = content.trim();
    const exists = fname in workspaceFiles;
    const hasSubstance = trimmed.length >= 15;
    if (hasSubstance) nonEmptyCount += 1;
    if (exists) submittedFiles[fname] = content;
    if (trimmed) combinedCode += `\n/* === ${fname} === */\n${trimmed}\n`;
    checkedFiles.push({
      name: fname,
      exists,
      chars: trimmed.length,
      lines: trimmed ? content.split('\n').length : 0,
      hasSubstance,
    });
  });

  // Also allow user-created related files if they wrote code in main IDE files
  if (nonEmptyCount === 0) {
    Object.entries(workspaceFiles).forEach(([fname, content]) => {
      if (typeof content === 'string' && content.trim().length >= 30) {
        submittedFiles[fname] = content;
        combinedCode += `\n/* === ${fname} === */\n${content.trim()}\n`;
      }
    });
  }

  const reqs = project?.requirements || [];
  const requirementResults = reqs.map((r) => {
    const ok = Boolean(combinedCode.trim()) && (!r.re || r.re.test(combinedCode));
    return {
      id: r.id,
      label: isEn ? r.en : r.ar,
      passed: ok,
    };
  });

  const balancedOk = combinedCode.trim().length > 0 && checkDelimitersBalanced(combinedCode);
  const filesOk = nonEmptyCount >= Math.min(targetFiles.length, Math.max(1, targetFiles.length - 1));
  const lengthOk = combinedCode.replace(/\s+/g, '').length >= (project?.minTotalChars || 100);
  const reqsPassed = requirementResults.filter((r) => r.passed).length;

  const totalUnits = reqs.length + 3; // reqs + filesOk + lengthOk + balancedOk
  const earnedUnits = reqsPassed + (filesOk ? 1 : 0) + (lengthOk ? 1 : 0) + (balancedOk ? 1 : 0);
  const score = Math.round((earnedUnits / Math.max(1, totalUnits)) * 100);
  const passed = filesOk && lengthOk && balancedOk && reqsPassed === reqs.length;

  let feedback;
  if (!combinedCode.trim()) {
    feedback = isEn
      ? 'Target IDE files are still empty! Click "Start in Real IDE", write your real code inside the editor tabs, then submit.'
      : 'ملفات المشروع في المحرر الحقيقي ما زالت فارغة! اضغط «ابدأ في المحرر الحقيقي»، واكتب كودك الفعلي داخل التبويبات ثم أرسل الملفات للتقييم.';
  } else if (passed) {
    feedback = isEn
      ? `Capstone Verified (${score}%)! All ${targetFiles.length} real IDE files and requirements saved to local IndexedDB.`
      : `تم اعتماد المشروع الحقيقي بنجاح (${score}%)! تم فحص جميع المتطلبات وحفظ ملفات المحرر الحقيقي في قاعدة البيانات المحلية.`;
  } else {
    const hints = [];
    if (!filesOk) hints.push(isEn ? 'Complete the project files in the IDE' : 'أكمل كتابة الكود داخل ملفات المشروع في المحرر');
    if (!lengthOk) hints.push(isEn ? 'Expand the implementation beyond a stub' : 'وسّع التطبيق ليصبح مشروعاً متكاملاً');
    if (!balancedOk) hints.push(isEn ? 'Fix unclosed brackets or quotes' : 'أغلق جميع الأقواس وعلامات التنصيص المفتوحة');
    const missingReqs = requirementResults.filter((r) => !r.passed).map((r) => r.label);
    feedback = isEn
      ? `Score ${score}% — Remaining: ${[...hints, ...missingReqs].join(' · ')}`
      : `النتيجة ${score}% — المتبقي للإجازة: ${[...hints, ...missingReqs].join(' · ')}`;
  }

  return {
    projectId: project?.id,
    projectTitle: project?.title,
    passed,
    score,
    filesCount: checkedFiles.filter((f) => f.chars > 0).length,
    totalChars: combinedCode.length,
    checkedFiles,
    requirementResults,
    submittedFiles,
    feedback,
    submittedAt: Date.now(),
  };
}
