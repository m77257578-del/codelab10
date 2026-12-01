// Multi-Provider Browser-Direct BYOK AI Engine for CodeLab Marketplace & Plugins
// Supports 9 AI providers (Gemini, OpenAI, Claude, GitHub Copilot, Groq, OpenRouter, Mistral, DeepSeek, xAI Grok)
// Automatically discovers & selects the working model for the user's API key — zero manual model picking required.

const STORAGE_USER_GEMINI_KEY = 'codelab_user_gemini_api_key_v1'; // backwards compatibility
const STORAGE_USER_AI_PROVIDER = 'codelab_user_ai_provider_v1';
const STORAGE_USER_AI_KEYS_MAP = 'codelab_user_ai_keys_map_v1';

export const AI_PROVIDERS = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    badge: 'AIza...',
    docsUrl: 'aistudio.google.com',
    placeholder: 'AIzaSy...',
    descAr: 'مجاني عبر Google AI Studio — سريع جداً ويدعم العربية والكود.',
    descEn: 'Free tier via Google AI Studio — fast multimodal & code reasoning.',
  },
  {
    id: 'openai',
    name: 'OpenAI (ChatGPT)',
    badge: 'sk-...',
    docsUrl: 'platform.openai.com',
    placeholder: 'sk-proj-...',
    descAr: 'نماذج GPT من OpenAI — يختار أفضل نموذج متاح لمفتاحك تلقائياً.',
    descEn: 'OpenAI GPT models — automatically picks the best model enabled on your key.',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    badge: 'sk-ant-...',
    docsUrl: 'console.anthropic.com',
    placeholder: 'sk-ant-api03-...',
    descAr: 'نماذج Claude المتميزة في كتابة ومراجعة الأكواد.',
    descEn: 'Anthropic Claude models optimized for code review and architecture.',
  },
  {
    id: 'groq',
    name: 'Groq Cloud',
    badge: 'gsk_...',
    docsUrl: 'console.groq.com',
    placeholder: 'gsk_...',
    descAr: 'استجابة فائقة السرعة مع طبقة مجانية قوية (Llama / Qwen / DeepSeek).',
    descEn: 'Ultra-fast inference with generous free tier (Llama / Qwen / Mixtral).',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    badge: 'sk-or-...',
    docsUrl: 'openrouter.ai',
    placeholder: 'sk-or-v1-...',
    descAr: 'بوابة واحدة لأكثر من 200 نموذج مجاني ومدفوع بمفتاح واحد.',
    descEn: 'Unified gateway to 200+ free and frontier coding models with one key.',
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    badge: 'Mistral',
    docsUrl: 'console.mistral.ai',
    placeholder: 'mistral-key...',
    descAr: 'نماذج Codestral وMistral المتخصصة في البرمجة.',
    descEn: 'Codestral & Mistral coding models via direct API.',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    badge: 'sk-...',
    docsUrl: 'platform.deepseek.com',
    placeholder: 'sk-...',
    descAr: 'نماذج DeepSeek Chat & Coder القوية بتكلفة منخفضة جداً.',
    descEn: 'High-accuracy DeepSeek Coder & Chat models.',
  },
  {
    id: 'xai',
    name: 'xAI (Grok)',
    badge: 'xai-...',
    docsUrl: 'console.x.ai',
    placeholder: 'xai-...',
    descAr: 'نماذج Grok من xAI لكتابة وتحليل الأكواد.',
    descEn: 'xAI Grok models via OpenAI-compatible browser requests.',
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    badge: 'ghp_...',
    docsUrl: 'github.com/settings/tokens',
    placeholder: 'ghp_... / github_pat_...',
    descAr: 'نماذج GitHub Copilot و GitHub Models (GPT-4o / Claude / DeepSeek) برمز GitHub الشخصي.',
    descEn: 'GitHub Copilot & GitHub Models (GPT-4o / Claude / DeepSeek) via your GitHub token.',
  },
];

// Session cache of discovered working model per provider+key fingerprint
const discoveredModelCache = new Map();

export function detectProviderFromKey(rawKey = '') {
  const k = String(rawKey || '').trim();
  if (!k) return null;
  if (k.startsWith('AIza')) return 'gemini';
  if (k.startsWith('sk-ant-')) return 'anthropic';
  if (k.startsWith('gsk_')) return 'groq';
  if (k.startsWith('sk-or-')) return 'openrouter';
  if (k.startsWith('xai-')) return 'xai';
  if (k.startsWith('ghp_') || k.startsWith('github_pat_') || k.startsWith('gho_') || k.startsWith('ghu_')) return 'copilot';
  if (k.startsWith('sk-proj-') || k.startsWith('sk-')) return 'openai';
  return null;
}

export function loadActiveAiProvider() {
  if (typeof window === 'undefined') return 'gemini';
  try {
    const stored = String(localStorage.getItem(STORAGE_USER_AI_PROVIDER) || '').trim();
    if (AI_PROVIDERS.some((p) => p.id === stored)) return stored;
  } catch {}
  return 'gemini';
}

export function saveActiveAiProvider(providerId) {
  if (typeof window === 'undefined') return;
  const safe = AI_PROVIDERS.some((p) => p.id === providerId) ? providerId : 'gemini';
  try {
    localStorage.setItem(STORAGE_USER_AI_PROVIDER, safe);
  } catch {}
}

export function loadAiKeysMap() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_USER_AI_KEYS_MAP);
    const map = raw ? JSON.parse(raw) : {};
    const legacyGemini = String(localStorage.getItem(STORAGE_USER_GEMINI_KEY) || '').trim();
    if (legacyGemini && !map.gemini) {
      map.gemini = legacyGemini;
    }
    return map && typeof map === 'object' ? map : {};
  } catch {
    return {};
  }
}

export function saveAiKeyForProvider(providerId, rawKey) {
  if (typeof window === 'undefined') return {};
  const safeProvider = AI_PROVIDERS.some((p) => p.id === providerId) ? providerId : 'gemini';
  const trimmed = String(rawKey || '').trim();
  const map = loadAiKeysMap();
  if (!trimmed) delete map[safeProvider];
  else map[safeProvider] = trimmed;
  try {
    localStorage.setItem(STORAGE_USER_AI_KEYS_MAP, JSON.stringify(map));
    if (safeProvider === 'gemini') {
      if (!trimmed) localStorage.removeItem(STORAGE_USER_GEMINI_KEY);
      else localStorage.setItem(STORAGE_USER_GEMINI_KEY, trimmed);
    }
  } catch {}
  return map;
}

export function loadUserAiCredentials() {
  const provider = loadActiveAiProvider();
  const map = loadAiKeysMap();
  const key = String(map[provider] || '').trim();
  if (key) return { provider, apiKey: key, keysMap: map };
  // If current provider has no key, automatically fall back to any provider that has a saved key
  for (const p of AI_PROVIDERS) {
    if (map[p.id] && String(map[p.id]).trim()) {
      return { provider: p.id, apiKey: String(map[p.id]).trim(), keysMap: map };
    }
  }
  return { provider, apiKey: '', keysMap: map };
}

// Legacy exports kept safe for any callers
export const ALLOWED_GEMINI_MODELS = [{ id: 'auto', label: 'Auto (يُحدد تلقائياً حسب المفتاح)' }];
export const DEFAULT_GEMINI_MODEL = 'auto';
export function loadUserGeminiKey() {
  return loadUserAiCredentials().apiKey;
}
export function saveUserGeminiKey(rawKey) {
  const detected = detectProviderFromKey(rawKey);
  const target = detected || loadActiveAiProvider();
  saveActiveAiProvider(target);
  saveAiKeyForProvider(target, rawKey);
}
export function loadUserGeminiModel() {
  return 'auto';
}
export function saveUserGeminiModel() {}

function stripJsonFence(text = '') {
  const s = String(text || '').trim();
  const match = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (match ? match[1] : s).trim();
}

function stripCodeFence(text = '') {
  const s = String(text || '').trim();
  const match = s.match(/```[a-zA-Z0-9_-]*\s*\n([\s\S]*?)```/);
  return match ? match[1].trimEnd() : s;
}

function cacheKeyFor(provider, apiKey) {
  const k = String(apiKey || '');
  return `${provider}:${k.slice(0, 6)}..${k.slice(-4)}`;
}

// Discover available models directly from provider's /models endpoint for the user's key
async function discoverGeminiModels(apiKey) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
    headers: { 'x-goog-api-key': apiKey },
  });
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  const models = Array.isArray(data?.models) ? data.models : [];
  const valid = models
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        m.name &&
        !/embedding|imagen|veo|tts|audio|robotics/i.test(m.name)
    )
    .map((m) => String(m.name).replace(/^models\//, ''));

  // Prioritize fast, modern coding-capable models enabled on this key
  const score = (id) => {
    let s = 0;
    if (/flash/i.test(id)) s += 30;
    if (/4|2\.5|3/i.test(id)) s += 25;
    if (/pro/i.test(id)) s += 15;
    if (/lite/i.test(id)) s -= 5;
    if (/exp|preview/i.test(id)) s -= 3;
    return s;
  };
  return valid.sort((a, b) => score(b) - score(a));
}

async function discoverOpenAiCompatibleModels(baseUrl, apiKey, provider) {
  try {
    const headers = { Authorization: `Bearer ${apiKey}` };
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = typeof window !== 'undefined' ? window.location.origin : 'https://codelab.app';
    }
    const res = await fetch(`${baseUrl}/models`, { headers });
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({}));
    const list = Array.isArray(data?.data) ? data.data.map((m) => m.id).filter(Boolean) : [];
    if (provider === 'openai') {
      return list
        .filter((id) => /^(gpt-4|gpt-5|o1|o3|o4)/i.test(id) && !/audio|realtime|transcribe|tts|image/i.test(id))
        .sort((a, b) => (/(mini|4o)/i.test(b) ? 1 : 0) - (/(mini|4o)/i.test(a) ? 1 : 0));
    }
    if (provider === 'groq') {
      return list
        .filter((id) => !/whisper|guard|tts/i.test(id))
        .sort((a, b) => (/llama-3\.3|qwen|deepseek/i.test(b) ? 1 : 0) - (/llama-3\.3|qwen|deepseek/i.test(a) ? 1 : 0));
    }
    if (provider === 'openrouter') {
      return list
        .filter((id) => /:free$/i.test(id) || /claude|gpt-4o|gemini|deepseek|qwen/i.test(id))
        .sort((a, b) => (/:free$/i.test(b) ? 1 : 0) - (/:free$/i.test(a) ? 1 : 0));
    }
    if (provider === 'mistral') {
      return list.sort((a, b) => (/codestral|large|small/i.test(b) ? 1 : 0) - (/codestral|large|small/i.test(a) ? 1 : 0));
    }
    return list;
  } catch {
    return [];
  }
}

const OPENAI_COMPAT_ENDPOINTS = {
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    fallbacks: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
  },
  groq: {
    baseUrl: 'https://api.groq.com/openai/v1',
    fallbacks: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen-2.5-coder-32b'],
  },
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    fallbacks: ['openrouter/free', 'meta-llama/llama-3.3-70b-instruct:free', 'google/gemma-3-27b-it:free'],
  },
  mistral: {
    baseUrl: 'https://api.mistral.ai/v1',
    fallbacks: ['codestral-latest', 'mistral-small-latest', 'mistral-large-latest'],
  },
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1',
    fallbacks: ['deepseek-chat', 'deepseek-coder'],
  },
  xai: {
    baseUrl: 'https://api.x.ai/v1',
    fallbacks: ['grok-2-latest', 'grok-beta'],
  },
};

async function callGeminiAuto({ apiKey, systemInstruction, prompt, expectJson, locale }) {
  const isEn = locale === 'en';
  const cKey = cacheKeyFor('gemini', apiKey);
  const cached = discoveredModelCache.get(cKey);
  let candidates = [];
  if (cached) candidates.push(cached);
  try {
    const live = await discoverGeminiModels(apiKey);
    candidates.push(...live);
  } catch {}
  candidates.push('gemini-2.5-flash', 'gemini-4-hydrogen', 'gemini-2.5-pro');
  candidates = Array.from(new Set(candidates));

  let lastErr = null;
  for (const modelId of candidates.slice(0, 5)) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`;
    const body = {
      contents: [{ role: 'user', parts: [{ text: String(prompt || '') }] }],
    };
    if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };
    if (expectJson) body.generationConfig = { responseMimeType: 'application/json' };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const parts = data?.candidates?.[0]?.content?.parts;
      const text = Array.isArray(parts) ? parts.map((p) => p?.text || '').join('\n').trim() : '';
      if (text) {
        discoveredModelCache.set(cKey, modelId);
        return { text, modelUsed: modelId };
      }
    }
    const msg = data?.error?.message || `HTTP ${res.status}`;
    if (res.status === 401 || res.status === 403 || (res.status === 400 && /api.?key/i.test(msg))) {
      throw new Error(
        isEn
          ? `Invalid or unauthorized Gemini API key (${msg}).`
          : `مفتاح Gemini غير صالح أو مرفوض (${msg}).`
      );
    }
    lastErr = msg;
  }
  throw new Error(lastErr || (isEn ? 'Could not reach any model for this Gemini key.' : 'تعذر تشغيل أي نموذج بهذا المفتاح.'));
}

async function callOpenAiCompatAuto({ provider, apiKey, systemInstruction, prompt, expectJson, locale }) {
  const isEn = locale === 'en';
  const cfg = OPENAI_COMPAT_ENDPOINTS[provider];
  const cKey = cacheKeyFor(provider, apiKey);
  const cached = discoveredModelCache.get(cKey);
  let candidates = [];
  if (cached) candidates.push(cached);
  const discovered = await discoverOpenAiCompatibleModels(cfg.baseUrl, apiKey, provider);
  candidates.push(...discovered, ...cfg.fallbacks);
  candidates = Array.from(new Set(candidates));

  let lastErr = null;
  for (const modelId of candidates.slice(0, 5)) {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = typeof window !== 'undefined' ? window.location.origin : 'https://codelab.app';
      headers['X-Title'] = 'CodeLab IDE';
    }
    const messages = [];
    if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
    messages.push({ role: 'user', content: String(prompt || '') });

    const body = { model: modelId, messages };
    if (expectJson && (provider === 'openai' || provider === 'groq' || provider === 'deepseek')) {
      body.response_format = { type: 'json_object' };
    }

    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const text = String(data?.choices?.[0]?.message?.content || '').trim();
      if (text) {
        discoveredModelCache.set(cKey, modelId);
        return { text, modelUsed: modelId };
      }
    }
    const msg = data?.error?.message || `HTTP ${res.status}`;
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        isEn
          ? `Invalid or unauthorized ${provider.toUpperCase()} API key (${msg}).`
          : `مفتاح ${provider.toUpperCase()} غير صالح أو مرفوض (${msg}).`
      );
    }
    lastErr = msg;
  }
  throw new Error(lastErr || (isEn ? `No working model found for ${provider}.` : `لم يُعثر على نموذج متاح لمفتاح ${provider}.`));
}

async function callAnthropicAuto({ apiKey, systemInstruction, prompt, locale }) {
  const isEn = locale === 'en';
  const cKey = cacheKeyFor('anthropic', apiKey);
  const cached = discoveredModelCache.get(cKey);
  const candidates = Array.from(
    new Set(
      [cached, 'claude-sonnet-4-20250514', 'claude-3-7-sonnet-latest', 'claude-3-5-haiku-latest'].filter(Boolean)
    )
  );

  let lastErr = null;
  for (const modelId of candidates) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: modelId,
        max_tokens: 4096,
        ...(systemInstruction ? { system: systemInstruction } : {}),
        messages: [{ role: 'user', content: String(prompt || '') }],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const text = Array.isArray(data?.content)
        ? data.content.map((b) => (b?.type === 'text' ? b.text : '')).join('\n').trim()
        : '';
      if (text) {
        discoveredModelCache.set(cKey, modelId);
        return { text, modelUsed: modelId };
      }
    }
    const msg = data?.error?.message || `HTTP ${res.status}`;
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        isEn ? `Invalid Anthropic API key (${msg}).` : `مفتاح Anthropic Claude غير صالح (${msg}).`
      );
    }
    lastErr = msg;
  }
  throw new Error(lastErr || (isEn ? 'Could not reach Claude models.' : 'تعذر الاتصال بنماذج Claude.'));
}

async function callGitHubCopilotAuto({ apiKey, systemInstruction, prompt, expectJson, locale }) {
  const isEn = locale === 'en';
  const res = await fetch('/api/ai/copilot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apiKey,
      systemInstruction,
      prompt,
      expectJson,
      locale,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.text) {
    throw new Error(
      data?.error ||
        (isEn
          ? 'Could not reach GitHub Copilot / Models with this token.'
          : 'تعذر الاتصال بنماذج GitHub Copilot بهذا الرمز.')
    );
  }
  return { text: data.text, modelUsed: data.modelUsed || 'github-copilot' };
}

export async function callUserAiApi({
  provider,
  apiKey,
  systemInstruction = '',
  prompt = '',
  expectJson = false,
  locale = 'ar',
}) {
  const isEn = locale === 'en';
  const creds = loadUserAiCredentials();
  const cleanKey = String(apiKey || creds.apiKey || '').trim();
  const resolvedProvider =
    provider || detectProviderFromKey(cleanKey) || creds.provider || 'gemini';

  if (!cleanKey) {
    throw new Error(
      isEn
        ? `Please add your own API key from any of the ${AI_PROVIDERS.length} supported AI providers (Gemini, OpenAI, Claude, GitHub Copilot, Groq, OpenRouter, Mistral, DeepSeek, or xAI) to run AI tools directly.`
        : `أدخل مفتاح API الشخصي الخاص بك لأي من مزودي الذكاء الاصطناعي الـ ${AI_PROVIDERS.length} (Gemini أو OpenAI أو Claude أو GitHub Copilot أو Groq أو OpenRouter أو Mistral أو DeepSeek أو xAI) لتشغيل أدوات الذكاء مباشرة.`
    );
  }

  let out;
  try {
    if (resolvedProvider === 'gemini') {
      out = await callGeminiAuto({ apiKey: cleanKey, systemInstruction, prompt, expectJson, locale });
    } else if (resolvedProvider === 'anthropic') {
      out = await callAnthropicAuto({ apiKey: cleanKey, systemInstruction, prompt, locale });
    } else if (resolvedProvider === 'copilot') {
      out = await callGitHubCopilotAuto({ apiKey: cleanKey, systemInstruction, prompt, expectJson, locale });
    } else if (OPENAI_COMPAT_ENDPOINTS[resolvedProvider]) {
      out = await callOpenAiCompatAuto({
        provider: resolvedProvider,
        apiKey: cleanKey,
        systemInstruction,
        prompt,
        expectJson,
        locale,
      });
    } else {
      out = await callGeminiAuto({ apiKey: cleanKey, systemInstruction, prompt, expectJson, locale });
    }
  } catch (err) {
    throw new Error(err?.message || (isEn ? 'AI request failed.' : 'تعذر تنفيذ طلب الذكاء الاصطناعي.'));
  }

  if (expectJson) {
    try {
      const parsed = JSON.parse(stripJsonFence(out.text));
      return { ...parsed, _meta: { provider: resolvedProvider, modelUsed: out.modelUsed } };
    } catch {
      return { rawText: out.text, _meta: { provider: resolvedProvider, modelUsed: out.modelUsed } };
    }
  }
  return out.text;
}

// Keep alias for compatibility
export const callUserGeminiApi = callUserAiApi;

// 1. AI Auto-Fixer
export async function runAiAutoFixer({
  provider,
  apiKey,
  code,
  lang,
  filePath,
  errorText,
  errorLine,
  locale = 'ar',
}) {
  const isEn = locale === 'en';
  const langReply = isEn ? 'English' : 'Arabic';
  const prompt = `File: ${filePath || 'main'} (Language: ${lang})
Reported Error${errorLine ? ` at line ${errorLine}` : ''}: ${errorText || 'Fix syntax or runtime issues'}

Code:
\`\`\`${lang}
${String(code || '').slice(0, 14000)}
\`\`\`

Return ONLY a valid JSON object with exact keys:
{
  "explanation": "Clear concise explanation in ${langReply} of why the bug happened",
  "fixedLineSummary": "Short summary in ${langReply} of what changed",
  "fixedCode": "Complete corrected file code without markdown fences"
}`;

  const parsed = await callUserAiApi({
    provider,
    apiKey,
    systemInstruction:
      'You are an expert code debugger inside an IDE. Fix the reported issue cleanly while preserving the user code structure. Always respond with valid JSON.',
    prompt,
    expectJson: true,
    locale,
  });

  if (parsed?.fixedCode) {
    return {
      explanation: String(parsed.explanation || ''),
      fixedLineSummary: String(parsed.fixedLineSummary || ''),
      fixedCode: stripCodeFence(String(parsed.fixedCode)),
      meta: parsed._meta,
    };
  }
  throw new Error(isEn ? 'Could not parse AI fix response.' : 'تعذر قراءة صيغة الإصلاح من الاستجابة.');
}

// 2. Comment-to-Code
export function extractCommentPromptsFromCode(code = '') {
  const lines = String(code || '').split('\n');
  const matches = [];
  lines.forEach((raw, idx) => {
    const trimmed = raw.trim();
    let commentText = '';
    if (trimmed.startsWith('//')) commentText = trimmed.slice(2).trim();
    else if (trimmed.startsWith('#') && !trimmed.startsWith('#!')) commentText = trimmed.slice(1).trim();
    else if (trimmed.startsWith('--')) commentText = trimmed.slice(2).trim();
    else if (/^<!--[\s\S]*-->$/.test(trimmed)) commentText = trimmed.slice(4, -3).trim();
    else if (/^\/\*[\s\S]*\*\/$/.test(trimmed)) commentText = trimmed.slice(2, -2).trim();

    if (commentText && commentText.length >= 4) {
      matches.push({ line: idx + 1, rawLine: raw, commentText });
    }
  });
  return matches;
}

export async function runCommentToCode({
  provider,
  apiKey,
  instruction,
  contextCode = '',
  lang = 'js',
  filePath = 'main.js',
  locale = 'ar',
}) {
  const isEn = locale === 'en';
  const langReply = isEn ? 'English' : 'Arabic';
  const prompt = `Target file: ${filePath} (Language: ${lang})
User comment/instruction: "${instruction}"

Surrounding file context:
\`\`\`${lang}
${String(contextCode || '').slice(0, 8000)}
\`\`\`

Return ONLY a valid JSON object with:
{
  "generatedCode": "Clean, ready-to-insert ${lang} code implementing the instruction (no markdown fences, no duplicate wrapper if only snippet is needed)",
  "explanation": "Brief 1-sentence note in ${langReply} explaining what was generated"
}`;

  const parsed = await callUserAiApi({
    provider,
    apiKey,
    systemInstruction:
      'You are an intelligent Comment-to-Code assistant inside an IDE. Generate clean, idiomatic, safe code matching the target language and file context. Return valid JSON only.',
    prompt,
    expectJson: true,
    locale,
  });

  if (parsed?.generatedCode) {
    return {
      generatedCode: stripCodeFence(String(parsed.generatedCode)),
      explanation: String(parsed.explanation || ''),
      meta: parsed._meta,
    };
  }
  throw new Error(isEn ? 'Could not generate code from comment.' : 'تعذر توليد الكود من التعليق.');
}

// 3. Offline Baseline Security Scanner + AI Deep Code Reviewer
export function runLocalSecurityAudit(code = '', lang = 'js', locale = 'ar') {
  const isEn = locale === 'en';
  const findings = [];
  const lines = String(code || '').split('\n');

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    if (/\.innerHTML\s*=|\.outerHTML\s*=|document\.write\s*\(|dangerouslySetInnerHTML/i.test(line)) {
      findings.push({
        severity: 'high',
        line: ln,
        title: isEn ? 'Potential DOM XSS sink' : 'احتمالية ثغرة XSS عبر حقن HTML مباشر',
        advice: isEn
          ? 'Prefer textContent or sanitized template rendering instead of raw innerHTML/document.write.'
          : 'استخدم textContent أو عرض النص الآمن بدلاً من innerHTML أو document.write لتجنب حقن الأكواد.',
      });
    }
    if (/\beval\s*\(|new\s+Function\s*\(/.test(line)) {
      findings.push({
        severity: 'high',
        line: ln,
        title: isEn ? 'Dynamic code evaluation (eval / Function)' : 'تنفيذ نص برمجي ديناميكي غير آمن (eval)',
        advice: isEn
          ? 'Avoid eval() and new Function(); use structured JSON parsing or explicit functions.'
          : 'تجنب eval() أو new Function()؛ استخدم JSON.parse أو دوال محددة.',
      });
    }
    if (/(?:api[_-]?key|secret|password|token)\s*[:=]\s*['"`][A-Za-z0-9_\-]{12,}['"`]/i.test(line)) {
      findings.push({
        severity: 'high',
        line: ln,
        title: isEn ? 'Possible hardcoded secret or API key' : 'احتمال وجود مفتاح سري أو كلمة مرور مكتوبة داخل الكود',
        advice: isEn
          ? 'Move secrets to server environment variables instead of hardcoding them in source files.'
          : 'انقل المفاتيح والأسرار إلى متغيرات البيئة (Environment Variables) ولا تكتبها مباشرة في الكود.',
      });
    }
    if (/SELECT\s+[\s\S]*\+\s*[a-zA-Z_]|`\s*SELECT[\s\S]*\$\{/i.test(line)) {
      findings.push({
        severity: 'medium',
        line: ln,
        title: isEn ? 'String-interpolated SQL query' : 'بناء استعلام SQL بدمج النصوص مباشرة',
        advice: isEn
          ? 'Use parameterized queries (? or $1 placeholders) to prevent SQL injection.'
          : 'استخدم الاستعلامات المُعامَلة (Parameterized Queries) لمنع ثغرات حقن SQL.',
      });
    }
    if ((lang === 'js' || lang === 'jsx' || lang === 'ts' || lang === 'tsx') && /^\s*var\s+/.test(line)) {
      findings.push({
        severity: 'low',
        line: ln,
        title: isEn ? 'Legacy "var" declaration' : 'استخدام var القديم لتعريف المتغيرات',
        advice: isEn
          ? 'Use const or let for predictable block scoping.'
          : 'يفضّل استخدام const أو let لضمان نطاق متغيرات واضح وتفادي الأخطاء.',
      });
    }
  });

  return findings;
}

export async function runAiCodeReviewer({
  provider,
  apiKey,
  code,
  lang,
  filePath,
  locale = 'ar',
}) {
  const isEn = locale === 'en';
  const langReply = isEn ? 'English' : 'Arabic';
  const prompt = `Review file: ${filePath} (Language: ${lang})
Code:
\`\`\`${lang}
${String(code || '').slice(0, 14000)}
\`\`\`

Return ONLY valid JSON with:
{
  "summary": "Overall review summary in ${langReply}",
  "securityFindings": [
    { "severity": "high|medium|low", "line": 1, "title": "Short issue title in ${langReply}", "advice": "Actionable fix in ${langReply}" }
  ],
  "performanceTips": [
    "Concise performance or clean-code tip in ${langReply}"
  ]
}`;

  const parsed = await callUserAiApi({
    provider,
    apiKey,
    systemInstruction:
      'You are a senior security & performance code reviewer. Inspect for XSS, injection, leaks, complexity, and readability. Return valid JSON only.',
    prompt,
    expectJson: true,
    locale,
  });

  return {
    summary: String(parsed?.summary || ''),
    securityFindings: Array.isArray(parsed?.securityFindings) ? parsed.securityFindings : [],
    performanceTips: Array.isArray(parsed?.performanceTips) ? parsed.performanceTips : [],
    meta: parsed._meta,
  };
}

// 4. AI Unit Test Generator
export async function runAiUnitTestGenerator({
  provider,
  apiKey,
  code,
  lang,
  filePath,
  locale = 'ar',
}) {
  const isEn = locale === 'en';
  const langReply = isEn ? 'English' : 'Arabic';
  const prompt = `Generate unit tests for file: ${filePath} (Language: ${lang})
Source Code:
\`\`\`${lang}
${String(code || '').slice(0, 12000)}
\`\`\`

Return ONLY valid JSON with:
{
  "testFileName": "Suggested test filename (e.g. main.test.js or test_main.py)",
  "testCode": "Complete runnable unit test code with edge cases (no markdown fences)",
  "testCasesSummary": ["Brief bullet in ${langReply} describing each test case"]
}`;

  const parsed = await callUserAiApi({
    provider,
    apiKey,
    systemInstruction:
      'You write thorough, standalone unit tests (normal cases, edge cases, invalid inputs) using idiomatic assertions for the language. Return valid JSON only.',
    prompt,
    expectJson: true,
    locale,
  });

  return {
    testFileName: String(parsed?.testFileName || 'app.test.js'),
    testCode: stripCodeFence(String(parsed?.testCode || '')),
    testCasesSummary: Array.isArray(parsed?.testCasesSummary) ? parsed.testCasesSummary : [],
    meta: parsed._meta,
  };
}

// 5. AI Cross-Language Code Translator
export async function runAiCodeTranslator({
  provider,
  apiKey,
  code,
  sourceLang,
  targetLang,
  locale = 'ar',
}) {
  const isEn = locale === 'en';
  const langReply = isEn ? 'English' : 'Arabic';
  const prompt = `Translate the following ${sourceLang} code into idiomatic ${targetLang}.
Source Code:
\`\`\`${sourceLang}
${String(code || '').slice(0, 12000)}
\`\`\`

Return ONLY valid JSON with:
{
  "translatedCode": "Idiomatic ${targetLang} code (no markdown fences)",
  "keyDifferences": ["Short educational note in ${langReply} explaining syntax/paradigm differences between ${sourceLang} and ${targetLang}"]
}`;

  const parsed = await callUserAiApi({
    provider,
    apiKey,
    systemInstruction:
      'You are a polyglot programming instructor translating code accurately between programming languages while explaining key differences concisely. Return valid JSON only.',
    prompt,
    expectJson: true,
    locale,
  });

  return {
    translatedCode: stripCodeFence(String(parsed?.translatedCode || '')),
    keyDifferences: Array.isArray(parsed?.keyDifferences) ? parsed.keyDifferences : [],
    meta: parsed._meta,
  };
}
