import crypto from 'node:crypto';

interface ApiRequest {
  method?: string;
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

function verifySession(req: ApiRequest, sessionSecret: string): boolean {
  if (!sessionSecret || sessionSecret.length < 16) return false;
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', sessionSecret).update(data).digest('base64url');
  if (!safeEqual(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed?.role === 'owner' && typeof parsed.exp === 'number' && Date.now() < parsed.exp;
  } catch {
    return false;
  }
}

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!user || !domain) return '';
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${'*'.repeat(Math.max(3, user.length - visible.length))}@${domain}`;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    res.setHeader('Cache-Control', 'no-store');

    const adminSecret = process.env.ADMIN_SECRET || '';
    const sessionSecret = process.env.SESSION_SECRET || '';
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim();
    const gmailUser = (process.env.GMAIL_USER || '').trim();
    const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

    // OTP is skipped by default; enable anytime by setting ADMIN_REQUIRE_OTP=true in Vercel
    const requireOtp =
      process.env.ADMIN_REQUIRE_OTP === 'true' &&
      Boolean(adminEmail && gmailUser && gmailAppPassword);

    const missing: string[] = [];
    if (!adminSecret) missing.push('ADMIN_SECRET');
    if (!sessionSecret || sessionSecret.length < 16) missing.push('SESSION_SECRET');

    const configured = missing.length === 0;
    const authenticated = configured && verifySession(req, sessionSecret);

    return res.status(200).json({
      authenticated,
      configured,
      missing,
      otpRequired: requireOtp,
      publishConfigured: Boolean(process.env.GITHUB_TOKEN),
      emailHint: adminEmail ? maskEmail(adminEmail) : undefined,
    });
  } catch (err) {
    console.error('Session error:', err);
    return res.status(500).json({ error: 'Internal server error checking session.' });
  }
}
