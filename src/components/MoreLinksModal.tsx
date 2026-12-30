import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { PortalModal } from './PortalModal';

interface MoreLinksModalProps {
  onClose: () => void;
}

export const MoreLinksModal: React.FC<MoreLinksModalProps> = ({ onClose }) => {
  const { greeting, socialMediaLinks, extraContactLinks = [] } = useSiteContent();

  return (
    <PortalModal onClose={onClose} ariaLabelledBy="more-links-title" className="links-modal">
      <div className="dialog-top">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          Connect &amp; Profiles
        </span>
        <button
          className="icon-btn"
          type="button"
          onClick={onClose}
          aria-label="Close links dialog"
        >
          ×
        </button>
      </div>

      <h2 id="more-links-title" style={{ fontSize: '1.75rem', marginBottom: '14px' }}>
        All Contact &amp; Social Links
      </h2>

      <div className="contact-links-list" style={{ marginTop: 0 }}>
        <a
          className="contact-item"
          href={socialMediaLinks.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div>
            <small>GitHub</small>
            <div>{socialMediaLinks.github}</div>
          </div>
          <span aria-hidden="true">↗</span>
        </a>

        <a
          className="contact-item"
          href={socialMediaLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div>
            <small>LinkedIn</small>
            <div>{socialMediaLinks.linkedin}</div>
          </div>
          <span aria-hidden="true">↗</span>
        </a>

        <a className="contact-item" href={`mailto:${greeting.email}`}>
          <div>
            <small>Email</small>
            <div>{greeting.email}</div>
          </div>
          <span aria-hidden="true">↗</span>
        </a>

        <a className="contact-item" href={`tel:${socialMediaLinks.phone}`}>
          <div>
            <small>Phone</small>
            <div>{greeting.phone}</div>
          </div>
          <span aria-hidden="true">↗</span>
        </a>

        {extraContactLinks.map((link) => (
          <a
            key={link.id}
            className="contact-item"
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div>
              <small>{link.label}</small>
              <div>{link.handle || link.url}</div>
            </div>
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>

      {extraContactLinks.length === 0 && (
        <p className="form-note" style={{ marginTop: '14px' }}>
          More social links can be added anytime from your Admin Panel.
        </p>
      )}
    </PortalModal>
  );
};
