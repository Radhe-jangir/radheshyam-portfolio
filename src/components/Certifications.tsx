import React, { useState, useRef } from 'react';
import { type Certification } from '../portfolio';
import { useSiteContent } from '../context/SiteContentContext';
import { Tilt3DCard } from './Tilt3DCard';
import { PortalModal } from './PortalModal';

function isPdfCert(cert: Certification): boolean {
  if (cert.certificate_file_type === 'pdf') return true;
  if (!cert.certificate_file_url) return false;
  return (
    cert.certificate_file_url.toLowerCase().includes('.pdf') ||
    cert.certificate_file_url.startsWith('data:application/pdf')
  );
}

export const Certifications: React.FC = () => {
  const { certifications: list } = useSiteContent();
  const [filter, setFilter] = useState<'all' | 'ai' | 'security' | 'corporate'>('all');
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  const filtered = list.filter((c) => filter === 'all' || c.category === filter);

  const closeModal = () => {
    setSelectedCert(null);
    setTimeout(() => triggerRef.current?.focus(), 0);
  };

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
            Selected certifications and industry simulations across LLM Security, Generative AI, Cloud, and Technology programs. Click any card to preview the credential.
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
          {filtered.map((cert, idx) => {
            const hasFile = Boolean(cert.certificate_file_url);
            const pdf = isPdfCert(cert);
            return (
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
                  <div className={`cert-seal ${cert.logo_path ? 'has-logo' : ''}`}>
                    {cert.logo_path ? (
                      <img src={cert.logo_path} alt={`${cert.subtitle} logo`} />
                    ) : (
                      cert.seal
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {hasFile && (
                      <span className="tag" style={{ color: 'var(--accent-2)' }}>
                        {pdf ? 'PDF' : 'IMG'}
                      </span>
                    )}
                    <span className="tag" style={{ color: 'var(--accent)' }}>
                      {cert.date}
                    </span>
                  </div>
                </div>

                {hasFile && !pdf && (
                  <div className="cert-thumb depth-1">
                    <img
                      src={cert.certificate_file_url}
                      alt={`${cert.title} preview`}
                      loading="lazy"
                    />
                  </div>
                )}

                <h3 className="depth-1">{cert.title}</h3>
                <div className="cert-issuer depth-1">{cert.subtitle}</div>
                <p className="cert-desc depth-1">{cert.description}</p>

                <div className="cert-bottom depth-1">
                  <span>CREDENTIAL 0{idx + 1}</span>
                  <span style={{ color: 'var(--text)', fontWeight: 700 }}>
                    {hasFile ? (pdf ? 'Preview PDF ↗' : 'View Image ↗') : 'Inspect ↗'}
                  </span>
                </div>
              </Tilt3DCard>
            );
          })}
        </div>
      </section>

      {selectedCert && (
        <PortalModal
          onClose={closeModal}
          ariaLabelledBy="cert-dialog-title"
          className="cert-modal-wide"
          style={{ borderTop: `5px solid ${selectedCert.color_code}` }}
        >
          <div className="dialog-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                className={`cert-seal ${selectedCert.logo_path ? 'has-logo' : ''}`}
                style={{ '--cert-accent': selectedCert.color_code } as React.CSSProperties}
              >
                {selectedCert.logo_path ? (
                  <img src={selectedCert.logo_path} alt={`${selectedCert.subtitle} logo`} />
                ) : (
                  selectedCert.seal
                )}
              </div>
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {selectedCert.subtitle}
              </span>
            </div>
            <button
              className="icon-btn"
              type="button"
              onClick={closeModal}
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

          {selectedCert.certificate_file_url && (
            <div className="cert-preview-viewer">
              {isPdfCert(selectedCert) ? (
                <iframe
                  src={selectedCert.certificate_file_url}
                  title={`${selectedCert.title} PDF`}
                  className="cert-preview-pdf"
                />
              ) : (
                <img
                  src={selectedCert.certificate_file_url}
                  alt={selectedCert.title}
                  className="cert-preview-img"
                />
              )}
            </div>
          )}

          <p style={{ fontSize: '0.96rem', marginBottom: '22px' }}>
            {selectedCert.description}
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {selectedCert.certificate_file_url && (
              <a
                className="btn btn-primary"
                href={selectedCert.certificate_file_url}
                target="_blank"
                rel="noopener noreferrer"
                download={selectedCert.certificate_file_name || undefined}
              >
                {isPdfCert(selectedCert) ? 'Open / Download PDF ↗' : 'Open Full Image ↗'}
              </a>
            )}
            {selectedCert.certificate_link && (
              <a
                className={`btn ${selectedCert.certificate_file_url ? '' : 'btn-primary'}`}
                href={selectedCert.certificate_link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Verify Credential <span aria-hidden="true">↗</span>
              </a>
            )}
            <button className="btn" type="button" onClick={closeModal}>
              Close
            </button>
          </div>
        </PortalModal>
      )}
    </div>
  );
};
