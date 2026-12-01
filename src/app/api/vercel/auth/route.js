// Server-side endpoint to authenticate a Vercel Personal Access Token

import { encryptSession } from '../../../lib/serverCrypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const locale = body?.locale === 'en' ? 'en' : 'ar';
    const isEn = locale === 'en';
    const token = String(body?.token || '').trim();

    if (!token || token.length < 10 || token.length > 256 || /[\s\r\n]/.test(token)) {
      return Response.json(
        {
          error: isEn
            ? 'Please enter a valid Vercel Access Token.'
            : 'يرجى إدخال رمز وصول Vercel صالح.',
        },
        { status: 400 }
      );
    }

    const userRes = await fetch('https://api.vercel.com/v2/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    const userJson = await userRes.json().catch(() => ({}));
    const vercelUser = userJson?.user;

    if (!userRes.ok || !vercelUser?.username) {
      return Response.json(
        {
          error: isEn
            ? 'Invalid or expired Vercel Access Token.'
            : 'رمز وصول Vercel غير صالح أو منتهي الصلاحية.',
        },
        { status: 401 }
      );
    }

    // Load user teams if available (optional; non-fatal if absent)
    let teams = [];
    try {
      const teamsRes = await fetch('https://api.vercel.com/v2/teams?limit=30', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      });
      if (teamsRes.ok) {
        const teamsJson = await teamsRes.json().catch(() => ({}));
        if (Array.isArray(teamsJson?.teams)) {
          teams = teamsJson.teams
            .filter((tm) => tm?.id && tm?.name)
            .map((tm) => ({
              id: String(tm.id),
              slug: String(tm.slug || tm.id),
              name: String(tm.name),
            }));
        }
      }
    } catch {}

    const sessionToken = encryptSession({
      accessToken: token,
      userId: String(vercelUser.id || vercelUser.uid || vercelUser.username),
      username: String(vercelUser.username),
      name: String(vercelUser.name || vercelUser.username),
      email: String(vercelUser.email || ''),
      exp: Date.now() + 14 * 24 * 60 * 60 * 1000,
    });

    return Response.json({
      ok: true,
      sessionToken,
      user: {
        id: String(vercelUser.id || vercelUser.uid || ''),
        username: String(vercelUser.username),
        name: String(vercelUser.name || vercelUser.username),
        email: String(vercelUser.email || ''),
        avatar: vercelUser.avatar ? `https://vercel.com/api/www/avatar/${encodeURIComponent(vercelUser.avatar)}?s=64` : '',
      },
      teams,
    });
  } catch (err) {
    return Response.json(
      { error: err?.message || 'تعذر التحقق من رمز Vercel.' },
      { status: 500 }
    );
  }
}
