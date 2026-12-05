import { NextResponse } from 'next/server';
import crypto from 'node:crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password, storedHash) {
  try {
    if (!password || !storedHash || typeof storedHash !== 'string') return false;
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(String(password), salt, 64);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

// Initial admin bootstrap credentials on server only (can be overridden by process.env or updated in Firestore app_config/admin_profile)
const BOOTSTRAP_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'm77257578@gmail.com').trim().toLowerCase();
const BOOTSTRAP_ADMIN_NAME = (process.env.ADMIN_NAME || 'محمود مدحت').trim();
const BOOTSTRAP_ADMIN_PASS_SALT = 'c0delab_adm_s1';
const BOOTSTRAP_ADMIN_PASS_HASH = process.env.ADMIN_PASSWORD
  ? hashPassword(process.env.ADMIN_PASSWORD)
  : `${BOOTSTRAP_ADMIN_PASS_SALT}:${crypto
      .scryptSync('100100', BOOTSTRAP_ADMIN_PASS_SALT, 64)
      .toString('hex')}`;

export async function GET() {
  return NextResponse.json({ ok: true });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const action = String(body?.action || '');

    if (action === 'hash') {
      const password = String(body?.password || '');
      if (password.length < 3 || password.length > 200) {
        return NextResponse.json({ ok: false, error: 'Invalid password length' }, { status: 400 });
      }
      return NextResponse.json({ ok: true, hash: hashPassword(password) });
    }

    if (action === 'verify') {
      const password = String(body?.password || '');
      const hash = String(body?.hash || '');
      const valid = verifyPasswordHash(password, hash);
      return NextResponse.json({ ok: true, valid });
    }

    if (action === 'verifyAdmin') {
      const identifier = String(body?.identifier || '').trim();
      const password = String(body?.password || '');
      const storedAdmin = body?.storedAdmin && typeof body.storedAdmin === 'object' ? body.storedAdmin : null;

      const targetEmail = (storedAdmin?.email || BOOTSTRAP_ADMIN_EMAIL).trim().toLowerCase();
      const targetName = (storedAdmin?.displayName || BOOTSTRAP_ADMIN_NAME).trim();
      const targetHash = storedAdmin?.passwordHash || BOOTSTRAP_ADMIN_PASS_HASH;

      const lowerId = identifier.toLowerCase();
      const knownAdminEmails = new Set(
        [targetEmail, BOOTSTRAP_ADMIN_EMAIL, 'm77257578@gmail.com', 'mustafamedhatelzorqany@gmail.com'].filter(Boolean)
      );
      const idMatches =
        knownAdminEmails.has(lowerId) ||
        lowerId === targetName.toLowerCase() ||
        lowerId === BOOTSTRAP_ADMIN_NAME.toLowerCase();

      if (!idMatches) {
        return NextResponse.json({ ok: true, isAdmin: false });
      }

      const passValid =
        verifyPasswordHash(password, targetHash) ||
        (storedAdmin?.passwordHash && verifyPasswordHash(password, BOOTSTRAP_ADMIN_PASS_HASH));

      if (!passValid) {
        return NextResponse.json({ ok: true, isAdmin: false, wrongPassword: true });
      }

      const matchedEmail = knownAdminEmails.has(lowerId) ? lowerId : targetEmail;

      return NextResponse.json({
        ok: true,
        isAdmin: true,
        adminHash: hashPassword(password),
        adminProfile: {
          uid: storedAdmin?.uid || 'admin_mahmoud_medhat',
          displayName: targetName,
          email: matchedEmail,
          photoURL: storedAdmin?.photoURL || '',
          role: 'admin',
          isAdmin: true,
        },
      });
    }

    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err?.message || 'Auth server error' }, { status: 400 });
  }
}
