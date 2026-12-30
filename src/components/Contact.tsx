import React, { useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { Tilt3DCard } from './Tilt3DCard';
import { MoreLinksModal } from './MoreLinksModal';

export const Contact: React.FC = () => {
  const { contactConfig, socialMediaLinks, extraContactLinks = [] } = useSiteContent();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [statusMessage, setStatusMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [showLinksModal, setShowLinksModal] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatusMessage(`Email: ${contactConfig.email}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !message) {
      setStatusMessage('Please enter your name and message.');
      return;
    }

    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);

    setStatusMessage('Opening your email app with draft prepared...');
    window.location.href = `mailto:${contactConfig.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="page-view">
      <section className="page-section container" aria-labelledby="contact-title">
        <div className="page-header">
          <div>
            <span className="eyebrow">Contact Page · Let’s Connect</span>
            <h1 id="contact-title" style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.6rem)', marginBottom: 0 }}>
              Let’s build something <span className="accent-gradient">great.</span>
            </h1>
          </div>
          <p>{contactConfig.subtitle}</p>
        </div>

        <Tilt3DCard className="contact-wrap" maxTilt={3.5} glare={true}>
          <div className="depth-1">
            <h2 style={{ fontSize: '1.75rem', marginBottom: '10px' }}>Direct Contact</h2>
            <p style={{ marginBottom: '12px' }}>{contactConfig.ctaSubtext}</p>

            <div className="contact-links-list">
              <div className="contact-item">
                <div>
                  <small>Email</small>
                  <div>
                    <a href={`mailto:${contactConfig.email}`}>{contactConfig.email}</a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="tag"
                  style={{
                    cursor: 'pointer',
                    color: copied ? 'var(--accent)' : 'var(--text)',
                  }}
                >
                  {copied ? 'Copied ✓' : 'Copy'}
                </button>
              </div>

              <a className="contact-item" href={contactConfig.phoneHref}>
                <div>
                  <small>Phone</small>
                  <div>{contactConfig.phone}</div>
                </div>
                <span aria-hidden="true">↗</span>
              </a>

              <div className="contact-item">
                <div>
                  <small>Location</small>
                  <div>{contactConfig.location}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
                <a
                  className="btn"
                  href={socialMediaLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ flex: 1, minWidth: '120px' }}
                >
                  GitHub ↗
                </a>
                <a
                  className="btn"
                  href={socialMediaLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ flex: 1, minWidth: '120px' }}
                >
                  LinkedIn ↗
                </a>
                <button
                  type="button"
                  className="btn"
                  style={{ flex: 1, minWidth: '130px' }}
                  onClick={() => setShowLinksModal(true)}
                >
                  More Links{extraContactLinks.length > 0 ? ` (${extraContactLinks.length})` : ''} ↗
                </button>
              </div>
            </div>

            <p className="form-note">
              This form opens your email app directly. No personal data is stored on a server.
            </p>
          </div>

          <form id="contact-form" className="depth-1" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                required
                maxLength={100}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="email">Your email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@domain.com"
                required
                maxLength={254}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="message">Your message</label>
              <textarea
                id="message"
                name="message"
                placeholder="Tell me about the role, collaboration, or project idea..."
                required
                maxLength={1500}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              ></textarea>
            </div>

            <button className="btn btn-primary" type="submit">
              Open email draft <span aria-hidden="true">↗</span>
            </button>

            {statusMessage && (
              <p id="form-status" className="form-status" role="status" style={{ color: 'var(--accent)' }}>
                {statusMessage}
              </p>
            )}
          </form>
        </Tilt3DCard>
      </section>

      {showLinksModal && <MoreLinksModal onClose={() => setShowLinksModal(false)} />}
    </div>
  );
};
