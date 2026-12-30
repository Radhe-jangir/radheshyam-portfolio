import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { greeting, mediaConfig } from '../portfolio';
import { ROUTE_PATHS, type PageRoute } from '../routes';

interface HeaderProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: { label: string; page: PageRoute }[] = [
  { label: 'Home', page: 'home' },
  { label: 'Projects', page: 'projects' },
  { label: 'Experience', page: 'experience' },
  { label: 'Certifications', page: 'certifications' },
  { label: 'Resume', page: 'resume' },
  { label: 'About', page: 'about' },
  { label: 'Contact', page: 'contact' },
];

export const Header: React.FC<HeaderProps> = ({ activePage, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, page: PageRoute) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(page);
  };

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header>
        <nav className="navbar container" aria-label="Main navigation">
          <a
            className="logo"
            href={ROUTE_PATHS.home}
            aria-label="Radheshyam Suthar home"
            onClick={(e) => handleLinkClick(e, 'home')}
          >
            {mediaConfig.navbarLogoUrl ? (
              <img
                src={mediaConfig.navbarLogoUrl}
                alt=""
                className="navbar-custom-logo"
              />
            ) : (
              <span className="logo-cube" aria-hidden="true">3D</span>
            )}
            {greeting.logo_name.replace(/\.$/, '')}
            <span className="dot-accent">.</span>
          </a>

          <div className={`nav-links ${menuOpen ? 'open' : ''}`} id="nav-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.page}
                href={ROUTE_PATHS[item.page]}
                className={activePage === item.page ? 'active' : ''}
                aria-current={activePage === item.page ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.page)}
              >
                {item.label}
              </a>
            ))}
          </div>

          <button
            className="icon-btn theme-toggle"
            id="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {isDark ? '☀' : '☾'}
          </button>

          <button
            className="icon-btn menu-toggle"
            id="menu-toggle"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-controls="nav-links"
            aria-expanded={menuOpen}
          >
            {menuOpen ? '×' : '☰'}
          </button>
        </nav>
      </header>
    </>
  );
};
