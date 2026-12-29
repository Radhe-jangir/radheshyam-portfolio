import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import {
  CHALLENGE_COOKIE,
  getRequiredSecretEnv,
  isSecureRequest,
  maskEmail,
  readJsonBody,
  safeEqual,
  serializeCookie,
  sha256,
  signToken,
  sleep,
  type ApiRequest,
  type ApiResponse,
  type OtpChallengePayload,
} from './_utils';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  const env = getRequiredSecretEnv();
  if (!env.ok) {
    return res.status(503).json({
      error: 'Server 2FA environment variables are not configured yet.',
    });
  }

  const body = readJsonBody<{ secret?: string }>(req);
  const submittedSecret = typeof body.secret === 'string' ? body.secret : '';

  if (!submittedSecret || !safeEqual(submittedSecret, env.adminSecret)) {
    await sleep(450);
    return res.status(401).json({ error: 'Invalid secret credential.' });
  }

  // Generate CSPRNG 6-digit OTP
  const otp = String(crypto.randomInt(100000, 1000000));
  const nonce = crypto.randomBytes(16).toString('hex');
  const ttlMs = 10 * 60 * 1000; // 10 minutes
  const otpHash = sha256(`${nonce}:${otp}:${env.sessionSecret}`);

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.gmailUser,
        pass: env.gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Admin Security" <${env.gmailUser}>`,
      to: env.adminEmail,
      subject: `Your Admin Verification Code: ${otp}`,
      text: `Your one-time verification code for Radheshyam Portfolio Admin is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this login, rotate your ADMIN_SECRET immediately.`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#0b0e14;color:#eef2fa;padding:28px;border-radius:16px;max-width:460px;margin:0 auto;">
          <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#5eead4;font-weight:700;margin-bottom:10px;">
            Portfolio Admin 2FA
          </div>
          <h2 style="margin:0 0 12px;font-size:20px;color:#ffffff;">Verification Code</h2>
          <p style="margin:0 0 20px;color:#9aa8bf;font-size:14px;line-height:1.5;">
            Enter this one-time 6-digit code to unlock your admin panel:
          </p>
          <div style="font-family:'JetBrains Mono',monospace;font-size:32px;font-weight:800;letter-spacing:0.25em;text-align:center;background:#141923;color:#bbf36b;border:1px solid #293245;border-radius:12px;padding:16px;">
            ${otp}
          </div>
          <p style="margin:20px 0 0;color:#9aa8bf;font-size:12px;line-height:1.5;">
            Expires in <strong>10 minutes</strong>. If you did not request this login, change your <code>ADMIN_SECRET</code> in Vercel immediately.
          </p>
        </div>
      `,
    });
  } catch (err) {
    console.error('Failed to send OTP email:', err);
    return res.status(502).json({
      error: 'Could not send OTP via Gmail SMTP. Check GMAIL_USER and GMAIL_APP_PASSWORD.',
    });
  }

  const challenge: OtpChallengePayload = {
    otpHash,
    nonce,
    attemptsLeft: 5,
    exp: Date.now() + ttlMs,
  };
  const token = signToken(challenge, env.sessionSecret);
  res.setHeader(
    'Set-Cookie',
    serializeCookie(CHALLENGE_COOKIE, token, 600, isSecureRequest(req))
  );

  return res.status(200).json({
    ok: true,
    emailHint: maskEmail(env.adminEmail),
    expiresInSeconds: 600,
  });
}
