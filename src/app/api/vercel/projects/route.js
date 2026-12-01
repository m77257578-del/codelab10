// Server-side endpoint to list or create Vercel projects for the authenticated user

import { decryptSession } from '../../../lib/serverCrypto';
import {
  formatVercelApiError,
  sanitizeHttpsUrl,
  validateVercelId,
  validateVercelProjectName,
} from '../../../lib/vercelSync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function readBearerSession(req) {
  const auth = req.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return decryptSession(token);
}

export async function GET(req) {
  try {
    const session = readBearerSession(req);
    if (!session?.accessToken) {
      return Response.json({ error: 'Unauthorized Vercel session' }, { status: 401 });
    }

    const url = new URL(req.url);
    const locale = url.searchParams.get('locale') === 'en' ? 'en' : 'ar';
    const rawTeamId = url.searchParams.get('teamId') || '';
    const teamId = rawTeamId ? validateVercelId(rawTeamId) : null;
    if (rawTeamId && !teamId) {
      return Response.json(
        { error: locale === 'en' ? 'Invalid team ID.' : 'معرّف الفريق غير صالح.' },
        { status: 400 }
      );
    }

    const params = new URLSearchParams({ limit: '50' });
    if (teamId) params.set('teamId', teamId);

    const res = await fetch(`https://api.vercel.com/v9/projects?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return Response.json(
        { error: formatVercelApiError({ status: res.status, data, locale }) },
        { status: res.status }
      );
    }

    const projects = (Array.isArray(data?.projects) ? data.projects : []).map((proj) => {
      const latestProd = proj?.targets?.production;
      const rawUrl = latestProd?.url ? `https://${latestProd.url}` : '';
      return {
        id: String(proj.id || ''),
        name: String(proj.name || ''),
        framework: proj.framework || null,
        updatedAt: proj.updatedAt || null,
        productionUrl: sanitizeHttpsUrl(rawUrl),
      };
    });

    return Response.json({ ok: true, projects });
  } catch (err) {
    return Response.json(
      { error: err?.message || 'Failed to load Vercel projects' },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const session = readBearerSession(req);
    if (!session?.accessToken) {
      return Response.json({ error: 'Unauthorized Vercel session' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const locale = body?.locale === 'en' ? 'en' : 'ar';
    const isEn = locale === 'en';
    const projectName = validateVercelProjectName(body?.name);
    if (!projectName) {
      return Response.json(
        {
          error: isEn
            ? 'Invalid Vercel project name. Use lowercase letters, numbers, dots, underscores, or hyphens.'
            : 'اسم المشروع في Vercel غير صالح. استخدم حروفاً إنجليزية صغيرة أو أرقاماً أو (-) أو (_).',
        },
        { status: 400 }
      );
    }

    const rawTeamId = body?.teamId ? String(body.teamId) : '';
    const teamId = rawTeamId ? validateVercelId(rawTeamId) : null;
    if (rawTeamId && !teamId) {
      return Response.json(
        { error: isEn ? 'Invalid team ID.' : 'معرّف الفريق غير صالح.' },
        { status: 400 }
      );
    }

    const framework =
      typeof body?.framework === 'string' && /^[a-z0-9-]{2,40}$/.test(body.framework)
        ? body.framework
        : null;

    const params = new URLSearchParams();
    if (teamId) params.set('teamId', teamId);
    const qs = params.toString();

    const payload = { name: projectName };
    if (framework) payload.framework = framework;

    const res = await fetch(`https://api.vercel.com/v10/projects${qs ? `?${qs}` : ''}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return Response.json(
        { error: formatVercelApiError({ status: res.status, data, locale }) },
        { status: res.status }
      );
    }

    return Response.json({
      ok: true,
      project: {
        id: String(data.id || ''),
        name: String(data.name || projectName),
        framework: data.framework || framework || null,
      },
    });
  } catch (err) {
    return Response.json(
      { error: err?.message || 'Failed to create Vercel project' },
      { status: 500 }
    );
  }
}
