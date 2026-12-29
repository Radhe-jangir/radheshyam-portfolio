import {
  CHALLENGE_COOKIE,
  SESSION_COOKIE,
  isSecureRequest,
  serializeCookie,
  type ApiRequest,
  type ApiResponse,
} from './_utils';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secure = isSecureRequest(req);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Set-Cookie', [
    serializeCookie(SESSION_COOKIE, '', 0, secure),
    serializeCookie(CHALLENGE_COOKIE, '', 0, secure),
  ]);

  return res.status(200).json({ ok: true });
}
