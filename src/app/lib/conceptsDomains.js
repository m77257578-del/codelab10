// Assembles verified non-repeating concept banks for every syntax family
import { GENERAL_CONCEPTS_A } from './conceptsGeneralA';
import { GENERAL_CONCEPTS_B } from './conceptsGeneralB';
import { GENERAL_CONCEPTS_C } from './conceptsGeneralC';
import { SQL_CONCEPTS } from './conceptsSql';
import { SQL_CONCEPTS_B } from './conceptsSqlB';
import { MARKUP_CONCEPTS } from './conceptsMarkup';
import { MARKUP_CONCEPTS_B } from './conceptsMarkupB';
import { STYLE_CONCEPTS } from './conceptsStyle';
import { STYLE_CONCEPTS_B } from './conceptsStyleB';
import { STYLE_CONCEPTS_C } from './conceptsStyleC';
import { INFRA_CONCEPTS } from './conceptsInfra';
import { INFRA_CONCEPTS_B } from './conceptsInfraB';
import { INFRA_CONCEPTS_C } from './conceptsInfraC';

function deriveGeneralCat(idx) {
  if (idx < 25) return 'intro';
  if (idx < 50) return 'types';
  if (idx < 75) return 'ops';
  if (idx < 100) return 'flow';
  if (idx < 124) return 'strings';
  if (idx < 149) return 'arrays';
  if (idx < 174) return 'alg';
  if (idx < 212) return 'fn';
  if (idx < 238) return 'class';
  if (idx < 263) return 'error';
  if (idx < 282) return 'sec';
  return 'arch';
}

function normalizeConcept(item, idx, forcedCat = null) {
  const cat = item.cat || forcedCat || deriveGeneralCat(idx);
  const syntaxTag = item.syntaxTag || item.sym || item.en || item.id;
  const explainAr = item.explainAr || item.ruleAr || item.ar || '';
  const explainEn = item.explainEn || item.ruleEn || item.en || '';
  const falseClaimAr =
    item.falseClaimAr ||
    item.wrongAr ||
    `تجاهل ${syntaxTag} لا يؤثر أبداً على جودة التنفيذ أو صحة النتائج.`;
  const falseClaimEn =
    item.falseClaimEn ||
    item.wrongEn ||
    `Ignoring ${syntaxTag} has zero impact on correctness or runtime safety.`;

  return {
    ...item,
    cat,
    syntaxTag,
    explainAr,
    explainEn,
    falseClaimAr,
    falseClaimEn,
  };
}

// 300 exact unique non-repeating General-Purpose concepts (Zero -> Pro)
export const GENERAL_CONCEPTS_ALL = [
  ...GENERAL_CONCEPTS_A,
  ...GENERAL_CONCEPTS_B,
  ...GENERAL_CONCEPTS_C,
].map((item, idx) => normalizeConcept(item, idx));

// 100 exact unique non-repeating SQL / Database concepts
export const SQL_CONCEPTS_ALL = [
  ...SQL_CONCEPTS,
  ...SQL_CONCEPTS_B,
].map((item, idx) => normalizeConcept(item, idx, 'sql'));

// 118 exact unique non-repeating Markup / HTML / Template / A11y concepts
export const MARKUP_CONCEPTS_ALL = [
  ...MARKUP_CONCEPTS,
  ...MARKUP_CONCEPTS_B,
].map((item, idx) => normalizeConcept(item, idx, 'markup'));

// 100 exact unique non-repeating CSS / Style / Design Token concepts
export const STYLE_CONCEPTS_ALL = [
  ...STYLE_CONCEPTS,
  ...STYLE_CONCEPTS_B,
  ...STYLE_CONCEPTS_C,
].map((item, idx) => normalizeConcept(item, idx, 'style'));

// Curated 18 non-overlapping production/security/observability/versioning concepts from GENERAL_CONCEPTS_C
// paired with the 82 pure Infra/YAML/JSON/Docker/HCL/Docs concepts = 100 exact unique concepts
const INFRA_EXTRA_IDS = new Set([
  'secrets_env_never_client',
  'password_hashing_salt',
  'timing_safe_compare',
  'path_traversal_sanitize',
  'ssrf_url_allowlist',
  'redos_regex_safety',
  'http_caching_etag',
  'schema_migration_versioning',
  'feature_flags_rollout',
  'semantic_versioning_semver',
  'deterministic_builds_lockfiles',
  'observability_metrics_traces',
  'clean_shutdown_sigterm',
  'contract_schema_validation',
  'health_readiness_probes',
  'idempotency_retry_safety',
  'structured_logging_context',
  'production_release_checklist',
]);

const INFRA_BASE = [...INFRA_CONCEPTS, ...INFRA_CONCEPTS_B, ...INFRA_CONCEPTS_C];
const INFRA_SHARED_PROD = GENERAL_CONCEPTS_C.filter((item) => INFRA_EXTRA_IDS.has(item.id));

// Insert the 18 shared production/security concepts right before the final infra audit checklist
export const INFRA_CONCEPTS_ALL = [
  ...INFRA_BASE.slice(0, -1),
  ...INFRA_SHARED_PROD,
  INFRA_BASE[INFRA_BASE.length - 1],
].map((item, idx) => normalizeConcept(item, idx, 'infra'));

export function getConceptBankForFamily(family = 'js') {
  const f = String(family || 'js').toLowerCase();
  if (f === 'sql') return SQL_CONCEPTS_ALL;
  if (f === 'markup') return MARKUP_CONCEPTS_ALL;
  if (f === 'style') return STYLE_CONCEPTS_ALL;
  if (f === 'yaml' || f === 'json' || f === 'dockerfile' || f === 'hcl' || f === 'doc') {
    return INFRA_CONCEPTS_ALL;
  }
  return GENERAL_CONCEPTS_ALL;
}
