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
  const [otpRequired, setOtpRequired] = useState(false);
  const [missingVars, setMissingVars] = useState<string[]>([]);
  const [apiError, setApiError] = useState('');
  const [publishConfigured, setPublishConfigured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (__ADMIN_ENABLED__) return;
    let active = true;

    fetch('/api/admin/session', { credentials: 'same-origin' })
      .then(async (res) => {
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`API returned HTTP ${res.status}${text ? `: ${text.slice(0, 120)}` : ''}`);
        }
        return JSON.parse(text) as {
          authenticated?: boolean;
          configured?: boolean;
          missing?: string[];
          otpRequired?: boolean;
          publishConfigured?: boolean;
          emailHint?: string;
        };
      })
      .then((json) => {
        if (!active) return;
        setPublishConfigured(Boolean(json.publishConfigured));
        setOtpRequired(Boolean(json.otpRequired));
        if (json.emailHint) setEmailHint(json.emailHint);
        if (json.missing) setMissingVars(json.missing);

        if (json.authenticated) {
          setStage('authenticated');
        } else if (json.configured === false) {
          setStage('unconfigured');
        } else {
          setStage('secret');
        }
      })
      .catch((err: Error) => {
        if (!active) return;
        setApiError(err.message || 'Unable to reach /api/admin/session.');
        setStage('unconfigured');
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSecretSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!secret.trim()) {
      setError('Enter your secret credential.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = otpRequired ? '/api/admin/request-otp' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        authenticated?: boolean;
        publishConfigured?: boolean;
        error?: string;
        emailHint?: string;
      };

      if (!res.ok || !json.ok) {
        setError(json.error || `Sign-in failed (HTTP ${res.status}).`);
        return;
      }

      setSecret('');

      if (otpRequired) {
        if (json.emailHint) setEmailHint(json.emailHint);
        setInfo(`6-digit code sent to ${json.emailHint || 'your Gmail'}.`);
        setStage('otp');
      } else {
        setPublishConfigured(Boolean(json.publishConfigured));
        setStage('authenticated');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) {
      setError('Enter the 6-digit code from your Gmail.');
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
      const json = (await res.json().catch(() => ({}))) as {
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
            {otpRequired ? '2FA' : 'KEY'}
          </div>

          {stage === 'checking' && (
            <>
              <span className="eyebrow">Verifying Session</span>
              <h1 id="gate-title" style={{ fontSize: '1.9rem', marginBottom: '10px' }}>
                Checking access...
              </h1>
              <p>Validating your secure owner session.</p>
            </>
          )}

          {stage === 'unconfigured' && (
            <>
              <span className="eyebrow">Setup Required</span>
              <h1 id="gate-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
                Admin not ready yet
              </h1>
              {apiError && (
                <p className="gate-error" role="alert" style={{ marginBottom: '14px' }}>
                  {apiError}
                </p>
              )}
              {missingVars.length > 0 ? (
                <>
                  <p style={{ marginBottom: '12px', fontSize: '0.9rem' }}>
                    Missing in <strong>Vercel → Settings → Environment Variables</strong> (then Redeploy):
                  </p>
                  <ul className="journey-list" style={{ marginBottom: '20px', fontSize: '0.84rem' }}>
                    {missingVars.map((k) => (
                      <li key={k}>
                        <code>{k}</code>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p style={{ marginBottom: '18px', fontSize: '0.9rem' }}>
                  Make sure <code>ADMIN_SECRET</code> and <code>SESSION_SECRET</code> (16+ chars) are added in <strong>Vercel → Settings → Environment Variables</strong>, then redeploy.
                </p>
              )}
              <button type="button" className="btn" onClick={onExit}>
                Back to Portfolio
              </button>
            </>
          )}

          {stage === 'secret' && (
            <form onSubmit={handleSecretSubmit}>
              <span className="eyebrow">
                {otpRequired ? 'Step 1 of 2 · Owner Verification' : 'Owner Login · Restricted'}
              </span>
              <h1 id="gate-title" style={{ fontSize: '2rem', marginBottom: '10px' }}>
                Admin Access
              </h1>
              <p style={{ marginBottom: '22px', fontSize: '0.92rem' }}>
                {otpRequired
                  ? `Enter your secret credential. A 6-digit code will be sent to ${emailHint || 'your Gmail'}.`
                  : 'Enter your secret credential to open your private Resume Admin Panel.'}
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
                  {loading
                    ? otpRequired
                      ? 'Sending code...'
                      : 'Unlocking...'
                    : otpRequired
                    ? 'Send Gmail Code →'
                    : 'Unlock Admin Panel →'}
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
