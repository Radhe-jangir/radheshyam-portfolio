import {
  getRequiredSecretEnv,
  getVerifiedSession,
  maskEmail,
  type ApiRequest,
  type ApiResponse,
} from './_utils';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  const env = getRequiredSecretEnv();
  const session = getVerifiedSession(req);
  const publishConfigured = Boolean(process.env.GITHUB_TOKEN);

  return res.status(200).json({
    authenticated: Boolean(session),
    configured: env.ok,
    publishConfigured,
    emailHint: env.adminEmail ? maskEmail(env.adminEmail) : undefined,
  });
}
