import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GITHUB_MODELS_ENDPOINTS = [
  {
    url: 'https://models.github.ai/inference/chat/completions',
    models: ['openai/gpt-4o-mini', 'openai/gpt-4o', 'openai/gpt-4.1-mini', 'openai/gpt-4.1', 'deepseek/DeepSeek-V3-0324'],
  },
  {
    url: 'https://models.inference.ai.azure.com/chat/completions',
    models: ['gpt-4o-mini', 'gpt-4o'],
  },
];

async function tryCopilotSubscriptionChat({ token, messages, expectJson }) {
  try {
    const tokenRes = await fetch('https://api.github.com/copilot_internal/v2/token', {
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/json',
        'User-Agent': 'CodeLab-IDE/1.0',
      },
      cache: 'no-store',
    });
    if (!tokenRes.ok) return null;
    const tokenJson = await tokenRes.json().catch(() => ({}));
    const copilotJwt = String(tokenJson?.token || '').trim();
    if (!copilotJwt) return null;

    const apiBase = String(tokenJson?.endpoints?.api || 'https://api.individual.githubcopilot.com').replace(/\/+$/, '');
    const candidateModels = ['gpt-4o', 'gpt-4.1', 'claude-3.5-sonnet'];

    for (const modelId of candidateModels) {
      const body = {
        model: modelId,
        messages,
        temperature: 0.2,
      };
      if (expectJson) {
        body.response_format = { type: 'json_object' };
      }

      const res = await fetch(`${apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${copilotJwt}`,
          'Editor-Version': 'vscode/1.96.0',
          'Editor-Plugin-Version': 'copilot-chat/0.24.0',
          'Openai-Organization': 'github-copilot',
          'Copilot-Integration-Id': 'vscode-chat',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) continue;
      const data = await res.json().catch(() => ({}));
      const text = String(data?.choices?.[0]?.message?.content || '').trim();
      if (text) {
        return { text, modelUsed: `copilot/${modelId}` };
      }
    }
  } catch {}
  return null;
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const token = String(body?.apiKey || '').trim();
    const systemInstruction = String(body?.systemInstruction || '').trim();
    const prompt = String(body?.prompt || '').trim();
    const expectJson = Boolean(body?.expectJson);
    const isEn = body?.locale === 'en';

    if (!token) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? 'Please provide your GitHub Personal Access Token or Copilot token.'
            : 'يرجى إدخال رمز GitHub الشخصي (PAT) أو رمز GitHub Copilot.',
        },
        { status: 400 }
      );
    }

    const messages = [];
    if (systemInstruction) {
      messages.push({ role: 'system', content: systemInstruction });
    }
    messages.push({ role: 'user', content: prompt });

    // 1. Try native GitHub Copilot subscription endpoint when token supports copilot_internal exchange
    const copilotDirect = await tryCopilotSubscriptionChat({ token, messages, expectJson });
    if (copilotDirect) {
      return NextResponse.json({ ok: true, ...copilotDirect });
    }

    // 2. Try GitHub Models Inference API (works with GitHub PAT with models:read or Copilot tokens)
    let lastStatus = 0;
    let lastErrMsg = '';

    for (const target of GITHUB_MODELS_ENDPOINTS) {
      for (const modelId of target.models) {
        const reqBody = {
          model: modelId,
          messages,
        };
        if (expectJson) {
          reqBody.response_format = { type: 'json_object' };
        }

        const res = await fetch(target.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'CodeLab-IDE',
          },
          body: JSON.stringify(reqBody),
        });

        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const text = String(data?.choices?.[0]?.message?.content || '').trim();
          if (text) {
            return NextResponse.json({ ok: true, text, modelUsed: modelId });
          }
        }

        lastStatus = res.status;
        lastErrMsg = data?.error?.message || data?.message || `HTTP ${res.status}`;

        if (res.status === 401 || res.status === 403) {
          return NextResponse.json(
            {
              ok: false,
              error: isEn
                ? `Invalid or unauthorized GitHub Copilot / Models token (${lastErrMsg}). Ensure your GitHub token has "models:read" or Copilot access.`
                : `رمز GitHub Copilot غير صالح أو لا يملك صلاحية التشغيل (${lastErrMsg}). تأكد من تفعيل صلاحية models:read في رمز GitHub.`,
            },
            { status: res.status }
          );
        }
      }
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          lastErrMsg ||
          (isEn
            ? `Could not reach GitHub Copilot / Models (status ${lastStatus || 502}).`
            : `تعذر الاتصال بنماذج GitHub Copilot حالياً (${lastErrMsg || lastStatus}).`),
      },
      { status: lastStatus || 502 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'GitHub Copilot request failed' },
      { status: 500 }
    );
  }
}
