import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { Header } from './components/Header';
import { Greeting } from './components/Greeting';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { Certifications } from './components/Certifications';
import { Resume } from './components/Resume';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Backdrop3D } from './components/Backdrop3D';
import { mediaConfig } from './portfolio';
import { parseHashRoute, ROUTE_PATHS, type PageRoute } from './routes';

const LazyAdminGate = React.lazy(() =>
  import('./components/AdminGate').then((mod) => ({ default: mod.AdminGate }))
);

const PAGE_TITLES: Record<PageRoute, string> = {
  home: 'Radheshyam Suthar | AI/ML Engineer · Python Developer · Data Analyst',
  projects: 'Projects | Radheshyam Suthar',
  experience: 'Experience & Education | Radheshyam Suthar',
  certifications: 'Certifications | Radheshyam Suthar',
  resume: 'Resume | Radheshyam Suthar',
  about: 'About & Skills | Radheshyam Suthar',
  contact: 'Contact | Radheshyam Suthar',
};

function checkIsAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const hashClean = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  const pathClean = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return hashClean === 'admin' || pathClean === 'admin';
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminRoute());
  const [activePage, setActivePage] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : 'home'
  );

  const navigate = useCallback((page: PageRoute) => {
    const targetHash = ROUTE_PATHS[page];
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', `/${targetHash}`);
    } else if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setIsAdminRoute(false);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      if (checkIsAdminRoute()) {
        setIsAdminRoute(true);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      setIsAdminRoute(false);
      setActivePage(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'Restricted | Radheshyam Suthar';
      return;
    }
    document.title = PAGE_TITLES[activePage];
  }, [activePage, isAdminRoute]);

  useEffect(() => {
    if (!mediaConfig.faviconUrl) return;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = mediaConfig.faviconUrl;
  }, []);

  const renderPage = () => {
    if (isAdminRoute) {
      return (
        <Suspense fallback={<div className="container page-section">Loading...</div>}>
          <LazyAdminGate onExit={() => navigate('resume')} />
        </Suspense>
      );
    }

    switch (activePage) {
      case 'projects':
        return <Projects key="projects" />;
      case 'experience':
        return <Experience key="experience" onNavigate={navigate} />;
      case 'certifications':
        return <Certifications key="certifications" />;
      case 'resume':
        return <Resume key="resume" />;
      case 'about':
        return <About key="about" onNavigate={navigate} />;
      case 'contact':
        return <Contact key="contact" />;
      case 'home':
      default:
        return <Greeting key="home" onNavigate={navigate} />;
    }
  };

  return (
    <>
      <div className="aurora-layer" aria-hidden="true">
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
        <div className="aurora-orb aurora-orb-3" />
      </div>
      <Backdrop3D />

      <div className="app-shell">
        <Header activePage={activePage} onNavigate={navigate} />

        <main id="main">{renderPage()}</main>

        <Footer onNavigate={navigate} />
      </div>
    </>
  );
}
