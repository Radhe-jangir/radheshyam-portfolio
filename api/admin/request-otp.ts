import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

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

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!user || !domain) return '***@gmail.com';
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${'*'.repeat(Math.max(3, user.length - visible.length))}@${domain}`;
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

    const adminEmail = (process.env.ADMIN_EMAIL || '').trim();
    const adminSecret = process.env.ADMIN_SECRET || '';
    const sessionSecret = process.env.SESSION_SECRET || '';
    const gmailUser = (process.env.GMAIL_USER || '').trim();
    const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

    if (!adminEmail || !adminSecret || sessionSecret.length < 16 || !gmailUser || !gmailAppPassword) {
      return res.status(503).json({
        error: 'Gmail OTP environment variables are not configured.',
      });
    }

    const submitted = readSecret(req);
    if (!submitted || !safeEqual(submitted, adminSecret)) {
      await new Promise((r) => setTimeout(r, 450));
      return res.status(401).json({ error: 'Invalid secret credential.' });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const nonce = crypto.randomBytes(16).toString('hex');
    const ttlMs = 10 * 60 * 1000;
    const otpHash = sha256(`${nonce}:${otp}:${sessionSecret}`);

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Admin Security" <${gmailUser}>`,
      to: adminEmail,
      subject: `Your Admin Verification Code: ${otp}`,
      text: `Your one-time verification code is: ${otp}\n\nExpires in 10 minutes.`,
      html: `<div style="font-family:Inter,Arial,sans-serif;background:#0b0e14;color:#eef2fa;padding:28px;border-radius:16px;max-width:460px;margin:0 auto;">
        <h2 style="margin:0 0 12px;color:#fff;">Admin Verification Code</h2>
        <div style="font-family:monospace;font-size:32px;font-weight:800;letter-spacing:0.25em;text-align:center;background:#141923;color:#bbf36b;border:1px solid #293245;border-radius:12px;padding:16px;">${otp}</div>
        <p style="margin:18px 0 0;color:#9aa8bf;font-size:12px;">Expires in 10 minutes.</p>
      </div>`,
    });

    const token = signToken(
      { otpHash, nonce, attemptsLeft: 5, exp: Date.now() + ttlMs },
      sessionSecret
    );
    res.setHeader(
      'Set-Cookie',
      serializeCookie(CHALLENGE_COOKIE, token, 600, isSecureRequest(req))
    );

    return res.status(200).json({
      ok: true,
      emailHint: maskEmail(adminEmail),
      expiresInSeconds: 600,
    });
  } catch (err) {
    console.error('OTP request error:', err);
    return res.status(502).json({
      error: 'Could not send OTP via Gmail SMTP. Check GMAIL_USER and GMAIL_APP_PASSWORD.',
    });
  }
}
