import React, { useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { ROUTE_PATHS, type PageRoute } from '../routes';
import { Tilt3DCard } from './Tilt3DCard';
import { Scene3D } from './Scene3D';
import { MoreLinksModal } from './MoreLinksModal';

interface GreetingProps {
  onNavigate: (page: PageRoute) => void;
}

export const Greeting: React.FC<GreetingProps> = ({ onNavigate }) => {
  const {
    greeting,
    media,
    socialMediaLinks,
    competenciesStrip,
    projects,
    experiences,
    certifications,
    groupedSkills,
  } = useSiteContent();
  const [showLinksModal, setShowLinksModal] = useState(false);

  const go = (e: React.MouseEvent, page: PageRoute) => {
    e.preventDefault();
    onNavigate(page);
  };

  const portals: {
    page: PageRoute;
    value: string;
    title: string;
    desc: string;
    accent: string;
  }[] = [
    {
      page: 'projects',
      value: String(projects.length),
      title: 'Featured Projects',
      desc: 'AI/ML platforms, NLP engines, and deployed GenAI web applications.',
      accent: 'var(--accent)',
    },
    {
      page: 'experience',
      value: String(experiences.length),
      title: 'Roles & Internships',
      desc: 'VOIS & Vi Foundation, ElevateX Digital, 1M1B Applied AI, and QSkill.',
      accent: 'var(--accent-2)',
    },
    {
      page: 'certifications',
      value: String(certifications.length),
      title: 'Certifications',
      desc: 'LLM Security, Google AI & Vertex AI, Microsoft Azure, EY & Deloitte.',
      accent: '#facc15',
    },
    {
      page: 'about',
      value: String(groupedSkills.length),
      title: 'Skill Domains',
      desc: 'Full stack, Data Analytics, Machine Learning, GenAI, Databases & DevOps.',
      accent: '#a5b4fc',
    },
  ];

  const featuredProjects = projects.slice(0, 2);

  return (
    <div className="page-view">
      {/* 3D Hero Stage */}
      <section className="hero container" id="home" aria-labelledby="hero-title">
        <div>
          <div className="badge">
            <span className="dot" aria-hidden="true"></span>
            <span>{greeting.subTitle}</span>
          </div>

          <h1 id="hero-title">
            Hi, I’m {greeting.title.split(' ')[0]}.
            <br />
            I build <span className="accent-gradient">intelligent systems.</span>
          </h1>

          <p className="lead">{greeting.heroSummary}</p>

          <div className="actions">
            <a
              className="btn btn-primary"
              href={ROUTE_PATHS.projects}
              onClick={(e) => go(e, 'projects')}
            >
              Explore Projects <span aria-hidden="true">↗</span>
            </a>
            <a
              className="btn"
              href={ROUTE_PATHS.certifications}
              onClick={(e) => go(e, 'certifications')}
            >
              Certifications <span aria-hidden="true">→</span>
            </a>
            <a
              className="btn"
              href={ROUTE_PATHS.resume}
              onClick={(e) => go(e, 'resume')}
            >
              Resume <span aria-hidden="true">↗</span>
            </a>
            <a
              className="btn"
              href={socialMediaLinks.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <a
              className="btn"
              href={socialMediaLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              className="btn"
              onClick={() => setShowLinksModal(true)}
            >
              More Links <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div className="hero-meta">
            <span>{greeting.location}</span>
            <span aria-hidden="true">·</span>
            <a href={`mailto:${greeting.email}`}>{greeting.email}</a>
            <span aria-hidden="true">·</span>
            <a href={`tel:${socialMediaLinks.phone}`}>{greeting.phone}</a>
          </div>
        </div>

        {/* Interactive 3D Stage */}
        <div className="hero-3d-stage" aria-label="Interactive 3D developer showcase">
          <div className="hero-polyhedron-wrap" aria-hidden="true">
            <Scene3D />
          </div>

          <div className="hero-backplate" aria-hidden="true" />

          <Tilt3DCard
            className="visual-3d"
            maxTilt={14}
            baseRotateX={4}
            baseRotateY={-8}
            baseRotateZ={2.5}
          >
            <div className="visual-top depth-1" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
              <span>radheshyam.3d</span>
            </div>

            <div
              className="avatar-3d depth-2"
              style={
                media?.heroBgImageUrl
                  ? {
                      backgroundImage: `url(${media.heroBgImageUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : undefined
              }
            >
              {media?.heroAvatarUrl ? (
                <img
                  src={media.heroAvatarUrl}
                  alt={greeting.title}
                  className="hero-avatar-img"
                />
              ) : (
                <>
                  <span className="avatar-monogram" aria-hidden="true">
                    {greeting.nickname}.
                  </span>
                  <span className="avatar-sub" aria-hidden="true">
                    AI / ML · Python · Data
                  </span>
                </>
              )}
            </div>

            <div className="visual-caption depth-1">
              <strong>
                {greeting.title}
                <br />
                <span style={{ color: 'var(--muted)', fontWeight: 500, fontSize: '0.82rem' }}>
                  IGNTU · BCA ’27
                </span>
              </strong>
              <small>
                LLM / NLP
                <br />+ FULL-STACK
              </small>
            </div>

            <div className="floating-stat" aria-hidden="true">
              <b>{experiences.length}</b> Internships · <b>{certifications.length}</b> Certs
            </div>
            <div className="floating-label" aria-hidden="true">
              &lt;/&gt; Research to production
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* Infinite Smooth Competencies Marquee */}
      <div className="strip" aria-label="Core competencies">
        <div className="marquee-track">
          {[...competenciesStrip, ...competenciesStrip].map((item, idx) => (
            <span key={`${item}-${idx}`} className="marquee-item">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* 3D Explore Portal Cards */}
      <section className="container" style={{ paddingBlock: '64px 20px' }} aria-label="Explore portfolio pages">
        <div className="page-header" style={{ marginBottom: '26px' }}>
          <div>
            <span className="eyebrow">Explore Portfolio</span>
            <h2 style={{ marginBottom: 0 }}>Pick a page to dive in.</h2>
          </div>
          <p>Everything is organized into dedicated pages for fast, focused browsing.</p>
        </div>

        <div className="portal-grid">
          {portals.map((item) => (
            <Tilt3DCard
              key={item.page}
              as="article"
              className="portal-card"
              maxTilt={10}
              onClick={() => onNavigate(item.page)}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate(item.page);
                }
              }}
            >
              <div className="portal-num depth-2" style={{ color: item.accent }}>
                {item.value.padStart(2, '0')}
              </div>
              <h3 className="depth-1">{item.title}</h3>
              <p className="depth-1">{item.desc}</p>
              <span className="portal-arrow depth-1">
                Open {item.title.split(' ')[0]} <span aria-hidden="true">→</span>
              </span>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* Featured Spotlight */}
      <section className="container" style={{ paddingBlock: '48px 20px' }} aria-label="Featured projects preview">
        <div className="page-header" style={{ marginBottom: '26px' }}>
          <div>
            <span className="eyebrow">Spotlight</span>
            <h2 style={{ marginBottom: 0 }}>Featured builds.</h2>
          </div>
          <a
            className="btn"
            href={ROUTE_PATHS.projects}
            onClick={(e) => go(e, 'projects')}
          >
            View all {projects.length} projects <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="projects">
          {featuredProjects.map((project) => (
            <Tilt3DCard key={project.id} as="article" className="project" maxTilt={8}>
              <div className={`project-art ${project.artClass}`}>
                {project.coverImageUrl ? (
                  <>
                    <img
                      src={project.coverImageUrl}
                      alt={project.name}
                      className="project-cover-img"
                      loading="lazy"
                    />
                    {project.badge && <span className="art-badge">{project.badge}</span>}
                  </>
                ) : (
                  <>
                    <div className="art-grid-overlay" aria-hidden="true" />
                    {project.badge && <span className="art-badge">{project.badge}</span>}
                    <div className="mini-window" aria-hidden="true">
                      <div className="mini-window-bar">
                        <i></i>
                        <i></i>
                        <i></i>
                      </div>
                      <div className="mini-title">{project.miniTitle}</div>
                      <div className="mini-line"></div>
                      <div className="mini-line short"></div>
                      <div className="mini-blocks">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="project-body">
                <span className="eyebrow depth-1" style={{ marginBottom: '8px' }}>
                  {project.eyebrow}
                </span>
                <h3 className="depth-1">{project.name}</h3>
                <p className="depth-1">{project.description}</p>
                <div className="project-footer depth-1">
                  <a
                    className="text-button"
                    href={ROUTE_PATHS.projects}
                    onClick={(e) => go(e, 'projects')}
                  >
                    Inspect details <span aria-hidden="true">→</span>
                  </a>
                  {project.liveDemoUrl && (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-button"
                      style={{ color: 'var(--accent)', fontSize: '0.84rem' }}
                    >
                      Live Demo ↗
                    </a>
                  )}
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="container" style={{ paddingBlock: '48px 32px' }}>
        <div className="cta-banner">
          <div>
            <span className="eyebrow">Open to opportunities</span>
            <h2>
              Let’s build something <span className="accent-gradient">extraordinary.</span>
            </h2>
            <p>
              Seeking AI/ML engineering, Python development, and data analytics roles or collaborations.
            </p>
          </div>
          <div className="actions" style={{ marginTop: 0 }}>
            <a
              className="btn btn-primary"
              href={ROUTE_PATHS.contact}
              onClick={(e) => go(e, 'contact')}
            >
              Get in touch <span aria-hidden="true">↗</span>
            </a>
            <a
              className="btn"
              href={ROUTE_PATHS.experience}
              onClick={(e) => go(e, 'experience')}
            >
              See Experience
            </a>
          </div>
        </div>
      </section>

      {showLinksModal && <MoreLinksModal onClose={() => setShowLinksModal(false)} />}
    </div>
  );
};
