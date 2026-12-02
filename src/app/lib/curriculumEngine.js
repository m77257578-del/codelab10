// Zero-Repetition Curriculum & Cumulative Exam Engine
// Produces unique, non-repeating single-concept lessons (MCQ + T/F + 3 Coding Drills)
// and every-6th-level Cumulative Exams covering prior unit + milestone review.

import { getLangMeta } from './workspaces';

const SCENARIO_POOLS = [
  { ar: 'متجر رقمي', en: 'Commerce Cart', idPrefix: 'order', fn: 'processOrder', table: 'orders' },
  { ar: 'منصة دورات', en: 'Academy Hub', idPrefix: 'lesson', fn: 'scoreQuiz', table: 'enrollments' },
  { ar: 'مرصد الأداء', en: 'Telemetry API', idPrefix: 'metric', fn: 'trackMetric', table: 'metrics' },
  { ar: 'نظام المهام', en: 'Sprint Board', idPrefix: 'task', fn: 'assignTask', table: 'tasks' },
  { ar: 'بوابة الدفع', en: 'Ledger Core', idPrefix: 'ledger', fn: 'verifyEntry', table: 'transactions' },
  { ar: 'فهرس البحث', en: 'Search Index', idPrefix: 'query', fn: 'rankResult', table: 'documents' },
];

const TIER_META = {
  ar: {
    zero: 'من الصفر والتأسيس',
    intermediate: 'المستوى المتوسط',
    advanced: 'المستوى المتقدم',
    pro: 'الاحتراف والمشاريع',
  },
  en: {
    zero: 'Zero to Foundations',
    intermediate: 'Intermediate',
    advanced: 'Advanced Mastery',
    pro: 'Pro & Production',
  },
};

function escRe(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function deterministicShuffle(arr, seed) {
  const out = [...arr];
  let s = Math.abs(Number(seed) || 1);
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

function sanitizeIdent(raw = '', fallback = 'topicStep') {
  const cleaned = String(raw)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!cleaned || /^[0-9]/.test(cleaned)) return fallback;
  return cleaned.slice(0, 26);
}

function stripCommentNoise(expr = '') {
  return String(expr || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}

function isProseOrHtmlCommentOnly(expr = '') {
  const t = String(expr || '').trim();
  return !t || /^(\/\/|#|--|<!--|\/\*)/.test(t) && !t.includes('\n');
}

function extractCoreKeywordChecks(concept) {
  const raw = `${concept.syntaxTag || ''} ${concept.goodExpr || ''}`;
  const tokens = raw.match(/[a-zA-Z_$][a-zA-Z0-9_$-]{2,}/g) || [];
  const blacklist = new Set(['the', 'and', 'for', 'with', 'from', 'not', 'only', 'use', 'your', 'any', 'always']);
  const unique = [];
  for (const tok of tokens) {
    const low = tok.toLowerCase();
    if (!blacklist.has(low) && !unique.includes(tok)) {
      unique.push(tok);
    }
    if (unique.length >= 3) break;
  }
  return unique;
}

function normalizeForStrictJson(raw = '', fallbackKey = 'rule', fallbackVal = 'valid') {
  const safeVal = String(raw || fallbackVal).replace(/"/g, "'").replace(/\s+/g, ' ').trim();
  return JSON.stringify({ [fallbackKey]: safeVal || fallbackVal, verified: true }, null, 2);
}

// Build syntax-family-authentic runnable/valid drill code guaranteed to satisfy diagnostics & delimiters
function buildConceptDrills(family, langId, concept, sc, lv, label) {
  const ident = sanitizeIdent(concept.id, sc.idPrefix);
  const fnName = `${sc.fn}_${lv}`;
  const isTs = ['ts', 'tsx', 'nextjs', 'angular', 'nestjs', 'hono', 'trpc', 'deno', 'bun', 'vite', 'playwright', 'reactnative', 'drizzle', 'pulumi'].includes(langId);
  const tagText = String(concept.syntaxTag || concept.en).replace(/["`\r\n]/g, "'");
  const goodRaw = String(concept.goodExpr || '').trim();
  const badRaw = String(concept.badExpr || '').trim();
  const kwTokens = extractCoreKeywordChecks(concept);
  const mainKw = kwTokens[0] || ident;

  // Helper to convert concept.goodExpr into safe syntax comment/expression when family syntax differs
  const safeSingleLineGood = stripCommentNoise(goodRaw).split('\n')[0] || tagText;
  const safeSingleLineBad = stripCommentNoise(badRaw).split('\n')[0] || 'legacy_pattern()';

  if (family === 'json') {
    const sol1 = JSON.stringify({
      concept: concept.id,
      rule: tagText,
      active: true,
      level: lv,
    }, null, 2);
    const badStarter2 = `{\n  "concept": "${concept.id}",\n  "status": "broken_draft",\n  "valid": false\n}`;
    const sol2 = JSON.stringify({
      concept: concept.id,
      status: 'fixed',
      appliedRule: tagText,
      valid: true,
    }, null, 2);
    const sol3 = JSON.stringify({
      module: sc.en,
      topic: ident,
      schemaVersion: 1,
      items: [{ id: lv, rule: tagText }],
    }, null, 2);

    return [
      {
        id: 'write',
        kind: 'write',
        titleAr: `1. كتابة كود: تطبيق قاعدة «${concept.ar}»`,
        titleEn: `1. Code Writing: Apply "${concept.en}"`,
        promptAr: `اكتب كائن JSON صالحاً يوثق القاعدة (${tagText}) مع تعيين "active": true للمستوى ${lv}.`,
        promptEn: `Write valid JSON specifying rule "${tagText}" with "active": true for level ${lv}.`,
        starter: `{\n  "concept": "${concept.id}"\n}\n`,
        solution: sol1,
        checks: [
          { id: 'c_id', ar: `تضمين المعرف "${concept.id}"`, en: `Include "${concept.id}"`, re: new RegExp(escRe(concept.id)) },
          { id: 'c_act', ar: 'تعيين "active": true', en: 'Set "active": true', re: /"active"\s*:\s*true/ },
        ],
      },
      {
        id: 'fix',
        kind: 'fix',
        titleAr: `2. إصلاح الخطأ: تصحيح خلل «${concept.ar}»`,
        titleEn: `2. Bug Fix: Repair "${concept.en}"`,
        promptAr: `عدّل كائن JSON المعطوب ليصبح "status": "fixed" و "valid": true بدلاً من المسودة الخاطئة.`,
        promptEn: `Repair the broken JSON object so "status" is "fixed" and "valid" is true.`,
        starter: badStarter2,
        solution: sol2,
        forbidRe: /"broken_draft"/,
        checks: [
          { id: 'c_fix', ar: 'تحديث "status": "fixed"', en: 'Update "status": "fixed"', re: /"status"\s*:\s*"fixed"/ },
          { id: 'c_val', ar: 'تفعيل "valid": true', en: 'Set "valid": true', re: /"valid"\s*:\s*true/ },
        ],
      },
      {
        id: 'apply',
        kind: 'apply',
        titleAr: `3. تطبيق عملي: سيناريو «${sc.ar}»`,
        titleEn: `3. Scenario Drill: ${sc.en}`,
        promptAr: `ابنِ بنية JSON متكاملة لمشروع «${sc.ar}» تتضمن "topic": "${ident}" ومصفوفة "items".`,
        promptEn: `Build valid JSON for "${sc.en}" containing "topic": "${ident}" and an "items" array.`,
        starter: normalizeForStrictJson(sc.en, 'module', sc.en).replace('}', ',\n  "items": []\n}'),
        solution: sol3,
        checks: [
          { id: 'c_top', ar: `تعيين "topic": "${ident}"`, en: `Set "topic": "${ident}"`, re: new RegExp(`"topic"\\s*:\\s*"${escRe(ident)}"`) },
          { id: 'c_arr', ar: 'إضافة عنصر داخل مصفوفة "items"', en: 'Populate "items" array', re: /"items"\s*:\s*\[\s*\{/ },
        ],
      },
    ];
  }

  if (family === 'sql') {
    const goodSql = isProseOrHtmlCommentOnly(goodRaw) ? `SELECT '${ident}' AS rule, ${lv} AS level_num;` : goodRaw;
    const badSql = isProseOrHtmlCommentOnly(badRaw) ? `SELECT * FROM ${sc.table} -- missing filter;` : badRaw;
    const kwCheck = kwTokens.find((t) => new RegExp(`\\b${escRe(t)}\\b`, 'i').test(goodSql)) || 'SELECT';
    return [
      {
        id: 'write',
        kind: 'write',
        titleAr: `1. كتابة استعلام: تطبيق «${concept.ar}»`,
        titleEn: `1. Write SQL: Apply "${concept.en}"`,
        promptAr: `اكتب تعليمة ${label} صحيحة تطبق نمط «${tagText}».`,
        promptEn: `Write a valid ${label} statement applying "${tagText}".`,
        starter: `-- ${label}: ${concept.ar}\n-- TODO: ${tagText}\n`,
        solution: goodSql,
        checks: [
          { id: 'c_sql', ar: `استخدام صيغة SQL المتعلقة بـ ${kwCheck}`, en: `Use SQL syntax matching ${kwCheck}`, re: new RegExp(escRe(kwCheck), 'i') },
          { id: 'c_semi', ar: 'كتابة تعليمة SQL غير فارغة صالحة', en: 'Write non-empty valid SQL statement', re: /\b(SELECT|CREATE|ALTER|INSERT|UPDATE|DELETE|WITH|EXPLAIN|BEGIN|GRANT|VACUUM|PRAGMA|INDEX)\b/i },
        ],
      },
      {
        id: 'fix',
        kind: 'fix',
        titleAr: `2. إصلاح استعلام معطوب: «${concept.ar}»`,
        titleEn: `2. Fix Broken SQL: "${concept.en}"`,
        promptAr: `صحّح الاستعلام التالي واستبدل النمط الخاطئ بالحل الآمن وفق القاعدة (${tagText}).`,
        promptEn: `Fix the anti-pattern below using clean "${tagText}".`,
        starter: `-- BUGGY SQL TO FIX:\n${badSql}\n`,
        solution: `${goodSql}\n-- FIXED: ${ident}`,
        checks: [
          { id: 'c_fix', ar: `تطبيق الصيغة السليمة (${kwCheck})`, en: `Apply clean ${kwCheck} pattern`, re: new RegExp(escRe(kwCheck), 'i') },
          { id: 'c_mark', ar: 'استبدال الشيفرة المعطوبة بالحل الصحيح', en: 'Replace broken query with clean SQL', re: /\S{8,}/ },
        ],
      },
      {
        id: 'apply',
        kind: 'apply',
        titleAr: `3. تطبيق على جدول «${sc.table}»`,
        titleEn: `3. Apply to Table "${sc.table}"`,
        promptAr: `اكتب استعلاماً على جدول ${sc.table} يحقق شرط تصفية وترتيب يراعي مبدأ «${concept.ar}».`,
        promptEn: `Query "${sc.table}" cleanly applying "${concept.en}" with deterministic ordering.`,
        starter: `-- Table: ${sc.table}(id, title, amount, created_at)\nSELECT \n`,
        solution: `SELECT id, title, amount\nFROM ${sc.table}\nWHERE id >= ${lv}\nORDER BY id ASC\nLIMIT 20; -- ${ident}`,
        checks: [
          { id: 'c_tbl', ar: `الاستعلام من جدول ${sc.table}`, en: `Query FROM ${sc.table}`, re: new RegExp(`\\bFROM\\s+${escRe(sc.table)}\\b`, 'i') },
          { id: 'c_ord', ar: 'استخدام WHERE أو ORDER BY بوضوح', en: 'Include WHERE or ORDER BY', re: /\b(WHERE|ORDER\s+BY)\b/i },
        ],
      },
    ];
  }

  if (family === 'markup') {
    const safeHtmlGood = isProseOrHtmlCommentOnly(goodRaw) || !goodRaw.includes('<')
      ? `<section class="panel" data-topic="${ident}">\n  <h2>${concept.en}</h2>\n  <p>${tagText}</p>\n</section>`
      : goodRaw.includes('<') && goodRaw.split('<').length > 1
        ? `<div data-lesson="${ident}">\n  ${goodRaw}\n</div>`
        : `<section data-lesson="${ident}">${goodRaw}</section>`;
    // Ensure balanced html tags in good snippet by wrapping safely if snippet has partial attributes
    const cleanWrapper = `<section class="lesson-box" data-topic="${ident}">\n  <h2>${label}: ${concept.en}</h2>\n  <p class="rule">${tagText}</p>\n</section>`;
    const useDirectGood = /^<[a-zA-Z][\w-]*[\s\S]*<\/[a-zA-Z][\w-]*>$/.test(goodRaw) || /^<(img|input|meta|link)\b[^>]*\/?>$/i.test(goodRaw);
    const sol1 = useDirectGood ? goodRaw : cleanWrapper;

    const badHtmlStarter = `<!-- BUGGY MARKUP (${concept.id}): fix structure/a11y -->\n<div class="broken-box">${concept.en}</div>\n`;
    const sol2 = `<article class="fixed-box" aria-label="${concept.en}">\n  <h2>${concept.en}</h2>\n  <p>${tagText}</p>\n</article>`;
    const sol3 = `<main data-app="${ident}">\n  <section aria-labelledby="hd-${lv}">\n    <h1 id="hd-${lv}">${sc.en}</h1>\n    <button type="button" data-action="${ident}">Run</button>\n  </section>\n</main>`;

    return [
      {
        id: 'write',
        kind: 'write',
        titleAr: `1. كتابة ترميز: تطبيق «${concept.ar}»`,
        titleEn: `1. Write Markup: Apply "${concept.en}"`,
        promptAr: `اكتب عناصر ${label} سليمة ومتوازنة الإغلاق تطبق قاعدة «${tagText}».`,
        promptEn: `Write valid balanced ${label} elements implementing "${tagText}".`,
        starter: `<!-- ${label}: ${concept.ar} -->\n`,
        solution: sol1,
        checks: [
          { id: 'c_tag', ar: 'كتابة وسم مفتوح ومغلق أو ذاتي الإغلاق صحيح', en: 'Use valid HTML/template tags', re: /<[a-zA-Z][\w-]*\b/ },
          { id: 'c_kw', ar: `تطبيق عناصر/سمات الدرس`, en: `Apply topic rule tokens`, re: useDirectGood && kwTokens[0] ? new RegExp(escRe(kwTokens[0]), 'i') : new RegExp(escRe(ident), 'i') },
        ],
      },
      {
        id: 'fix',
        kind: 'fix',
        titleAr: `2. إصلاح الوسوم: تصحيح «${concept.ar}»`,
        titleEn: `2. Fix Markup Bug: "${concept.en}"`,
        promptAr: `استبدل <div class="broken-box"> بعنصر دلالي (<article> أو <section> أو عنصر قياسي) مع عنوان وسمة وصول واضحة.`,
        promptEn: `Replace <div class="broken-box"> with semantic markup and clear heading/aria attributes.`,
        starter: badHtmlStarter,
        solution: sol2,
        forbidRe: /class="broken-box"/,
        checks: [
          { id: 'c_sem', ar: 'استبدال الغلاف غير الدلالي بوسم دلالي <article> أو <section> أو <main>', en: 'Use semantic tag', re: /<(article|section|main|header|nav|button|label|form)\b/i },
          { id: 'c_hd', ar: 'إضافة عنوان أو سمة aria واضحة', en: 'Add heading or aria attribute', re: /(<h[1-6]\b|aria-)/i },
        ],
      },
      {
        id: 'apply',
        kind: 'apply',
        titleAr: `3. بناء مكون لمشروع «${sc.ar}»`,
        titleEn: `3. Build Component for "${sc.en}"`,
        promptAr: `أنشئ قسماً رئيسياً <main> يحتوي على <h1> وزر <button type="button" data-action="${ident}"> لمحور ${sc.ar}.`,
        promptEn: `Build a <main> region with <h1> and <button type="button" data-action="${ident}"> for ${sc.en}.`,
        starter: `<main>\n  <!-- TODO: add h1 & button -->\n</main>\n`,
        solution: sol3,
        checks: [
          { id: 'c_main', ar: 'استخدام وسم <main>', en: 'Use <main>', re: /<main\b/i },
          { id: 'c_btn', ar: `إضافة زر <button> مع data-action="${ident}"`, en: `Add <button> with data-action="${ident}"`, re: new RegExp(`<button\\b[^>]*data-action=["']${escRe(ident)}["']`, 'i') },
        ],
      },
    ];
  }

  if (family === 'style') {
    const cleanCssGood = !isProseOrHtmlCommentOnly(goodRaw) && goodRaw.includes('{') && goodRaw.includes('}') && goodRaw.includes(';')
      ? goodRaw
      : `.box-${lv} {\n  /* ${tagText} */\n  display: grid;\n  gap: 1rem;\n  padding-inline: 1rem;\n}`;
    const sol2 = `.card-${lv} {\n  box-sizing: border-box;\n  color: #f8fafc;\n  background: #0f172a;\n  border-radius: 0.75rem;\n}`;
    const sol3 = `.${ident.replace(/_/g, '-')} {\n  display: grid;\n  gap: 1rem;\n  max-width: 65ch;\n  margin-inline: auto;\n}`;
    const kwCss = (goodRaw.match(/[a-z-]+(?=\s*:)/) || [])[0] || 'display';

    return [
      {
        id: 'write',
        kind: 'write',
        titleAr: `1. كتابة CSS: تطبيق «${concept.ar}»`,
        titleEn: `1. Write Styles: Apply "${concept.en}"`,
        promptAr: `اكتب قاعدة ${label} كاملة بفاصلة منقوطة (;) في نهاية كل خاصية لتطبيق «${tagText}».`,
        promptEn: `Write a complete ${label} rule (with trailing semicolons) applying "${tagText}".`,
        starter: `/* ${label}: ${concept.ar} (${tagText}) */\n.target-${lv} {\n  \n}\n`,
        solution: cleanCssGood,
        checks: [
          { id: 'c_br', ar: 'كتابة محدد وكتلة { ... } متوازنة', en: 'Write balanced CSS selector block', re: /\{[\s\S]*:[\s\S]*;\s*[\s\S]*\}/ },
          { id: 'c_prop', ar: `استخدام الخاصية المطلوبة (${kwCss})`, en: `Use target CSS rule (${kwCss})`, re: new RegExp(escRe(kwCss), 'i') },
        ],
      },
      {
        id: 'fix',
        kind: 'fix',
        titleAr: `2. إصلاح التنسيق الخاطئ: «${concept.ar}»`,
        titleEn: `2. Fix Style Bug: "${concept.en}"`,
        promptAr: `صحّح القاعدة المعطوبة أزل الكلاس \`.legacy-broken\` واستعمل قيماً صالحة مع ألوان متباينة و\`;\` في نهاية كل سطر.`,
        promptEn: `Replace .legacy-broken with crisp high-contrast styling and valid semicolons.`,
        starter: `/* BUGGY STYLE: replace .legacy-broken and missing semicolons */\n.legacy-broken {\n  color: #333333;\n  background: #353535;\n}\n`,
        solution: sol2,
        forbidRe: /\.legacy-broken/,
        checks: [
          { id: 'c_sel', ar: `استخدام الكلاس النظيف .card-${lv}`, en: `Use clean .card-${lv} class`, re: new RegExp(`\\.card-${lv}\\s*\\{`) },
          { id: 'c_clr', ar: 'تحديد background و color بوضوح مع ;', en: 'Declare background & color cleanly', re: /background\s*:[\s\S]*;/i },
        ],
      },
      {
        id: 'apply',
        kind: 'apply',
        titleAr: `3. تصميم مكون «${sc.ar}»`,
        titleEn: `3. Style Component for "${sc.en}"`,
        promptAr: `أنشئ قاعدة \`.${ident.replace(/_/g, '-')}\` تستخدم خصائص حديثة مثل \`display\` و \`gap\` و \`margin-inline\`.`,
        promptEn: `Create .${ident.replace(/_/g, '-')} using display, gap, and margin-inline.`,
        starter: `.${ident.replace(/_/g, '-')} {\n  /* TODO */\n}\n`,
        solution: sol3,
        checks: [
          { id: 'c_cls', ar: `تعريف المحدد .${ident.replace(/_/g, '-')}`, en: `Define .${ident.replace(/_/g, '-')}`, re: new RegExp(`\\.${escRe(ident.replace(/_/g, '-'))}\\s*\\{`) },
          { id: 'c_mod', ar: 'استخدام display و gap', en: 'Use display and gap', re: /display\s*:[\s\S]*gap\s*:/i },
        ],
      },
    ];
  }

  if (family === 'yaml' || family === 'dockerfile' || family === 'hcl' || family === 'doc') {
    const sol1 = family === 'dockerfile'
      ? `FROM node:22-alpine\nWORKDIR /app\n# ${concept.id}: ${tagText}\nCOPY package*.json ./\nRUN npm ci\nUSER node\nCMD ["npm", "start"]`
      : family === 'hcl'
        ? `variable "topic_${lv}" {\n  default = "${ident}"\n}\n\noutput "applied_rule" {\n  value = "${tagText}"\n}`
        : family === 'doc'
          ? `# ${concept.ar} (${concept.en})\n\n- Rule: \`${tagText}\`\n- Guard: \`${ident}\`\n`
          : `service:\n  topic: "${ident}"\n  rule: "${tagText}"\n  level: ${lv}\n  verified: true`;

    const sol2 = family === 'dockerfile'
      ? `FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nEXPOSE 3000\nCMD ["node", "server.js"] # fixed-${ident}`
      : family === 'hcl'
        ? `variable "fixed_${ident}" {\n  type    = string\n  default = "safe"\n}`
        : family === 'doc'
          ? `## Fixed Guide: ${concept.en}\n\n\`\`\`txt\n${ident}: verified\n\`\`\`\n`
          : `config:\n  status: "fixed"\n  topic: "${ident}"\n  secure: true`;

    const sol3 = family === 'dockerfile'
      ? `FROM python:3.12-slim\nWORKDIR /srv\n# ${sc.en}\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCMD ["python", "main.py"]`
      : family === 'hcl'
        ? `resource "local_file" "${ident}" {\n  filename = "${sc.idPrefix}_${lv}.cfg"\n  content  = "${tagText}"\n}`
        : family === 'doc'
          ? `## ${sc.en} (${lv})\n\n| Key | Value |\n| --- | --- |\n| Topic | ${ident} |\n`
          : `${sc.idPrefix}:\n  topic: "${ident}"\n  replicas: 2\n  timeout_ms: 5000`;

    return [
      {
        id: 'write',
        kind: 'write',
        titleAr: `1. كتابة تهيئة ${label}: «${concept.ar}»`,
        titleEn: `1. Author ${label}: "${concept.en}"`,
        promptAr: `اكتب ملف ${label} منظماً يطبّق قاعدة «${tagText}» ويحمل المعرف \`${ident}\`.`,
        promptEn: `Author valid ${label} configuration encoding rule "${tagText}" with "${ident}".`,
        starter: `# ${label}: ${concept.ar}\n`,
        solution: sol1,
        checks: [
          { id: 'c_id', ar: `تضمين المعرف ${ident}`, en: `Include ${ident}`, re: new RegExp(escRe(ident), 'i') },
          { id: 'c_syn', ar: `استخدام صيغة ${label} الصحيحة`, en: `Valid ${label} structure`, re: family === 'dockerfile' ? /^FROM\s+\S+/m : family === 'hcl' ? /\b(variable|resource|output)\b/ : /\S{5,}/ },
        ],
      },
      {
        id: 'fix',
        kind: 'fix',
        titleAr: `2. إصلاح الإعداد المعطوب: «${concept.ar}»`,
        titleEn: `2. Repair Misconfiguration: "${concept.en}"`,
        promptAr: `تخلص من وسم الخطأ \`broken_legacy\` واضبط التهيئة الآمنة الصحيحة لـ \`${ident}\`.`,
        promptEn: `Remove \`broken_legacy\` and supply the hardened ${label} configuration for \`${ident}\`.`,
        starter: `# BUGGY CONFIG: remove broken_legacy\nbroken_legacy: true\n`,
        solution: sol2,
        forbidRe: /broken_legacy/,
        checks: [
          { id: 'c_id', ar: `وجود الإعداد النظيف لـ ${ident}`, en: `Include clean ${ident}`, re: new RegExp(escRe(ident), 'i') },
          { id: 'c_ok', ar: 'إزالة الإعداد الخاطئ broken_legacy', en: 'Remove broken_legacy', re: /\S{8,}/ },
        ],
      },
      {
        id: 'apply',
        kind: 'apply',
        titleAr: `3. تطبيق عملي لمشروع «${sc.ar}»`,
        titleEn: `3. Apply to "${sc.en}"`,
        promptAr: `كوّن ملف ${label} لمحور ${sc.ar} يتضمن اسم الحزمة/الخدمة \`${ident}\`.`,
        promptEn: `Build ${label} manifest for ${sc.en} declaring "${ident}".`,
        starter: `# Scenario: ${sc.en}\n`,
        solution: sol3,
        checks: [
          { id: 'c_id', ar: `ربط السيناريو بـ ${ident}`, en: `Bind "${ident}"`, re: new RegExp(escRe(ident), 'i') },
          { id: 'c_min', ar: 'كتابة تعريف مكتمل وصالح', en: 'Complete valid manifest', re: family === 'dockerfile' ? /^(CMD|RUN|ENTRYPOINT)\s+/m : /[:=#]/ },
        ],
      },
    ];
  }

  // General-purpose programming families (js, ts, python, rust, go, cpp, java, csharp, kotlin, swift, dart, php, ruby, shell, lua, solidity, functional)
  const makeProgram = (name, bodyTag, val) => {
    if (family === 'python') {
      return `def ${name}(value):\n    # ${bodyTag}\n    return f"${val}:{value}"\n\nprint(${name}(${lv}))`;
    }
    if (family === 'rust') {
      return `fn ${name}(value: i32) -> String {\n    // ${bodyTag}\n    format!("${val}:{}", value)\n}\n\nfn main() {\n    println!("{}", ${name}(${lv}));\n}`;
    }
    if (family === 'go') {
      return `package main\nimport "fmt"\n\nfunc ${name}(value int) string {\n    // ${bodyTag}\n    return fmt.Sprintf("${val}:%d", value)\n}\n\nfunc main() {\n    fmt.Println(${name}(${lv}))\n}`;
    }
    if (family === 'cpp') {
      return `#include <iostream>\n#include <string>\nstd::string ${name}(int v) {\n    // ${bodyTag}\n    return "${val}:" + std::to_string(v);\n}\nint main() {\n    std::cout << ${name}(${lv}) << std::endl;\n    return 0;\n}`;
    }
    if (family === 'java') {
      return `public class Lesson_${lv} {\n    public static String ${name}(int v) {\n        // ${bodyTag}\n        return "${val}:" + v;\n    }\n    public static void main(String[] args) {\n        System.out.println(${name}(${lv}));\n    }\n}`;
    }
    if (family === 'csharp') {
      return `using System;\nclass Lesson_${lv} {\n    static string ${name}(int v) {\n        // ${bodyTag}\n        return $"${val}:{v}";\n    }\n    static void Main() {\n        Console.WriteLine(${name}(${lv}));\n    }\n}`;
    }
    if (family === 'kotlin') {
      return `fun ${name}(v: Int): String {\n    // ${bodyTag}\n    return "${val}:$v"\n}\nfun main() {\n    println(${name}(${lv}))\n}`;
    }
    if (family === 'swift') {
      return `func ${name}(_ v: Int) -> String {\n    // ${bodyTag}\n    return "${val}:\\(v)"\n}\nprint(${name}(${lv}))`;
    }
    if (family === 'dart') {
      return `String ${name}(int v) {\n  // ${bodyTag}\n  return "${val}:$v";\n}\nvoid main() {\n  print(${name}(${lv}));\n}`;
    }
    if (family === 'php') {
      return `<?php\nfunction ${name}($v) {\n    // ${bodyTag}\n    return "${val}:" . $v;\n}\necho ${name}(${lv});`;
    }
    if (family === 'ruby') {
      return `def ${name}(v)\n  # ${bodyTag}\n  "${val}:#{v}"\nend\n\nputs(${name}(${lv}))`;
    }
    if (family === 'lua') {
      return `local function ${name}(v)\n  -- ${bodyTag}\n  return "${val}:" .. tostring(v)\nend\n\nprint(${name}(${lv}))`;
    }
    if (family === 'shell') {
      return langId === 'powershell'
        ? `function ${name}($v) {\n  # ${bodyTag}\n  return "${val}:$v"\n}\nWrite-Output (${name} ${lv})`
        : `${name}() {\n  # ${bodyTag}\n  echo "${val}:$1"\n}\n${name} ${lv}`;
    }
    if (family === 'solidity') {
      return `// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\ncontract Lesson_${lv} {\n    function ${name}(uint256 v) public pure returns (uint256) {\n        // ${bodyTag}\n        return v + 1;\n    }\n}`;
    }
    if (family === 'functional') {
      return `-- ${bodyTag}\n${name} :: Int -> Int\n${name} v = v + ${lv}\n-- result: "${val}"`;
    }
    // JS / TS
    const sig = isTs ? `(v: number): string` : `(v)`;
    return `function ${name}${sig} {\n  // ${bodyTag}\n  return \`${val}:\${v}\`;\n}\nconsole.log(${name}(${lv}));`;
  };

  const outCheckRe =
    family === 'python' || family === 'swift' || family === 'dart' || family === 'lua'
      ? /\bprint\s*\(/
      : family === 'rust'
        ? /\bprintln!\s*\(/
        : family === 'go'
          ? /\bfmt\.Println\s*\(/
          : family === 'cpp'
            ? /(std::cout|printf)/
            : family === 'java'
              ? /(System\.out\.println|System\.debug|println)/
              : family === 'csharp'
                ? /(Console\.WriteLine|Message)/
                : family === 'kotlin'
                  ? /\bprintln\s*\(/
                  : family === 'php'
                    ? /\becho\b/
                    : family === 'ruby'
                      ? /\bputs\b/
                      : family === 'shell'
                        ? /(echo|Write-Output)/i
                        : family === 'solidity'
                          ? /\bcontract\b/
                          : family === 'functional'
                            ? /--\s*result:/
                            : /\bconsole\.log\s*\(/;

  const fnIdent1 = `${ident}_rule`;
  const fnIdent2 = `fix_${ident}`;
  const fnIdent3 = `${fnName}`;

  const starter1 = family === 'python'
    ? `# ${label} — ${concept.ar}\n# TODO: def ${fnIdent1}(value):\n`
    : `// ${label} — ${concept.ar}\n// TODO: ${fnIdent1} (${tagText})\n`;

  const starter2 = family === 'python'
    ? `# BUGGY CODE (${concept.id}): replace broken_legacy_call with fixed ${fnIdent2}\ndef broken_legacy_call():\n    return "broken"\n`
    : `// BUGGY CODE (${concept.id}): replace brokenLegacyCall with fixed ${fnIdent2}\n// broken pattern: ${safeSingleLineBad}\n`;

  const starter3 = family === 'python'
    ? `# ${sc.en}: def ${fnIdent3}(value):\n`
    : `// ${sc.en}: implement ${fnIdent3} applying ${concept.en}\n`;

  return [
    {
      id: 'write',
      kind: 'write',
      titleAr: `1. كتابة دالة: تطبيق «${concept.ar}»`,
      titleEn: `1. Write Code: Implement "${concept.en}"`,
      promptAr: `اكتب الدالة \`${fnIdent1}\` بلغة ${label} لتنفيذ القاعدة (${tagText}) مع طباعة الناتج.`,
      promptEn: `Write function \`${fnIdent1}\` in ${label} implementing "${tagText}" and output the result.`,
      starter: starter1,
      solution: makeProgram(fnIdent1, safeSingleLineGood, ident),
      checks: [
        { id: 'c_fn', ar: `تعريف الدالة ${fnIdent1}`, en: `Define ${fnIdent1}`, re: new RegExp(`\\b${escRe(fnIdent1)}\\b`) },
        { id: 'c_out', ar: `استخدام الطباعة أو الإرجاع السليم في ${label}`, en: `Use valid ${label} output/return`, re: outCheckRe },
      ],
    },
    {
      id: 'fix',
      kind: 'fix',
      titleAr: `2. إصلاح الخلل: معالجة فخ «${concept.ar}»`,
      titleEn: `2. Debug & Fix: "${concept.en}"`,
      promptAr: `أزل الدالة المعطوبة واستبدلها بـ \`${fnIdent2}\` وفق النمط السليم (${tagText}) دون أخطاء نحوية.`,
      promptEn: `Remove the broken snippet and write clean \`${fnIdent2}\` following "${tagText}".`,
      starter: starter2,
      solution: makeProgram(fnIdent2, safeSingleLineGood, `${ident}_ok`),
      forbidRe: /(broken_legacy_call|brokenLegacyCall)/,
      checks: [
        { id: 'c_fn2', ar: `كتابة الدالة المصححة ${fnIdent2}`, en: `Implement fixed ${fnIdent2}`, re: new RegExp(`\\b${escRe(fnIdent2)}\\b`) },
        { id: 'c_out2', ar: 'إخراج النتيجة المصححة بوضوح', en: 'Output fixed result', re: outCheckRe },
      ],
    },
    {
      id: 'apply',
      kind: 'apply',
      titleAr: `3. تطبيق على محور «${sc.ar}»`,
      titleEn: `3. Apply to "${sc.en}"`,
      promptAr: `أنشئ وحدة \`${fnIdent3}\` لمشروع ${sc.ar} ومرّر لها الرقم ${lv} ثم اطبع النتيجة النهائية.`,
      promptEn: `Implement \`${fnIdent3}\` for "${sc.en}", pass ${lv}, and output the result.`,
      starter: starter3,
      solution: makeProgram(fnIdent3, `${sc.en} -> ${tagText}`, sc.idPrefix),
      checks: [
        { id: 'c_fn3', ar: `تعريف ${fnIdent3}`, en: `Define ${fnIdent3}`, re: new RegExp(`\\b${escRe(fnIdent3)}\\b`) },
        { id: 'c_val', ar: `تمرير القيمة ${lv} وطباعة الناتج`, en: `Pass ${lv} and output`, re: outCheckRe },
      ],
    },
  ];
}

// Build 3 unique MCQs strictly derived from this single concept (no cross-level leak!)
function buildConceptMcqs(concept, label, lv, isEn) {
  const explain = isEn ? concept.explainEn : concept.explainAr;
  const trap = isEn ? concept.trapEn : concept.trapAr;
  const falseClaim = isEn ? concept.falseClaimEn : concept.falseClaimAr;
  const good = concept.goodExpr || concept.syntaxTag;
  const bad = concept.badExpr || '/* antipattern */';

  const q1RawOptions = isEn
    ? [
        { text: explain, ok: true },
        { text: falseClaim, ok: false },
        { text: `Always ignore ${concept.syntaxTag} and rely solely on ad-hoc shortcuts.`, ok: false },
        { text: `Only apply ${concept.syntaxTag} after deploying broken code to production.`, ok: false },
      ]
    : [
        { text: explain, ok: true },
        { text: falseClaim, ok: false },
        { text: `تجاهل ${concept.syntaxTag} تماماً والاعتماد على حلول عشوائية غير موثقة.`, ok: false },
        { text: `تطبيق هذه القاعدة فقط بعد حدوث الأعطال في بيئة الإنتاج النهائية.`, ok: false },
      ];
  const q1Shuffled = deterministicShuffle(q1RawOptions, lv * 17 + 1);
  const q1CorrectIdx = q1Shuffled.findIndex((o) => o.ok);

  const q2RawOptions = [
    { text: good, ok: true },
    { text: bad === good ? `// avoid: ${bad}` : bad, ok: false },
    { text: isEn ? `// skip validation for ${concept.syntaxTag}` : `// تجاهل التحقق لـ ${concept.syntaxTag}`, ok: false },
    { text: isEn ? `// hardcoded magic bypass (${lv})` : `// تجاوز مؤقت غير آمن (${lv})`, ok: false },
  ];
  const q2Shuffled = deterministicShuffle(q2RawOptions, lv * 31 + 3);
  const q2CorrectIdx = q2Shuffled.findIndex((o) => o.ok);

  const q3RawOptions = isEn
    ? [
        { text: trap, ok: true },
        { text: `None — ${label} runtimes automatically rewrite all mistakes silently.`, ok: false },
        { text: `Using ${concept.syntaxTag} slows down execution by 100x with zero benefit.`, ok: false },
        { text: `Deleting documentation comments eliminates this entire error class.`, ok: false },
      ]
    : [
        { text: trap, ok: true },
        { text: `لا يوجد أي تأثير — محرك ${label} يصحح كل الأخطاء المماثلة صامتاً.`, ok: false },
        { text: `استخدام ${concept.syntaxTag} يبطئ البرنامج 100 ضعف بلا أي فائدة.`, ok: false },
        { text: `حذف التعليقات من الملف يزيل هذا الخطأ تلقائياً.`, ok: false },
      ];
  const q3Shuffled = deterministicShuffle(q3RawOptions, lv * 43 + 7);
  const q3CorrectIdx = q3Shuffled.findIndex((o) => o.ok);

  return [
    {
      id: `mcq_${concept.id}_1`,
      question: isEn
        ? `Which statement accurately describes the core rule of "${concept.en}" in ${label}?`
        : `أي عبارة تصف القاعدة الصحيحة لمفهوم «${concept.ar}» في ${label}؟`,
      options: q1Shuffled.map((o) => o.text),
      correctIndex: q1CorrectIdx,
      explanation: explain,
    },
    {
      id: `mcq_${concept.id}_2`,
      question: isEn
        ? `Which snippet represents the recommended clean pattern for "${concept.syntaxTag}"?`
        : `أي نمط يمثل التطبيق السليم والموصى به لـ «${concept.syntaxTag}»؟`,
      options: q2Shuffled.map((o) => o.text),
      correctIndex: q2CorrectIdx,
      explanation: `${explain} (${good})`,
    },
    {
      id: `mcq_${concept.id}_3`,
      question: isEn
        ? `What pitfall must you watch out for when practicing "${concept.en}"?`
        : `ما الفخ أو الخطأ الشائع الذي يحذر منه درس «${concept.ar}»؟`,
      options: q3Shuffled.map((o) => o.text),
      correctIndex: q3CorrectIdx,
      explanation: trap,
    },
  ];
}

// Build 3 True/False questions strictly tied to this concept (mixed true/false answers!)
function buildConceptTrueFalse(concept, label, lv, isEn) {
  const explain = isEn ? concept.explainEn : concept.explainAr;
  const trap = isEn ? concept.trapEn : concept.trapAr;
  const falseClaim = isEn ? concept.falseClaimEn : concept.falseClaimAr;
  const thirdIsTrue = lv % 2 === 1;

  return [
    {
      id: `tf_${concept.id}_1`,
      statement: falseClaim,
      correctAnswer: false,
      explanation: `${explain} — ${trap}`,
    },
    {
      id: `tf_${concept.id}_2`,
      statement: explain,
      correctAnswer: true,
      explanation: isEn
        ? `Correct! This is the foundational rule for ${concept.en} in ${label}.`
        : `صحيح! هذه هي القاعدة الأساسية لمفهوم «${concept.ar}» في ${label}.`,
    },
    {
      id: `tf_${concept.id}_3`,
      statement: thirdIsTrue
        ? (isEn
          ? `Important pitfall check: ${trap}`
          : `انتباه برمجي مهم: ${trap}`)
        : (isEn
          ? `Even if you hit the mistake "${trap}", ${label} never needs adjustment because "${concept.badExpr}" works identically.`
          : `حتى مع الوقوع في خطأ «${trap}»، لا تحتاج لتعديل النمط "${concept.badExpr}" لأن النتيجة متطابقة دائماً.`),
      correctAnswer: thirdIsTrue,
      explanation: trap,
    },
  ];
}

export function buildConceptLesson(langId, levelNumber, totalLevels, concept, locale = 'ar') {
  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  const label = meta?.label || String(langId || '').toUpperCase();
  const family = meta?.syntaxFamily || null;
  const sc = SCENARIO_POOLS[(levelNumber - 1) % SCENARIO_POOLS.length];
  const tierLabel = TIER_META[isEn ? 'en' : 'ar'][concept.tier] || TIER_META[isEn ? 'en' : 'ar'].intermediate;

  // Caller passes syntaxFamily explicitly or we infer via buildConceptDrills argument
  const drills = buildConceptDrills(family || 'js', langId, concept, sc, levelNumber, label);
  const mcq = buildConceptMcqs(concept, label, levelNumber, isEn);
  const tf = buildConceptTrueFalse(concept, label, levelNumber, isEn);

  const title = isEn
    ? `Level ${levelNumber}: ${concept.en}`
    : `المستوى ${levelNumber}: ${concept.ar}`;

  const explanation = isEn
    ? `${concept.explainEn}\n\nPitfall to Avoid: ${concept.trapEn}\nClean Example: ${concept.goodExpr}\nAnti-Pattern: ${concept.badExpr}`
    : `${concept.explainAr}\n\nفخ شائع يجب تجنبه: ${concept.trapAr}\nالنمط السليم: ${concept.goodExpr}\nالنمط الخاطئ: ${concept.badExpr}`;

  const task = isEn
    ? `Master "${concept.en}" (${concept.syntaxTag}) by completing the 3 multiple-choice questions, 3 True/False checks, and 3 coding drills below.`
    : `أتقن مفهوم «${concept.ar}» (${concept.syntaxTag}) عبر حل أسئلة الاختيار من متعدد (3)، والصح والخطأ (3)، وتدريبات الكتابة وإصلاح الأخطاء (3) أدناه.`;

  const hint = isEn
    ? `Key pattern: ${concept.syntaxTag} -> ${concept.goodExpr}`
    : `المفتاح الرئيسي: ${concept.syntaxTag} ← ${concept.goodExpr}`;

  return {
    langId,
    levelNumber,
    totalLevels,
    isExam: false,
    conceptId: concept.id,
    syntaxTag: concept.syntaxTag,
    tier: concept.tier,
    tierLabel,
    title,
    explanation,
    rule: isEn ? concept.explainEn : concept.explainAr,
    trap: isEn ? concept.trapEn : concept.trapAr,
    goodExpr: concept.goodExpr,
    badExpr: concept.badExpr,
    task,
    hint,
    mcq,
    tf,
    drills,
    // Backwards-compatible top-level single drill aliases
    starterCode: drills[0].starter,
    solution: drills[0].solution,
    checks: drills[0].checks,
  };
}

// Inject authentic family override neatly so buildConceptLesson receives the exact family
export function buildConceptLessonForFamily(family, langId, levelNumber, totalLevels, concept, locale = 'ar') {
  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  const label = meta?.label || String(langId || '').toUpperCase();
  const sc = SCENARIO_POOLS[(levelNumber - 1) % SCENARIO_POOLS.length];
  const tierLabel = TIER_META[isEn ? 'en' : 'ar'][concept.tier] || TIER_META[isEn ? 'en' : 'ar'].intermediate;

  const drills = buildConceptDrills(family, langId, concept, sc, levelNumber, label);
  const mcq = buildConceptMcqs(concept, label, levelNumber, isEn);
  const tf = buildConceptTrueFalse(concept, label, levelNumber, isEn);

  const title = isEn
    ? `Level ${levelNumber}: ${concept.en}`
    : `المستوى ${levelNumber}: ${concept.ar}`;

  const explanation = isEn
    ? `${concept.explainEn}\n\nCommon Pitfall: ${concept.trapEn}\nModel Pattern: ${concept.goodExpr}`
    : `${concept.explainAr}\n\nالفخ الشائع: ${concept.trapAr}\nالصيغة النموذجية: ${concept.goodExpr}`;

  const task = isEn
    ? `Complete all exercises for "${concept.en}" (${concept.syntaxTag}): 3 MCQs, 3 True/False, and 3 coding drills.`
    : `أكمل جميع تدريبات مفهوم «${concept.ar}» (${concept.syntaxTag}): 3 أسئلة اختياري، و3 صح وخطأ، و3 تدريبات كتابة وتصحيح كود.`;

  const hint = isEn
    ? `Pattern: ${concept.syntaxTag} | Clean code: ${concept.goodExpr}`
    : `النمط: ${concept.syntaxTag} | الكود الصحيح: ${concept.goodExpr}`;

  return {
    langId,
    levelNumber,
    totalLevels,
    isExam: false,
    conceptId: concept.id,
    syntaxTag: concept.syntaxTag,
    tier: concept.tier,
    tierLabel,
    title,
    explanation,
    rule: isEn ? concept.explainEn : concept.explainAr,
    trap: isEn ? concept.trapEn : concept.trapAr,
    goodExpr: concept.goodExpr,
    badExpr: concept.badExpr,
    task,
    hint,
    mcq,
    tf,
    drills,
    starterCode: drills[0].starter,
    solution: drills[0].solution,
    checks: drills[0].checks,
  };
}

// Every 6th level (6, 12, 18, ...) is a Cumulative Exam synthesizing prior unit + earlier review
export function buildCumulativeExam(family, langId, levelNumber, totalLevels, conceptBank, locale = 'ar') {
  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  const label = meta?.label || String(langId || '').toUpperCase();
  const examNumber = Math.floor(levelNumber / 6);

  // Unit lessons covered directly before this exam: levels (lv-5)..(lv-1)
  const unitLessonLevels = [levelNumber - 5, levelNumber - 4, levelNumber - 3, levelNumber - 2, levelNumber - 1];
  const unitConcepts = unitLessonLevels.map((lvNum) => {
    const lessonIdx = lvNum - Math.floor((lvNum - 1) / 6) - 1;
    const concept = conceptBank[Math.max(0, Math.min(conceptBank.length - 1, lessonIdx))];
    return { lvNum, concept };
  });

  // Also sample 1 milestone review concept from earlier units when examNumber >= 2
  const milestoneConcepts = [];
  if (examNumber >= 2) {
    const earlierIdx = Math.max(0, Math.floor((examNumber - 1) * 2) % Math.max(1, unitConcepts[0].lvNum - 1));
    const earlierLv = Math.max(1, earlierIdx + 1 + Math.floor(earlierIdx / 5));
    const idx = earlierLv - Math.floor((earlierLv - 1) / 6) - 1;
    milestoneConcepts.push({
      lvNum: earlierLv,
      concept: conceptBank[Math.max(0, Math.min(conceptBank.length - 1, idx))],
    });
  }

  const covered = [...unitConcepts, ...milestoneConcepts];
  const highestTier = unitConcepts[unitConcepts.length - 1]?.concept?.tier || 'intermediate';
  const tierLabel = TIER_META[isEn ? 'en' : 'ar'][highestTier];

  // Build 5 distinct MCQs (one per concept in the unit)
  const mcq = unitConcepts.map(({ lvNum, concept }, idx) => {
    const baseMcqs = buildConceptMcqs(concept, label, lvNum + examNumber, isEn);
    const chosen = baseMcqs[idx % baseMcqs.length];
    return {
      ...chosen,
      id: `exam_${examNumber}_mcq_${idx + 1}`,
      question: isEn
        ? `[Unit Review Lv ${lvNum}] ${chosen.question}`
        : `[مراجعة المستوى ${lvNum}] ${chosen.question}`,
    };
  });

  // Build 4 distinct True/False questions spanning unit + milestone
  const tf = covered.slice(0, 4).map(({ lvNum, concept }, idx) => {
    const baseTfs = buildConceptTrueFalse(concept, label, lvNum + idx + examNumber, isEn);
    const chosen = baseTfs[(idx + examNumber) % baseTfs.length];
    return {
      ...chosen,
      id: `exam_${examNumber}_tf_${idx + 1}`,
      statement: isEn
        ? `[Lv ${lvNum}: ${concept.en}] ${chosen.statement}`
        : `[مستوى ${lvNum}: ${concept.ar}] ${chosen.statement}`,
    };
  });

  // Build 3 integrated coding drills covering start, bug-fix, and synthesis from the unit
  const firstC = unitConcepts[0].concept;
  const midC = unitConcepts[2].concept;
  const lastC = unitConcepts[4].concept;
  const sc = SCENARIO_POOLS[(examNumber - 1) % SCENARIO_POOLS.length];

  const d1 = buildConceptDrills(family, langId, firstC, sc, levelNumber, label)[0];
  const d2 = buildConceptDrills(family, langId, midC, sc, levelNumber, label)[1];
  const d3 = buildConceptDrills(family, langId, lastC, sc, levelNumber, label)[2];

  const drills = [
    {
      ...d1,
      id: 'exam_write',
      titleAr: `1. تطبيق عملي من الوحدة: ${firstC.ar}`,
      titleEn: `1. Unit Application: ${firstC.en}`,
    },
    {
      ...d2,
      id: 'exam_fix',
      titleAr: `2. تصحيح أخطاء شائعة: ${midC.ar}`,
      titleEn: `2. Unit Bug Diagnosis: ${midC.en}`,
    },
    {
      ...d3,
      id: 'exam_synth',
      titleAr: `3. التحدي التجميعي للوحدة ${examNumber}: ${lastC.ar}`,
      titleEn: `3. Unit ${examNumber} Synthesis: ${lastC.en}`,
    },
  ];

  const coveredNames = unitConcepts.map((u) => (isEn ? `${u.concept.en} (Lv ${u.lvNum})` : `${u.concept.ar} (م${u.lvNum})`));
  const title = isEn
    ? `Cumulative Exam #${examNumber} (Levels ${unitLessonLevels[0]}–${unitLessonLevels[4]})`
    : `الاختبار التراكمي #${examNumber} (مراجعة المستويات ${unitLessonLevels[0]}–${unitLessonLevels[4]})`;

  const explanation = isEn
    ? `Comprehensive checkpoint exam reviewing: ${coveredNames.join(' · ')}.${milestoneConcepts.length ? ` Plus earlier recall: ${milestoneConcepts[0].concept.en}.` : ''}`
    : `اختبار تقييمي شامل يجمع كل ما درسته في الوحدة (${coveredNames.join(' · ')})${milestoneConcepts.length ? ` مع مراجعة تراكمية لمفهوم «${milestoneConcepts[0].concept.ar}»` : ''} للتأكد من ثبات المعلومات قبل فتح الوحدة التالية.`;

  return {
    langId,
    levelNumber,
    totalLevels,
    isExam: true,
    examNumber,
    coveredLevels: unitLessonLevels,
    coveredTopics: coveredNames,
    conceptId: `exam_unit_${examNumber}`,
    syntaxTag: isEn ? `Unit ${examNumber} Checkpoint` : `اختبار الوحدة ${examNumber}`,
    tier: highestTier,
    tierLabel,
    title,
    explanation,
    rule: explanation,
    trap: isEn
      ? 'Review all 5 unit lessons before submitting; all exam sections count toward passing.'
      : 'تأكد من مراجعة مفاهيم الوحدة الـ 5 بدقة؛ تحسب درجات الاختياري والصح/خطأ والأكواد لفتح المرحلة التالية.',
    goodExpr: drills[2].solution,
    badExpr: midC.badExpr,
    task: isEn
      ? `Pass Cumulative Exam #${examNumber}: answer 5 review MCQs, 4 True/False checks, and solve 3 integrated ${label} coding drills.`
      : `اجتز الاختبار التراكمي #${examNumber}: أجب عن 5 أسئلة اختيارية، و4 أسئلة صح/خطأ، وأكمل 3 تدريبات برمجية بلغة ${label}.`,
    hint: isEn
      ? `Covers: ${unitConcepts.map((u) => u.concept.syntaxTag).join(', ')}`
      : `يغطي: ${unitConcepts.map((u) => u.concept.syntaxTag).join('، ')}`,
    mcq,
    tf,
    drills,
    starterCode: drills[0].starter,
    solution: drills[0].solution,
    checks: drills[0].checks,
  };
}

export function normalizeCodeSafe(code = '') {
  return String(code || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(?:^|\s)(?:\/\/|#|--).*$/gm, '')
    .replace(/['"`]/g, '"')
    .replace(/;+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function checkDelimitersBalanced(code = '') {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closeToOpen = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  let inQ = '';
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (inQ) {
      if (ch === '\\') { i++; continue; }
      if (ch === inQ) inQ = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inQ = ch;
    } else if (pairs[ch]) {
      stack.push(ch);
    } else if (closeToOpen[ch]) {
      if (!stack.length || stack[stack.length - 1] !== closeToOpen[ch]) return false;
      stack.pop();
    }
  }
  return !inQ && stack.length === 0;
}

export function gradeSingleDrill(langId, drill, userCode = '', locale = 'ar', diagnoseFn) {
  const isEn = locale === 'en';
  const raw = String(userCode || '');
  const trimmed = raw.trim();

  if (!trimmed) {
    return {
      passed: false,
      score: 0,
      matchType: 'empty',
      feedback: isEn ? 'Please write your code solution first.' : 'يرجى كتابة حلك البرمجي أولاً.',
      passedChecks: [],
      missingChecks: (drill?.checks || []).map((c) => (isEn ? c.en : c.ar)),
    };
  }

  const normUser = normalizeCodeSafe(raw);
  const normStarter = normalizeCodeSafe(drill?.starter || '');
  const normSol = normalizeCodeSafe(drill?.solution || '');

  if (normUser === normStarter && normUser !== normSol) {
    return {
      passed: false,
      score: 10,
      matchType: 'unchanged',
      feedback: isEn
        ? 'Starter template is unchanged. Implement the required change first.'
        : 'لم تعدّل الكود المبدئي بعد. نفّذ المطلوب ثم صحّح الإجابة.',
      passedChecks: [],
      missingChecks: (drill?.checks || []).map((c) => (isEn ? c.en : c.ar)),
    };
  }

  if (normUser && normSol && normUser === normSol) {
    return {
      passed: true,
      score: 100,
      matchType: 'exact',
      feedback: isEn ? 'Matches stored model solution (100%).' : 'مطابق للحل النموذجي المخزن (100%).',
      passedChecks: (drill?.checks || []).map((c) => (isEn ? c.en : c.ar)),
      missingChecks: [],
    };
  }

  const customMeta = getLangMeta(langId);
  const isCustomSyntaxFree = Boolean(customMeta?.isCustom && customMeta?.runMode === 'none');
  const balanced = isCustomSyntaxFree ? true : checkDelimitersBalanced(raw);
  const diags = !isCustomSyntaxFree && typeof diagnoseFn === 'function'
    ? diagnoseFn(raw, langId, locale).filter((d) => d.severity === 'error')
    : [];

  const checks = drill?.checks || [];
  const passedChecks = [];
  const missingChecks = [];

  const matchesStarter = normUser === normStarter;

  for (const c of checks) {
    const lbl = isEn ? c.en : c.ar;
    if (!matchesStarter && c.re && c.re.test(raw)) passedChecks.push(lbl);
    else missingChecks.push(lbl);
  }

  if (drill?.forbidRe && drill.forbidRe.test(raw)) {
    missingChecks.push(
      isEn
        ? 'Remove the legacy/broken pattern from starter code'
        : 'أزل النمط القديم المعطوب من الكود المبدئي'
    );
  }

  if (!balanced || diags.length > 0) {
    missingChecks.push(
      isEn
        ? 'Fix syntax error or unclosed brackets/quotes'
        : 'أصلح الخطأ النحوي أو الأقواس وعلامات التنصيص غير المغلقة'
    );
  }

  const totalW = checks.length + 1;
  const earnedW = passedChecks.length + (balanced && diags.length === 0 ? 1 : 0);
  const score = Math.max(0, Math.round(((earnedW - (drill?.forbidRe?.test(raw) ? 1 : 0)) / Math.max(1, totalW)) * 100));
  const passed = missingChecks.length === 0 && balanced && diags.length === 0 && score >= 85;

  return {
    passed,
    score,
    matchType: passed ? 'semantic' : 'partial',
    feedback: passed
      ? (isEn ? `Passed (${score}%).` : `إجابة صحيحة ومكتملة (${score}%).`)
      : (isEn ? `Needs fixes (${score}%).` : `يحتاج تعديلاً (${score}%).`),
    passedChecks,
    missingChecks,
  };
}

export function gradeFullLevelEngine(langId, level, submission = {}, locale = 'ar', diagnoseFn) {
  const isEn = locale === 'en';
  const mcqList = level?.mcq || [];
  const tfList = level?.tf || [];
  const drillList = level?.drills || [];

  const mcqAnswers = submission?.mcqAnswers || {};
  const tfAnswers = submission?.tfAnswers || {};
  const drillCodes = submission?.drillCodes || {};

  // Grade MCQs
  let mcqCorrect = 0;
  const mcqDetails = mcqList.map((q) => {
    const picked = mcqAnswers[q.id];
    const ok = typeof picked === 'number' && picked === q.correctIndex;
    if (ok) mcqCorrect += 1;
    return {
      id: q.id,
      answered: typeof picked === 'number',
      correct: ok,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    };
  });

  // Grade True/False
  let tfCorrect = 0;
  const tfDetails = tfList.map((q) => {
    const picked = tfAnswers[q.id];
    const ok = typeof picked === 'boolean' && picked === q.correctAnswer;
    if (ok) tfCorrect += 1;
    return {
      id: q.id,
      answered: typeof picked === 'boolean',
      correct: ok,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    };
  });

  // Grade Coding Drills
  const drillDetails = drillList.map((d, idx) => {
    const code = drillCodes[d.id] ?? (idx === 0 && submission.code !== undefined ? submission.code : d.starter);
    const res = gradeSingleDrill(langId, d, code, locale, diagnoseFn);
    return { id: d.id, title: isEn ? d.titleEn : d.titleAr, ...res };
  });

  const drillsPassed = drillDetails.filter((d) => d.passed).length;
  const avgDrillScore = drillDetails.length
    ? drillDetails.reduce((s, d) => s + d.score, 0) / drillDetails.length
    : 100;

  const mcqPct = mcqList.length ? (mcqCorrect / mcqList.length) * 100 : 100;
  const tfPct = tfList.length ? (tfCorrect / tfList.length) * 100 : 100;

  // Weighted final score: 25% MCQ + 20% True/False + 55% Coding Drills
  const score = Math.round(mcqPct * 0.25 + tfPct * 0.20 + avgDrillScore * 0.55);

  const minMcqOk = mcqList.length ? mcqCorrect >= Math.ceil(mcqList.length * 0.6) : true;
  const minTfOk = tfList.length ? tfCorrect >= Math.ceil(tfList.length * 0.6) : true;
  const allDrillsOk = drillsPassed === drillList.length;

  const passed = score >= 75 && minMcqOk && minTfOk && allDrillsOk;

  const issues = [];
  if (!minMcqOk) {
    issues.push(isEn ? `MCQs: ${mcqCorrect}/${mcqList.length}` : `الاختيار من متعدد: ${mcqCorrect}/${mcqList.length}`);
  }
  if (!minTfOk) {
    issues.push(isEn ? `True/False: ${tfCorrect}/${tfList.length}` : `الصح والخطأ: ${tfCorrect}/${tfList.length}`);
  }
  if (!allDrillsOk) {
    issues.push(
      isEn
        ? `Coding drills passed: ${drillsPassed}/${drillList.length}`
        : `التدريبات البرمجية المجتازة: ${drillsPassed}/${drillList.length}`
    );
  }

  const feedback = passed
    ? (isEn
      ? `Level Passed (${score}%)! All quizzes and coding drills verified against model solutions.`
      : `ممتاز! اجتزت المستوى بنجاح (${score}%) وتمت مطابقة الاختياري والصح والخطأ والأكواد مع الحلول النموذجية.`)
    : (isEn
      ? `Not passed yet (${score}%). Complete remaining items: ${issues.join(' · ')}.`
      : `لم يكتمل الاجتياز بعد (${score}%). راجع الأجزاء التالية: ${issues.join(' · ')}.`);

  return {
    passed,
    score,
    mcqCorrect,
    mcqTotal: mcqList.length,
    tfCorrect,
    tfTotal: tfList.length,
    drillsPassed,
    drillsTotal: drillList.length,
    mcqDetails,
    tfDetails,
    drillDetails,
    feedback,
  };
}

export function gradeQuickBlindTestEngine(langId, level, submission = {}, locale = 'ar') {
  const isEn = locale === 'en';
  const mcqList = level?.mcq || [];
  const tfList = level?.tf || [];
  const mcqAnswers = submission?.mcqAnswers || {};
  const tfAnswers = submission?.tfAnswers || {};

  let mcqCorrect = 0;
  let unanswered = 0;

  const mcqDetails = mcqList.map((q) => {
    const picked = mcqAnswers[q.id];
    const answered = typeof picked === 'number';
    if (!answered) unanswered += 1;
    const ok = answered && picked === q.correctIndex;
    if (ok) mcqCorrect += 1;
    return {
      id: q.id,
      answered,
      correct: ok,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    };
  });

  let tfCorrect = 0;
  const tfDetails = tfList.map((q) => {
    const picked = tfAnswers[q.id];
    const answered = typeof picked === 'boolean';
    if (!answered) unanswered += 1;
    const ok = answered && picked === q.correctAnswer;
    if (ok) tfCorrect += 1;
    return {
      id: q.id,
      answered,
      correct: ok,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    };
  });

  const totalQuestions = mcqList.length + tfList.length;
  const totalCorrect = mcqCorrect + tfCorrect;
  const score = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 100;
  const requiredCorrect =
    totalQuestions <= 6
      ? Math.max(1, totalQuestions - 1)
      : Math.ceil(totalQuestions * 0.85);
  const passed = unanswered === 0 && totalCorrect >= requiredCorrect;

  const feedback = passed
    ? (isEn
      ? `Quick Blind Test Passed (${totalCorrect}/${totalQuestions} · ${score}%)! Next level is now unlocked.`
      : `ممتاز! اجتزت الاختبار السريع بدون شرح (${totalCorrect} من ${totalQuestions} · ${score}%) وتم فتح المستوى التالي مباشرة.`)
    : (isEn
      ? `Quick Test Not Passed (${totalCorrect}/${totalQuestions} · ${score}%). Study the full explanation and complete all exercises to unlock the next level.`
      : `لم تجتز الاختبار السريع (${totalCorrect} من ${totalQuestions} · ${score}%). اقرأ الشرح الآن وأكمل التدريبات الكاملة لفتح المستوى التالي.`);

  return {
    passed,
    score,
    totalCorrect,
    totalQuestions,
    requiredCorrect,
    unanswered,
    mcqCorrect,
    mcqTotal: mcqList.length,
    tfCorrect,
    tfTotal: tfList.length,
    mcqDetails,
    tfDetails,
    feedback,
  };
}

