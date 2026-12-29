import { buildResumeDefaultsTs } from '../../src/adminExport';
import type { ResumeData, ResumeStyle } from '../../src/resumeDefaults';
import {
  getVerifiedSession,
  readJsonBody,
  type ApiRequest,
  type ApiResponse,
} from './_utils';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  const session = getVerifiedSession(req);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in with 2FA.' });
  }

  const githubToken = process.env.GITHUB_TOKEN || '';
  const githubRepo = (process.env.GITHUB_REPO || 'Radhe-jangir/radheshyam-portfolio').trim();
  const githubBranch = (process.env.GITHUB_BRANCH || 'main').trim();

  if (!githubToken) {
    return res.status(503).json({
      error: 'GITHUB_TOKEN is not configured in Vercel. Add it to publish directly from any device, or export resumeDefaults.ts.',
    });
  }

  const body = readJsonBody<{ data?: ResumeData; style?: ResumeStyle }>(req);
  if (!body.data || !body.style || typeof body.data.fullName !== 'string') {
    return res.status(400).json({ error: 'Invalid resume payload.' });
  }

  const filePath = 'src/resumeDefaults.ts';
  const apiBase = `https://api.github.com/repos/${githubRepo}/contents/${filePath}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${githubToken}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'radheshyam-portfolio-admin',
  };

  try {
    // 1. Fetch current SHA
    const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(githubBranch)}`, {
      method: 'GET',
      headers,
    });
    if (!getRes.ok) {
      const text = await getRes.text();
      return res.status(502).json({
        error: `GitHub read failed (${getRes.status}): ${text.slice(0, 180)}`,
      });
    }
    const current = (await getRes.json()) as { sha?: string };
    const sourceCode = buildResumeDefaultsTs(body.data, body.style);
    const contentBase64 = Buffer.from(sourceCode, 'utf8').toString('base64');

    // 2. Commit updated resumeDefaults.ts to trigger Vercel auto-deploy
    const putRes = await fetch(apiBase, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: 'chore(resume): update resume via private admin panel',
        content: contentBase64,
        sha: current.sha,
        branch: githubBranch,
      }),
    });

    if (!putRes.ok) {
      const text = await putRes.text();
      return res.status(502).json({
        error: `GitHub commit failed (${putRes.status}): ${text.slice(0, 180)}`,
      });
    }

    const result = (await putRes.json()) as { commit?: { html_url?: string } };
    return res.status(200).json({
      ok: true,
      commitUrl: result.commit?.html_url || '',
      message: 'Published! Vercel will redeploy your live resume shortly.',
    });
  } catch (err) {
    console.error('Publish failed:', err);
    return res.status(500).json({ error: 'Unexpected error while publishing to GitHub.' });
  }
}
