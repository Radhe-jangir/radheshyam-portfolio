import React, { useState, useEffect, useRef } from 'react';
import { projects, type ProjectItem } from '../portfolio';
import { Tilt3DCard } from './Tilt3DCard';

export const Projects: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'ai' | 'nlp' | 'web'>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const filteredProjects = projects.data.filter(
    (p) => filter === 'all' || p.category === filter
  );

  useEffect(() => {
    if (!activeProject) return;
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
      triggerRef.current?.focus();
    };
  }, [activeProject]);

  const openModal = (project: ProjectItem, e: React.MouseEvent<HTMLButtonElement>) => {
    triggerRef.current = e.currentTarget;
    setActiveProject(project);
  };

  return (
    <div className="page-view">
      <section className="page-section container" aria-labelledby="work-title">
        <div className="page-header">
          <div>
            <span className="eyebrow">Projects Page · {projects.data.length} Builds</span>
            <h1 id="work-title" style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.6rem)', marginBottom: 0 }}>
              Ideas brought to <span className="accent-gradient">life.</span>
            </h1>
          </div>
          <p>
            End-to-end AI/ML platforms, NLP intelligence engines, and sustainability analytics built with Python, FastAPI, Flask, and React.
          </p>
        </div>

        {/* 3D Category Filters */}
        <div className="filters" role="group" aria-label="Filter projects">
          {[
            { key: 'all', label: `All projects (${projects.data.length})` },
            { key: 'ai', label: 'AI / Machine Learning' },
            { key: 'nlp', label: 'NLP & Sentiment' },
            { key: 'web', label: 'GenAI & Web Apps' },
          ].map((btn) => (
            <button
              key={btn.key}
              className="filter"
              type="button"
              aria-pressed={filter === btn.key}
              onClick={() => setFilter(btn.key as 'all' | 'ai' | 'nlp' | 'web')}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* 3D Project Cards Grid */}
        <div className="projects">
          {filteredProjects.map((project) => (
            <Tilt3DCard
              key={project.id}
              as="article"
              className="project"
              maxTilt={8}
            >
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
                {project.subtitle && (
                  <div className="project-subtitle depth-1">{project.subtitle}</div>
                )}
                <p className="depth-1">{project.description}</p>

                <div className="tags depth-1">
                  {project.languages.map((lang) => (
                    <span key={lang.name} className="tag">
                      {lang.name}
                    </span>
                  ))}
                </div>

                <div className="project-footer depth-1">
                  <button
                    className="text-button"
                    type="button"
                    onClick={(e) => openModal(project, e)}
                    aria-haspopup="dialog"
                  >
                    View details <span aria-hidden="true">↗</span>
                  </button>

                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-button"
                        style={{ fontSize: '0.82rem', color: 'var(--muted)' }}
                      >
                        GitHub ↗
                      </a>
                    )}
                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-button"
                        style={{ fontSize: '0.82rem', color: 'var(--accent)' }}
                      >
                        Live ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>

        <p id="project-count" className="form-note" role="status" style={{ marginTop: '22px' }}>
          Showing {filteredProjects.length} project{filteredProjects.length === 1 ? '' : 's'}.
        </p>
      </section>

      {/* Accessible 3D Project Details Modal */}
      {activeProject && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dialog-title"
          aria-describedby="dialog-description"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProject(null);
          }}
        >
          <div className="modal-card">
            <div className="dialog-top">
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {activeProject.eyebrow}
              </span>
              <button
                ref={closeBtnRef}
                className="icon-btn"
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
              >
                ×
              </button>
            </div>

            <h2 id="dialog-title" style={{ marginBottom: activeProject.subtitle ? '6px' : '16px' }}>
              {activeProject.name}
            </h2>
            {activeProject.subtitle && (
              <div className="project-subtitle" style={{ marginBottom: '16px' }}>
                {activeProject.subtitle}
              </div>
            )}

            {activeProject.coverImageUrl && (
              <div className="modal-preview-box">
                <img src={activeProject.coverImageUrl} alt={activeProject.name} />
              </div>
            )}

            <p id="dialog-description" style={{ fontSize: '0.98rem', marginBottom: '18px' }}>
              {activeProject.description}
            </p>

            <div style={{ marginBottom: '22px' }}>
              <strong style={{ display: 'block', marginBottom: '10px', fontSize: '0.86rem', color: 'var(--text)' }}>
                Key Implementation Highlights
              </strong>
              <ul className="journey-list">
                {activeProject.highlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <strong style={{ display: 'block', marginBottom: '10px', fontSize: '0.86rem', color: 'var(--text)' }}>
                Tech Stack
              </strong>
              <div className="tags" style={{ marginBottom: 0 }}>
                {activeProject.languages.map((lang) => (
                  <span key={lang.name} className="tag">
                    {lang.name}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {activeProject.liveDemoUrl && (
                <a
                  className="btn btn-primary"
                  href={activeProject.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Live Demo <span aria-hidden="true">↗</span>
                </a>
              )}
              {activeProject.githubUrl && (
                <a
                  className="btn"
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Profile <span aria-hidden="true">↗</span>
                </a>
              )}
              <button
                className="btn"
                type="button"
                onClick={() => setActiveProject(null)}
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
