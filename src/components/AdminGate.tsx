import React, { useState, useEffect } from 'react';
import { AdminPanel } from './AdminPanel';

interface AdminGateProps {
  onExit: () => void;
}

type GateStage = 'checking' | 'secret' | 'otp' | 'authenticated' | 'unconfigured';

export const AdminGate: React.FC<AdminGateProps> = ({ onExit }) => {
  const [stage, setStage] = useState<GateStage>(() =>
    __ADMIN_ENABLED__ ? 'authenticated' : 'checking'
  );
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [emailHint, setEmailHint] = useState('');
  const [publishConfigured, setPublishConfigured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (__ADMIN_ENABLED__) return;
    let active = true;

    fetch('/api/admin/session', { credentials: 'same-origin' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to reach auth endpoint.');
        return res.json() as Promise<{
          authenticated?: boolean;
          configured?: boolean;
          publishConfigured?: boolean;
          emailHint?: string;
        }>;
      })
      .then((json) => {
        if (!active) return;
        setPublishConfigured(Boolean(json.publishConfigured));
        if (json.emailHint) setEmailHint(json.emailHint);
        if (json.authenticated) {
          setStage('authenticated');
        } else if (json.configured === false) {
          setStage('unconfigured');
        } else {
          setStage('secret');
        }
      })
      .catch(() => {
        if (!active) return;
        setStage('unconfigured');
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!secret.trim()) {
      setError('Enter your secret credential.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/request-otp', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        emailHint?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Verification failed.');
        return;
      }
      setSecret('');
      if (json.emailHint) setEmailHint(json.emailHint);
      setInfo(`6-digit verification code sent to ${json.emailHint || 'your Gmail'}.`);
      setStage('otp');
    } catch {
      setError('Network error while requesting verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) {
      setError('Please enter the 6-digit code from your Gmail.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/verify-otp', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: digits }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        authenticated?: boolean;
        publishConfigured?: boolean;
        error?: string;
        expired?: boolean;
      };
      if (!res.ok || !json.authenticated) {
        setError(json.error || 'Invalid verification code.');
        if (json.expired) {
          setCode('');
          setStage('secret');
        }
        return;
      }
      setCode('');
      setPublishConfigured(Boolean(json.publishConfigured));
      setStage('authenticated');
    } catch {
      setError('Network error while verifying code.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!__ADMIN_ENABLED__) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          credentials: 'same-origin',
        });
      } catch {
        // ignore
      }
    }
    setStage(__ADMIN_ENABLED__ ? 'authenticated' : 'secret');
    setInfo('');
    setError('');
    onExit();
  };

  if (stage === 'authenticated') {
    return (
      <AdminPanel
        onExit={onExit}
        onLogout={handleLogout}
        remoteMode={!__ADMIN_ENABLED__}
        publishConfigured={publishConfigured}
      />
    );
  }

  return (
    <div className="page-view">
      <section className="page-section container admin-gate-wrap" aria-labelledby="gate-title">
        <div className="admin-gate-card">
          <div className="admin-lock-badge" aria-hidden="true">
            2FA
          </div>

          {stage === 'checking' && (
            <>
              <span className="eyebrow">Verifying Session</span>
              <h1 id="gate-title" style={{ fontSize: '1.9rem', marginBottom: '10px' }}>
                Checking access...
              </h1>
              <p>Validating your secure HTTP-only admin session.</p>
            </>
          )}

          {stage === 'unconfigured' && (
            <>
              <span className="eyebrow">Setup Required</span>
              <h1 id="gate-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
                Admin 2FA not configured
              </h1>
              <p style={{ marginBottom: '16px' }}>
                Add these environment variables in your <strong>Vercel Project Settings → Environment Variables</strong> (never commit them to Git):
              </p>
              <ul className="journey-list" style={{ marginBottom: '22px', fontSize: '0.84rem' }}>
                <li><code>ADMIN_EMAIL</code> — your Gmail address</li>
                <li><code>ADMIN_SECRET</code> — your secret passphrase</li>
                <li><code>SESSION_SECRET</code> — random 64-char hex string</li>
                <li><code>GMAIL_USER</code> — your Gmail address</li>
                <li><code>GMAIL_APP_PASSWORD</code> — Google 16-char App Password</li>
                <li><code>GITHUB_TOKEN</code> — optional, enables 1-click live publish</li>
              </ul>
              <button type="button" className="btn" onClick={onExit}>
                Back to Portfolio
              </button>
            </>
          )}

          {stage === 'secret' && (
            <form onSubmit={handleRequestOtp}>
              <span className="eyebrow">Step 1 of 2 · Owner Verification</span>
              <h1 id="gate-title" style={{ fontSize: '2rem', marginBottom: '10px' }}>
                Restricted Access
              </h1>
              <p style={{ marginBottom: '22px', fontSize: '0.92rem' }}>
                Enter your secret credential. A one-time 6-digit verification code will be sent to{' '}
                {emailHint ? <strong>{emailHint}</strong> : 'your Gmail'}.
              </p>

              <div className="field">
                <label htmlFor="admin-secret-input">Secret Credential</label>
                <input
                  id="admin-secret-input"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your secret passphrase"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              {error && (
                <p className="gate-error" role="alert">
                  {error}
                </p>
              )}

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '18px' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Sending code...' : 'Send Gmail Code →'}
                </button>
                <button type="button" className="btn" onClick={onExit}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {stage === 'otp' && (
            <form onSubmit={handleVerifyOtp}>
              <span className="eyebrow">Step 2 of 2 · Gmail OTP</span>
              <h1 id="gate-title" style={{ fontSize: '2rem', marginBottom: '10px' }}>
                Enter 6-Digit Code
              </h1>
              {info && (
                <p className="gate-info" role="status">
                  {info}
                </p>
              )}

              <div className="field">
                <label htmlFor="admin-otp-input">One-Time Code (expires in 10 min)</label>
                <input
                  id="admin-otp-input"
                  className="otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  disabled={loading}
                />
              </div>

              {error && (
                <p className="gate-error" role="alert">
                  {error}
                </p>
              )}

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '18px' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify & Unlock →'}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={loading}
                  onClick={() => {
                    setCode('');
                    setError('');
                    setInfo('');
                    setStage('secret');
                  }}
                >
                  Start Over
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
