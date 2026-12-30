import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { ROUTE_PATHS, type PageRoute } from '../routes';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { greeting, socialMediaLinks } = useSiteContent();
  const currentYear = new Date().getFullYear();

  const go = (e: React.MouseEvent<HTMLAnchorElement>, page: PageRoute) => {
    e.preventDefault();
    onNavigate(page);
  };

  return (
    <footer>
      <div className="container footer-inner">
        <p>
          © {currentYear} {greeting.title} ({greeting.nickname}) · {greeting.subTitle}
        </p>
        <div className="footer-links">
          <a href={ROUTE_PATHS.projects} onClick={(e) => go(e, 'projects')}>
            Projects
          </a>
          <a href={ROUTE_PATHS.certifications} onClick={(e) => go(e, 'certifications')}>
            Certifications
          </a>
          <a href={ROUTE_PATHS.resume} onClick={(e) => go(e, 'resume')}>
            Resume
          </a>
          <a href={socialMediaLinks.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={socialMediaLinks.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={`mailto:${greeting.email}`}>Email</a>
        </div>
      </div>
    </footer>
  );
};
