// Interactive Zero-to-Pro Curriculum & Strict Sequential Mastery Engine
// Zero-repetition 1:1 concept-to-lesson mapping across all 300 languages/technologies,
// every 6th level = Cumulative Exam, strict level lock, and multi-format grading.

import { getLangMeta } from './workspaces';
import { diagnose } from './diagnostics';
import { getConceptBankForFamily } from './conceptsDomains';
import {
  buildConceptLessonForFamily,
  buildCumulativeExam,
  gradeSingleDrill,
  gradeFullLevelEngine,
  gradeQuickBlindTestEngine,
} from './curriculumEngine';

const DOMAIN_FAMILIES_100 = new Set(['sql', 'style', 'yaml', 'json', 'dockerfile', 'hcl', 'doc']);

// Determine the authentic syntax family for any of the 300 languages
export function getLangSyntaxFamily(langId = 'js') {
  const id = String(langId || 'js').toLowerCase();
  if (['html', 'tailwind', 'bootstrap', 'alpine', 'htmx', 'vue', 'nuxt', 'svelte', 'sveltekit', 'astro', 'handlebars', 'ejs', 'jinja', 'nunjucks', 'mustache', 'liquid', 'twig', 'razor', 'erb', 'marko', 'svg', 'xml', 'xslt'].includes(id)) return 'markup';
  if (['css', 'scss', 'less', 'stylus', 'postcss', 'cssmodules'].includes(id)) return 'style';
  if (['sql', 'postgresql', 'mysql', 'sqlite', 'plsql', 'tsql', 'duckdb', 'dbt'].includes(id)) return 'sql';
  if (['json', 'json5', 'jsonc', 'jsonld', 'jupyter', 'avro', 'onnx'].includes(id)) return 'json';
  if (['yaml', 'dockercompose', 'kubernetes', 'helm', 'cloudformation', 'awssam', 'serverless', 'ansible', 'githubactions', 'gitlabci', 'circleci', 'openapi', 'asyncapi', 'traefik', 'envoy'].includes(id)) return 'yaml';
  if (['dockerfile'].includes(id)) return 'dockerfile';
  if (['terraform', 'opentofu', 'packer', 'bicep', 'cue', 'jsonnet', 'nix'].includes(id)) return 'hcl';
  if (['markdown', 'mdx', 'asciidoc', 'rst', 'org', 'latex', 'typst'].includes(id)) return 'doc';
  if (['python', 'fastapi', 'django', 'flask', 'pytorch', 'tensorflow', 'keras', 'jax', 'sklearn', 'pandas', 'numpy', 'huggingface', 'langchain', 'pyspark', 'polars', 'triton', 'sagemath', 'mojo', 'vyper', 'gdscript', 'renpy', 'starlark', 'meson', 'bazel'].includes(id)) return 'python';
  if (['rust', 'ink', 'anchor', 'move', 'cairo', 'sway', 'noir'].includes(id)) return 'rust';
  if (['go', 'gomod'].includes(id)) return 'go';
  if (['c', 'cpp', 'objcpp', 'cuda', 'opencl', 'wgsl', 'glsl', 'hlsl', 'angelscript', 'pike', 'd'].includes(id)) return 'cpp';
  if (['java', 'beanshell', 'apex', 'ballerina', 'groovy', 'gradle'].includes(id)) return 'java';
  if (['csharp', 'qsharp', 'vala'].includes(id)) return 'csharp';
  if (['kotlin', 'jetpackcompose'].includes(id)) return 'kotlin';
  if (['swift', 'swiftui'].includes(id)) return 'swift';
  if (['dart', 'flutter'].includes(id)) return 'dart';
  if (['php', 'blade'].includes(id)) return 'php';
  if (['ruby', 'crystal', 'elixir', 'vagrant'].includes(id)) return 'ruby';
  if (['bash', 'zsh', 'fish', 'nushell', 'awk', 'sed', 'expect', 'cron', 'powershell'].includes(id)) return 'shell';
  if (['lua', 'luau', 'love2d', 'pico8'].includes(id)) return 'lua';
  if (['solidity', 'tact', 'yul', 'cadence', 'p4'].includes(id)) return 'solidity';
  if (['haskell', 'purescript', 'elm', 'ocaml', 'fsharp', 'erlang', 'clojure', 'lisp', 'scheme', 'racket', 'idris', 'coq', 'lean', 'agda', 'clarity'].includes(id)) return 'functional';
  return 'js';
}

export function getLanguageLevelCount(langId = 'js') {
  const meta = getLangMeta(langId);
  if (meta?.isCustom) {
    return meta.hasLevels && Array.isArray(meta.levels) ? meta.levels.length : 0;
  }

  const id = String(langId || 'js').toLowerCase();
  const family = getLangSyntaxFamily(id);

  // Domain-specific tracks: 100 unique domain lessons + 20 cumulative exams = 120 levels
  if (DOMAIN_FAMILIES_100.has(family)) {
    return 120;
  }

  // Markup family has 118 unique concepts -> 115 unique lessons + 23 cumulative exams = 138 levels
  if (family === 'markup') {
    return 138;
  }

  // Every general-purpose language gets the complete 360-level track (300 unique lessons + 60 cumulative exams)
  return 360;
}

// Strict sequential lock helpers
export function isLevelUnlocked(levelNumber, completedLevels = []) {
  const lv = Math.max(1, Math.floor(Number(levelNumber) || 1));
  if (lv <= 1) return true;
  const done = new Set((completedLevels || []).map((n) => Number(n)));
  for (let i = 1; i < lv; i++) {
    if (!done.has(i)) return false;
  }
  return true;
}

export function getMaxUnlockedLevel(completedLevels = [], totalLevels = 120) {
  const done = new Set((completedLevels || []).map((n) => Number(n)));
  for (let i = 1; i <= totalLevels; i++) {
    if (!done.has(i)) return i;
  }
  return totalLevels;
}

const TIER_LABELS = {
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

function escapeRegexStr(s = '') {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildCustomCurriculumLevel(meta, levelNumber, locale = 'ar') {
  const isEn = locale === 'en';
  const list = Array.isArray(meta?.levels) ? meta.levels : [];
  if (!list.length) return null;
  const idx = Math.max(0, Math.min(list.length - 1, (Math.floor(Number(levelNumber) || 1)) - 1));
  const raw = list[idx] || {};
  const lv = idx + 1;

  const hasDrill = Boolean(String(raw.solution || '').trim() || String(raw.starterCode || '').trim() || String(raw.task || '').trim());
  const kwChecks = (Array.isArray(raw.checksKeywords) ? raw.checksKeywords : [])
    .filter(Boolean)
    .map((kw, kIdx) => ({
      id: `custom_chk_${lv}_${kIdx}`,
      ar: `استخدام "${kw}"`,
      en: `Include "${kw}"`,
      re: new RegExp(escapeRegexStr(kw), 'i'),
    }));

  const drills = hasDrill
    ? [{
        id: `custom_drill_${lv}`,
        kind: 'write',
        titleAr: 'التمرين العملي',
        titleEn: 'Coding Exercise',
        promptAr: raw.task || raw.title || `أكمل التمرين البرمجي للغة ${meta.label}`,
        promptEn: raw.task || raw.title || `Complete the coding exercise for ${meta.label}`,
        starter: raw.starterCode || '',
        solution: raw.solution || '',
        checks: kwChecks.length > 0
          ? kwChecks
          : [{ id: 'custom_nonempty', ar: 'كتابة الحل المطلوب', en: 'Write your code solution', re: /\S{2,}/ }],
      }]
    : [];

  return {
    langId: meta.id,
    levelNumber: lv,
    totalLevels: list.length,
    isExam: false,
    isCustomLevel: true,
    conceptId: `custom_${meta.id}_${lv}`,
    syntaxTag: raw.syntaxTag || `.${meta.ext}`,
    tier: 'zero',
    tierLabel: isEn ? 'Community Level' : 'مستوى مخصص',
    title: raw.title || (isEn ? `Level ${lv}` : `المستوى ${lv}`),
    explanation: raw.explanation || (isEn ? 'Follow the instructions below to complete this level.' : 'اتبع التعليمات أدناه لإتمام هذا المستوى.'),
    rule: raw.explanation || '',
    trap: '',
    goodExpr: raw.solution || '',
    badExpr: '',
    task: raw.task || (isEn ? 'Complete the quiz and exercise below.' : 'أكمل الأسئلة والتمرين التالي.'),
    hint: raw.hint || (raw.solution ? (isEn ? `Check solution structure: ${raw.solution.slice(0, 80)}` : `راجع بنية الحل المطلوب`) : ''),
    mcq: Array.isArray(raw.mcq) ? raw.mcq : [],
    tf: Array.isArray(raw.tf) ? raw.tf : [],
    drills,
    starterCode: drills[0]?.starter || '',
    solution: drills[0]?.solution || '',
    checks: drills[0]?.checks || [],
  };
}

export function getCurriculumLevel(langId = 'js', levelNumber = 1, locale = 'ar') {
  const meta = getLangMeta(langId);
  if (meta?.isCustom) {
    return buildCustomCurriculumLevel(meta, levelNumber, locale);
  }

  const totalLevels = getLanguageLevelCount(langId);
  const lv = Math.max(1, Math.min(totalLevels, Math.floor(Number(levelNumber) || 1)));
  const family = getLangSyntaxFamily(langId);
  const conceptBank = getConceptBankForFamily(family);

  // Every 6th level is a Cumulative Exam covering previous 5 lessons + milestone recall
  if (lv % 6 === 0) {
    return buildCumulativeExam(family, langId, lv, totalLevels, conceptBank, locale);
  }

  // Strict 1-to-1 unique concept mapping across all non-exam levels (zero repetition!)
  const lessonIdx = lv - Math.floor((lv - 1) / 6) - 1;
  const concept = conceptBank[Math.max(0, Math.min(conceptBank.length - 1, lessonIdx))];
  return buildConceptLessonForFamily(family, langId, lv, totalLevels, concept, locale);
}

export function getAllCurriculumLevelSummaries(langId = 'js', locale = 'ar') {
  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  if (meta?.isCustom) {
    if (!meta.hasLevels || !Array.isArray(meta.levels)) return [];
    return meta.levels.map((lv, idx) => ({
      levelNumber: idx + 1,
      isExam: false,
      examNumber: null,
      tier: 'zero',
      tierLabel: isEn ? 'Community Level' : 'مستوى مخصص',
      syntaxTag: lv.syntaxTag || `.${meta.ext}`,
      title: lv.title || (isEn ? `Level ${idx + 1}` : `المستوى ${idx + 1}`),
    }));
  }

  const totalLevels = getLanguageLevelCount(langId);
  const family = getLangSyntaxFamily(langId);
  const conceptBank = getConceptBankForFamily(family);
  const labels = TIER_LABELS[isEn ? 'en' : 'ar'];
  const list = [];

  for (let lv = 1; lv <= totalLevels; lv++) {
    if (lv % 6 === 0) {
      const examNumber = Math.floor(lv / 6);
      const fromLv = lv - 5;
      const toLv = lv - 1;
      const lastLessonIdx = toLv - Math.floor((toLv - 1) / 6) - 1;
      const lastConcept = conceptBank[Math.max(0, Math.min(conceptBank.length - 1, lastLessonIdx))];
      const tier = lastConcept?.tier || 'intermediate';
      list.push({
        levelNumber: lv,
        isExam: true,
        examNumber,
        tier,
        tierLabel: labels[tier] || labels.intermediate,
        syntaxTag: isEn ? `Unit ${examNumber} Checkpoint` : `اختبار الوحدة ${examNumber}`,
        title: isEn
          ? `Cumulative Exam #${examNumber} (Levels ${fromLv}–${toLv})`
          : `الاختبار التراكمي #${examNumber} (المستويات ${fromLv}–${toLv})`,
      });
    } else {
      const lessonIdx = lv - Math.floor((lv - 1) / 6) - 1;
      const concept = conceptBank[Math.max(0, Math.min(conceptBank.length - 1, lessonIdx))];
      const tier = concept?.tier || 'intermediate';
      list.push({
        levelNumber: lv,
        isExam: false,
        examNumber: null,
        tier,
        tierLabel: labels[tier] || labels.intermediate,
        syntaxTag: concept?.syntaxTag || '',
        title: isEn
          ? `Level ${lv}: ${concept?.en || ''}`
          : `المستوى ${lv}: ${concept?.ar || ''}`,
      });
    }
  }
  return list;
}

export function getCurriculumSummary(langId = 'js', locale = 'ar') {
  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  if (meta?.isCustom) {
    const totalLevels = meta.hasLevels && Array.isArray(meta.levels) ? meta.levels.length : 0;
    return {
      totalLevels,
      totalLessons: totalLevels,
      totalExams: 0,
      isCustom: true,
      tiers: totalLevels > 0
        ? [{ id: 'zero', label: isEn ? 'Community Track' : 'المستويات المخصصة', from: 1, to: totalLevels }]
        : [],
    };
  }

  const totalLevels = getLanguageLevelCount(langId);
  const totalExams = Math.floor(totalLevels / 6);
  const totalLessons = totalLevels - totalExams;
  const q1 = Math.floor(totalLevels * 0.25);
  const q2 = Math.floor(totalLevels * 0.55);
  const q3 = Math.floor(totalLevels * 0.8);
  return {
    totalLevels,
    totalLessons,
    totalExams,
    tiers: [
      { id: 'zero', label: TIER_LABELS[isEn ? 'en' : 'ar'].zero, from: 1, to: q1 },
      { id: 'intermediate', label: TIER_LABELS[isEn ? 'en' : 'ar'].intermediate, from: q1 + 1, to: q2 },
      { id: 'advanced', label: TIER_LABELS[isEn ? 'en' : 'ar'].advanced, from: q2 + 1, to: q3 },
      { id: 'pro', label: TIER_LABELS[isEn ? 'en' : 'ar'].pro, from: q3 + 1, to: totalLevels },
    ],
  };
}

export function gradeLevelAnswer(langId, level, userCode = '', locale = 'ar') {
  const firstDrill = level?.drills?.[0] || {
    starter: level?.starterCode || '',
    solution: level?.solution || '',
    checks: level?.checks || [],
  };
  return gradeSingleDrill(langId, firstDrill, userCode, locale, diagnose);
}

export function gradeFullLevel(langId, level, submission = {}, locale = 'ar') {
  return gradeFullLevelEngine(langId, level, submission, locale, diagnose);
}

export function gradeQuickBlindTest(langId, level, submission = {}, locale = 'ar') {
  return gradeQuickBlindTestEngine(langId, level, submission, locale);
}
