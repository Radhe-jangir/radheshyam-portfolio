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

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'application/pdf': 'pdf',
};

const ALLOWED_FOLDERS = new Set(['logos', 'images', 'certificates']);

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
        error: 'GITHUB_TOKEN is required in Vercel to upload files to your site.',
      });
    }

    let body: {
      fileName?: string;
      mimeType?: string;
      base64?: string;
      folder?: string;
    } = {};

    if (typeof req.body === 'string') {
      try {
        body = JSON.parse(req.body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON body.' });
      }
    } else if (req.body && typeof req.body === 'object') {
      body = req.body as typeof body;
    }

    const mimeType = String(body.mimeType || '').toLowerCase().trim();
    const ext = ALLOWED_MIME_EXT[mimeType];
    if (!ext) {
      return res.status(400).json({
        error: 'Unsupported file type. Allowed: PNG, JPG, WEBP, GIF, SVG, ICO, PDF.',
      });
    }

    const folder = ALLOWED_FOLDERS.has(String(body.folder || ''))
      ? String(body.folder)
      : 'images';

    const rawBase64 = String(body.base64 || '').replace(/^data:[^;]+;base64,/, '').trim();
    if (!rawBase64) {
      return res.status(400).json({ error: 'Empty file data.' });
    }

    // Approximate decoded size check (max 3 MB so Vercel 4.5 MB payload cap is never hit)
    const decodedBytes = Math.floor((rawBase64.length * 3) / 4);
    if (decodedBytes > 3 * 1024 * 1024) {
      return res.status(413).json({
        error: 'File too large for online upload (max 3 MB). Compress it or paste an external link.',
      });
    }

    const baseName = String(body.fileName || 'asset')
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'asset';

    const stamp = Date.now().toString(36);
    const safeFileName = `${baseName}-${stamp}.${ext}`;
    const repoPath = `public/uploads/${folder}/${safeFileName}`;
    const publicUrl = `/uploads/${folder}/${safeFileName}`;

    const apiBase = `https://api.github.com/repos/${githubRepo}/contents/${repoPath}`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${githubToken}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'radheshyam-portfolio-admin',
    };

    const putRes = await fetch(apiBase, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: `chore(media): upload ${safeFileName} to ${folder}`,
        content: rawBase64,
        branch: githubBranch,
      }),
    });

    if (!putRes.ok) {
      const txt = await putRes.text();
      return res.status(502).json({
        error: `GitHub upload failed (${putRes.status}): ${txt.slice(0, 160)}`,
      });
    }

    return res.status(200).json({
      ok: true,
      url: publicUrl,
      path: repoPath,
      fileName: safeFileName,
      fileType: mimeType === 'application/pdf' ? 'pdf' : 'image',
    });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: 'Unexpected error while uploading file.' });
  }
}
