import {
  CHALLENGE_COOKIE,
  SESSION_COOKIE,
  getRequiredSecretEnv,
  isSecureRequest,
  parseCookies,
  readJsonBody,
  safeEqual,
  serializeCookie,
  sha256,
  signToken,
  sleep,
  verifyToken,
  type AdminSessionPayload,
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
    return res.status(503).json({ error: 'Server 2FA is not configured.' });
  }

  const secure = isSecureRequest(req);
  const cookies = parseCookies(req);
  const challenge = verifyToken<OtpChallengePayload>(
    cookies[CHALLENGE_COOKIE],
    env.sessionSecret
  );

  if (!challenge || challenge.attemptsLeft <= 0) {
    res.setHeader('Set-Cookie', serializeCookie(CHALLENGE_COOKIE, '', 0, secure));
    return res.status(401).json({
      error: 'Verification code expired or locked. Please re-enter your secret credential.',
      expired: true,
    });
  }

  const body = readJsonBody<{ code?: string }>(req);
  const code = typeof body.code === 'string' ? body.code.replace(/\D/g, '') : '';

  if (code.length !== 6) {
    return res.status(400).json({ error: 'Enter the 6-digit verification code.' });
  }

  const expectedHash = sha256(`${challenge.nonce}:${code}:${env.sessionSecret}`);
  if (!safeEqual(expectedHash, challenge.otpHash)) {
    await sleep(350);
    const remaining = challenge.attemptsLeft - 1;
    if (remaining <= 0) {
      res.setHeader('Set-Cookie', serializeCookie(CHALLENGE_COOKIE, '', 0, secure));
      return res.status(401).json({
        error: 'Too many invalid attempts. Please start over.',
        expired: true,
      });
    }
    const updatedToken = signToken<OtpChallengePayload>(
      { ...challenge, attemptsLeft: remaining },
      env.sessionSecret
    );
    res.setHeader(
      'Set-Cookie',
      serializeCookie(
        CHALLENGE_COOKIE,
        updatedToken,
        Math.max(1, Math.floor((challenge.exp - Date.now()) / 1000)),
        secure
      )
    );
    return res.status(401).json({
      error: `Invalid code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    });
  }

  // Valid OTP → clear challenge & issue 12-hour HttpOnly session cookie
  const sessionTtlSec = 12 * 60 * 60;
  const session: AdminSessionPayload = {
    sub: env.adminEmail,
    role: 'owner',
    exp: Date.now() + sessionTtlSec * 1000,
  };
  const sessionToken = signToken(session, env.sessionSecret);

  res.setHeader('Set-Cookie', [
    serializeCookie(CHALLENGE_COOKIE, '', 0, secure),
    serializeCookie(SESSION_COOKIE, sessionToken, sessionTtlSec, secure),
  ]);

  return res.status(200).json({
    ok: true,
    authenticated: true,
    publishConfigured: Boolean(process.env.GITHUB_TOKEN),
  });
}
