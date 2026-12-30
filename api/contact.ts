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

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanHeader(str: string): string {
  return str.replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    res.setHeader('Cache-Control', 'no-store');

    let body: {
      name?: unknown;
      email?: unknown;
      message?: unknown;
      website?: unknown;
    } = {};

    if (typeof req.body === 'string') {
      try {
        body = JSON.parse(req.body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON request.' });
      }
    } else if (req.body && typeof req.body === 'object') {
      body = req.body as typeof body;
    }

    // Silent honeypot trap for spam bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return res.status(200).json({ ok: true, message: 'Message sent!' });
    }

    const name = cleanHeader(typeof body.name === 'string' ? body.name : '');
    const email = cleanHeader(typeof body.email === 'string' ? body.email : '');
    const message = (typeof body.message === 'string' ? body.message : '').trim();

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ error: 'Please enter your name (2–100 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (message.length < 5 || message.length > 2000) {
      return res.status(400).json({ error: 'Message must be between 5 and 2000 characters.' });
    }

    const gmailUser = (process.env.GMAIL_USER || '').trim().replace(/^["']|["']$/g, '');
    const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '')
      .replace(/^["']|["']$/g, '')
      .replace(/\s+/g, '');
    const targetEmail = (process.env.ADMIN_EMAIL || gmailUser)
      .trim()
      .replace(/^["']|["']$/g, '');

    if (!gmailUser || !gmailAppPassword || !targetEmail) {
      const missing: string[] = [];
      if (!gmailUser) missing.push('GMAIL_USER');
      if (!gmailAppPassword) missing.push('GMAIL_APP_PASSWORD');
      return res.status(503).json({
        error: `Email service not configured (missing: ${missing.join(', ')}).`,
      });
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');
    const submittedAt = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const info = await transporter.sendMail({
      from: `"${name.replace(/"/g, '')} via Portfolio" <${gmailUser}>`,
      to: targetEmail,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `Portfolio Inquiry from ${name}`,
      headers: {
        'X-Entity-Ref-ID': `portfolio-${Date.now()}`,
      },
      text: `New message from your portfolio website!\n\nName: ${name}\nEmail: ${email}\nTime: ${submittedAt} IST\n\nMessage:\n${message}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#070a11;color:#f1f5ff;padding:28px;border-radius:16px;max-width:560px;margin:0 auto;border:1px solid #293245;">
          <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#5eead4;font-weight:700;margin-bottom:8px;">
            New Portfolio Inquiry
          </div>
          <h2 style="margin:0 0 18px;font-size:20px;color:#bbf36b;">Message from ${safeName}</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px;">
            <tr>
              <td style="padding:6px 0;color:#9aa9c4;width:90px;"><strong>Name</strong></td>
              <td style="padding:6px 0;color:#f1f5ff;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#9aa9c4;"><strong>Email</strong></td>
              <td style="padding:6px 0;"><a href="mailto:${safeEmail}" style="color:#5eead4;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#9aa9c4;"><strong>Received</strong></td>
              <td style="padding:6px 0;color:#9aa9c4;">${escapeHtml(submittedAt)} IST</td>
            </tr>
          </table>
          <div style="background:#111724;border:1px solid #293245;border-radius:12px;padding:16px;font-size:14px;line-height:1.6;color:#eef2fa;">
            ${safeMessage}
          </div>
          <p style="margin:18px 0 0;font-size:12px;color:#9aa9c4;">
            Hit <strong>Reply</strong> in Gmail to respond directly to ${safeName} (${safeEmail}).
          </p>
        </div>
      `,
    });

    console.log('Contact email accepted by Gmail SMTP:', info.messageId);
    return res.status(200).json({
      ok: true,
      message: 'Message sent! Thank you — I will reply to your email shortly.',
    });
  } catch (err: unknown) {
    const e = err as { code?: string; responseCode?: number; message?: string };
    console.error('Contact form SMTP error:', e?.code, e?.responseCode, e?.message);

    if (e?.code === 'EAUTH' || e?.responseCode === 535) {
      return res.status(502).json({
        error: 'Gmail login failed (EAUTH). Check GMAIL_USER and regenerate your 16-char Google App Password in Vercel.',
      });
    }
    if (e?.code === 'ETIMEDOUT' || e?.code === 'ECONNECTION') {
      return res.status(504).json({
        error: 'Gmail SMTP connection timed out. Please try again in a moment.',
      });
    }
    return res.status(502).json({
      error: `Email delivery failed (${e?.code || e?.responseCode || 'SMTP error'}). Please try again or email directly.`,
    });
  }
}
