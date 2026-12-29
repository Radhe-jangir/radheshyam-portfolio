import React, { useState, useEffect, useRef } from 'react';
import { certifications, type Certification } from '../portfolio';
import { Tilt3DCard } from './Tilt3DCard';

export const Certifications: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'ai' | 'security' | 'corporate'>('all');
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const list = certifications.certifications;
  const filtered = list.filter((c) => filter === 'all' || c.category === filter);

  useEffect(() => {
    if (!selectedCert) return;
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
      triggerRef.current?.focus();
    };
  }, [selectedCert]);

  return (
    <div className="page-view">
      <section className="page-section container" aria-labelledby="certs-title">
        <div className="page-header">
          <div>
            <span className="eyebrow">Certifications Page · {list.length} Credentials</span>
            <h1 id="certs-title" style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.6rem)', marginBottom: 0 }}>
              Verified learning &amp; <span className="accent-gradient">credentials.</span>
            </h1>
          </div>
          <p>
            Selected certifications and industry simulations across LLM Security, Generative AI, Cloud, and Technology programs.
          </p>
        </div>

        {/* Category Filters */}
        <div className="filters" role="group" aria-label="Filter certifications">
          {[
            { key: 'all', label: `All credentials (${list.length})` },
            { key: 'ai', label: 'AI & Cloud' },
            { key: 'security', label: 'LLM & Security' },
            { key: 'corporate', label: 'Corporate Programs' },
          ].map((btn) => (
            <button
              key={btn.key}
              className="filter"
              type="button"
              aria-pressed={filter === btn.key}
              onClick={() => setFilter(btn.key as 'all' | 'ai' | 'security' | 'corporate')}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* 3D Foil Certificate Cards */}
        <div className="certs-grid">
          {filtered.map((cert, idx) => (
            <Tilt3DCard
              key={cert.id}
              as="article"
              className="cert-plaque"
              maxTilt={11}
              style={{ '--cert-accent': cert.color_code } as React.CSSProperties}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setSelectedCert(cert);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerRef.current = e.currentTarget;
                  setSelectedCert(cert);
                }
              }}
            >
              <div className="cert-top depth-2">
                <div className="cert-seal" aria-hidden="true">
                  {cert.seal}
                </div>
                <span className="tag" style={{ color: 'var(--accent)' }}>
                  {cert.date}
                </span>
              </div>

              <h3 className="depth-1">{cert.title}</h3>
              <div className="cert-issuer depth-1">{cert.subtitle}</div>
              <p className="cert-desc depth-1">{cert.description}</p>

              <div className="cert-bottom depth-1">
                <span>CREDENTIAL 0{idx + 1}</span>
                <span style={{ color: 'var(--text)', fontWeight: 700 }}>Inspect ↗</span>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* 3D Certificate Spotlight Modal */}
      {selectedCert && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCert(null);
          }}
        >
          <div
            className="modal-card"
            style={{
              borderTop: `5px solid ${selectedCert.color_code}`,
            }}
          >
            <div className="dialog-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  className="cert-seal"
                  style={{ '--cert-accent': selectedCert.color_code } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {selectedCert.seal}
                </div>
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  {selectedCert.subtitle}
                </span>
              </div>
              <button
                ref={closeBtnRef}
                className="icon-btn"
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate details"
              >
                ×
              </button>
            </div>

            <h2 id="cert-dialog-title" style={{ marginBottom: '12px' }}>
              {selectedCert.title}
            </h2>

            <div className="tags" style={{ marginBottom: '18px' }}>
              <span className="tag" style={{ color: 'var(--accent)' }}>
                {selectedCert.alt_name}
              </span>
              <span className="tag">{selectedCert.date}</span>
              <span className="tag">
                {selectedCert.category === 'ai'
                  ? 'AI & Cloud'
                  : selectedCert.category === 'security'
                  ? 'LLM & Security'
                  : 'Corporate Program'}
              </span>
            </div>

            <p style={{ fontSize: '0.98rem', marginBottom: '26px' }}>
              {selectedCert.description}
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {selectedCert.certificate_link && (
                <a
                  className="btn btn-primary"
                  href={selectedCert.certificate_link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify Credential <span aria-hidden="true">↗</span>
                </a>
              )}
              <button
                className="btn"
                type="button"
                onClick={() => setSelectedCert(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
