import crypto from 'node:crypto';

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string | string[]) => void;
}

export const SESSION_COOKIE = 'rdj_admin_session';
export const CHALLENGE_COOKIE = 'rdj_otp_challenge';

export function getRequiredSecretEnv() {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim();
  const adminSecret = process.env.ADMIN_SECRET || '';
  const sessionSecret = process.env.SESSION_SECRET || '';
  const gmailUser = (process.env.GMAIL_USER || '').trim();
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

  const missing: string[] = [];
  if (!adminEmail) missing.push('ADMIN_EMAIL');
  if (!adminSecret) missing.push('ADMIN_SECRET');
  if (!sessionSecret || sessionSecret.length < 16) missing.push('SESSION_SECRET');
  if (!gmailUser) missing.push('GMAIL_USER');
  if (!gmailAppPassword) missing.push('GMAIL_APP_PASSWORD');

  return {
    adminEmail,
    adminSecret,
    sessionSecret,
    gmailUser,
    gmailAppPassword,
    ok: missing.length === 0,
    missing,
  };
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const ah = crypto.createHash('sha256').update(a).digest();
  const bh = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ah, bh);
}

export function signToken<T extends { exp: number }>(payload: T, secret: string): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken<T extends { exp: number }>(token: string | undefined, secret: string): T | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as T;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(req: ApiRequest): Record<string, string> {
  const raw = req.headers.cookie;
  const header = Array.isArray(raw) ? raw.join('; ') : raw || '';
  const map: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  }
  return map;
}

export function isSecureRequest(req: ApiRequest): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (proto === 'https') return true;
  if (process.env.NODE_ENV === 'production' && !String(req.headers.host || '').startsWith('localhost') && !String(req.headers.host || '').startsWith('127.0.0.1')) {
    return true;
  }
  return false;
}

export function serializeCookie(
  name: string,
  value: string,
  maxAgeSeconds: number,
  secure: boolean
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api/admin',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!user || !domain) return '***@gmail.com';
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${'*'.repeat(Math.max(3, user.length - visible.length))}@${domain}`;
}

export function readJsonBody<T>(req: ApiRequest): T {
  if (!req.body) return {} as T;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as T;
    } catch {
      return {} as T;
    }
  }
  return req.body as T;
}

export interface AdminSessionPayload {
  sub: string;
  role: 'owner';
  exp: number;
}

export interface OtpChallengePayload {
  otpHash: string;
  nonce: string;
  attemptsLeft: number;
  exp: number;
}

export function getVerifiedSession(req: ApiRequest): AdminSessionPayload | null {
  const sessionSecret = process.env.SESSION_SECRET || '';
  if (!sessionSecret || sessionSecret.length < 16) return null;
  const cookies = parseCookies(req);
  const payload = verifyToken<AdminSessionPayload>(cookies[SESSION_COOKIE], sessionSecret);
  if (!payload || payload.role !== 'owner') return null;
  return payload;
}

export async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
