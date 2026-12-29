import crypto from 'node:crypto';

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string | string[]) => void;
}

const SESSION_COOKIE = 'rdj_admin_session';

function safeEqual(a: string, b: string): boolean {
  const ah = crypto.createHash('sha256').update(a).digest();
  const bh = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ah, bh);
}

function signToken(payload: object, secret: string): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function isSecureRequest(req: ApiRequest): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (proto === 'https') return true;
  const host = String(req.headers.host || '');
  return (
    process.env.NODE_ENV === 'production' &&
    !host.startsWith('localhost') &&
    !host.startsWith('127.0.0.1')
  );
}

function serializeCookie(name: string, value: string, maxAge: number, secure: boolean): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api/admin',
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function readSecret(req: ApiRequest): string {
  if (!req.body) return '';
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body) as { secret?: unknown };
      return typeof parsed.secret === 'string' ? parsed.secret : '';
    } catch {
      return '';
    }
  }
  const parsed = req.body as { secret?: unknown };
  return typeof parsed.secret === 'string' ? parsed.secret : '';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    res.setHeader('Cache-Control', 'no-store');

    const adminSecret = process.env.ADMIN_SECRET || '';
    const sessionSecret = process.env.SESSION_SECRET || '';

    if (!adminSecret || !sessionSecret || sessionSecret.length < 16) {
      return res.status(503).json({
        error: 'Set ADMIN_SECRET and SESSION_SECRET (16+ chars) in Vercel Environment Variables.',
      });
    }

    // If operator explicitly turned on OTP enforcement, block direct secret login
    if (process.env.ADMIN_REQUIRE_OTP === 'true') {
      return res.status(403).json({
        error: 'Gmail OTP is required. Use the OTP verification flow.',
      });
    }

    const submitted = readSecret(req);
    if (!submitted || !safeEqual(submitted, adminSecret)) {
      await new Promise((r) => setTimeout(r, 450));
      return res.status(401).json({ error: 'Invalid secret credential.' });
    }

    const ttlSec = 12 * 60 * 60; // 12 hours
    const token = signToken(
      {
        sub: (process.env.ADMIN_EMAIL || 'owner').trim(),
        role: 'owner',
        exp: Date.now() + ttlSec * 1000,
      },
      sessionSecret
    );

    res.setHeader(
      'Set-Cookie',
      serializeCookie(SESSION_COOKIE, token, ttlSec, isSecureRequest(req))
    );

    return res.status(200).json({
      ok: true,
      authenticated: true,
      publishConfigured: Boolean(process.env.GITHUB_TOKEN),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during sign-in.' });
  }
}
