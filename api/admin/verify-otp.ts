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
const CHALLENGE_COOKIE = 'rdj_otp_challenge';

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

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

function verifyToken<T extends { exp: number }>(token: string | undefined, secret: string): T | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as T;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req: ApiRequest): Record<string, string> {
  const raw = req.headers.cookie;
  const header = Array.isArray(raw) ? raw.join('; ') : raw || '';
  const map: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        map[key] = decodeURIComponent(val);
      } catch {
        map[key] = val;
      }
    }
  }
  return map;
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

function readCode(req: ApiRequest): string {
  if (!req.body) return '';
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body) as { code?: unknown };
      return typeof parsed.code === 'string' ? parsed.code.replace(/\D/g, '') : '';
    } catch {
      return '';
    }
  }
  const parsed = req.body as { code?: unknown };
  return typeof parsed.code === 'string' ? parsed.code.replace(/\D/g, '') : '';
}

interface ChallengePayload {
  otpHash: string;
  nonce: string;
  attemptsLeft: number;
  exp: number;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    res.setHeader('Cache-Control', 'no-store');
    const sessionSecret = process.env.SESSION_SECRET || '';
    const adminEmail = (process.env.ADMIN_EMAIL || 'owner').trim();

    if (sessionSecret.length < 16) {
      return res.status(503).json({ error: 'SESSION_SECRET is not configured.' });
    }

    const secure = isSecureRequest(req);
    const challenge = verifyToken<ChallengePayload>(
      parseCookies(req)[CHALLENGE_COOKIE],
      sessionSecret
    );

    if (!challenge || challenge.attemptsLeft <= 0) {
      res.setHeader('Set-Cookie', serializeCookie(CHALLENGE_COOKIE, '', 0, secure));
      return res.status(401).json({
        error: 'Code expired or locked. Please start over.',
        expired: true,
      });
    }

    const code = readCode(req);
    if (code.length !== 6) {
      return res.status(400).json({ error: 'Enter the 6-digit code.' });
    }

    const expectedHash = sha256(`${challenge.nonce}:${code}:${sessionSecret}`);
    if (!safeEqual(expectedHash, challenge.otpHash)) {
      await new Promise((r) => setTimeout(r, 350));
      const remaining = challenge.attemptsLeft - 1;
      if (remaining <= 0) {
        res.setHeader('Set-Cookie', serializeCookie(CHALLENGE_COOKIE, '', 0, secure));
        return res.status(401).json({
          error: 'Too many invalid attempts. Please start over.',
          expired: true,
        });
      }
      const updated = signToken({ ...challenge, attemptsLeft: remaining }, sessionSecret);
      res.setHeader(
        'Set-Cookie',
        serializeCookie(
          CHALLENGE_COOKIE,
          updated,
          Math.max(1, Math.floor((challenge.exp - Date.now()) / 1000)),
          secure
        )
      );
      return res.status(401).json({
        error: `Invalid code. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`,
      });
    }

    const ttlSec = 12 * 60 * 60;
    const sessionToken = signToken(
      { sub: adminEmail, role: 'owner', exp: Date.now() + ttlSec * 1000 },
      sessionSecret
    );
    res.setHeader('Set-Cookie', [
      serializeCookie(CHALLENGE_COOKIE, '', 0, secure),
      serializeCookie(SESSION_COOKIE, sessionToken, ttlSec, secure),
    ]);

    return res.status(200).json({
      ok: true,
      authenticated: true,
      publishConfigured: Boolean(process.env.GITHUB_TOKEN),
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({ error: 'Internal server error verifying OTP.' });
  }
}
