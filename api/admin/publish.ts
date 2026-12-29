import crypto from 'node:crypto';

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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    res.setHeader('Cache-Control', 'no-store');
    const sessionSecret = process.env.SESSION_SECRET || '';
    if (!verifySession(req, sessionSecret)) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in first.' });
    }

    const githubToken = process.env.GITHUB_TOKEN || '';
    const githubRepo = (process.env.GITHUB_REPO || 'Radhe-jangir/radheshyam-portfolio').trim();
    const githubBranch = (process.env.GITHUB_BRANCH || 'main').trim();

    if (!githubToken) {
      return res.status(503).json({
        error: 'GITHUB_TOKEN is not set in Vercel. Add it to publish live from PC/phone, or export siteContent.json.',
      });
    }

    let body: { siteContent?: Record<string, unknown> } = {};
    if (typeof req.body === 'string') {
      try {
        body = JSON.parse(req.body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON body.' });
      }
    } else if (req.body && typeof req.body === 'object') {
      body = req.body as typeof body;
    }

    const sc = body.siteContent;
    if (
      !sc ||
      typeof sc !== 'object' ||
      !sc.greeting ||
      !Array.isArray(sc.projects) ||
      !Array.isArray(sc.experiences) ||
      !Array.isArray(sc.certifications) ||
      !sc.resumeData ||
      !sc.resumeStyle
    ) {
      return res.status(400).json({ error: 'Invalid siteContent payload.' });
    }

    const apiBase = `https://api.github.com/repos/${githubRepo}/contents/src/siteContent.json`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${githubToken}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'radheshyam-portfolio-admin',
    };

    const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(githubBranch)}`, {
      method: 'GET',
      headers,
    });
    if (!getRes.ok) {
      const txt = await getRes.text();
      return res.status(502).json({ error: `GitHub read failed (${getRes.status}): ${txt.slice(0, 160)}` });
    }
    const current = (await getRes.json()) as { sha?: string };

    const formattedJson = `${JSON.stringify(sc, null, 2)}\n`;
    const putRes = await fetch(apiBase, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: 'chore(cms): update website content via admin panel',
        content: Buffer.from(formattedJson, 'utf8').toString('base64'),
        sha: current.sha,
        branch: githubBranch,
      }),
    });

    if (!putRes.ok) {
      const txt = await putRes.text();
      return res.status(502).json({ error: `GitHub commit failed (${putRes.status}): ${txt.slice(0, 160)}` });
    }

    const result = (await putRes.json()) as { commit?: { html_url?: string } };
    return res.status(200).json({
      ok: true,
      commitUrl: result.commit?.html_url || '',
      message: 'Entire website published! Vercel is redeploying now (~20–30 sec).',
    });
  } catch (err) {
    console.error('Publish error:', err);
    return res.status(500).json({ error: 'Unexpected error while publishing to GitHub.' });
  }
}
