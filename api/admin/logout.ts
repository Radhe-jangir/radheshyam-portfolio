interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string | string[]) => void;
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

function clearCookie(name: string, secure: boolean): string {
  const parts = [
    `${name}=`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api/admin',
    'Max-Age=0',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secure = isSecureRequest(req);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Set-Cookie', [
    clearCookie('rdj_admin_session', secure),
    clearCookie('rdj_otp_challenge', secure),
  ]);

  return res.status(200).json({ ok: true });
}
