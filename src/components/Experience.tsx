import React from 'react';
import { experiences, degrees } from '../portfolio';
import { ROUTE_PATHS, type PageRoute } from '../routes';
import { Tilt3DCard } from './Tilt3DCard';

interface ExperienceProps {
  onNavigate: (page: PageRoute) => void;
}

export const Experience: React.FC<ExperienceProps> = ({ onNavigate }) => {
  return (
    <div className="page-view">
      <section className="page-section container" aria-labelledby="exp-title">
        <div className="page-header">
          <div>
            <span className="eyebrow">Experience Page · Internships &amp; Startup</span>
            <h1 id="exp-title" style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.6rem)', marginBottom: 0 }}>
              Where I’ve <span className="accent-gradient">contributed.</span>
            </h1>
          </div>
          <p>
            Hands-on roles spanning data analytics, AI-driven sustainability, startup leadership, and production Python engineering.
          </p>
        </div>

        {/* Work & Internships Grid */}
        <div className="journey-grid">
          {experiences.sections[0].experiences.map((exp) => (
            <Tilt3DCard
              key={exp.title + exp.company}
              as="article"
              className="journey-card"
              maxTilt={7}
            >
              <div
                className="journey-accent-bar depth-1"
                style={{ background: exp.color }}
                aria-hidden="true"
              />
              <div className="journey-head depth-1">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {exp.logo_path && (
                    <div className="entity-logo-box">
                      <img src={exp.logo_path} alt={`${exp.company} logo`} />
                    </div>
                  )}
                  <span className="eyebrow" style={{ marginBottom: 0 }}>
                    {exp.duration}
                  </span>
                </div>
                <span className="tag">{exp.location}</span>
              </div>

              <h3 className="depth-1" style={{ marginBottom: '4px' }}>
                {exp.title}
              </h3>
              <strong className="journey-company depth-1">{exp.company}</strong>

              <p className="depth-1" style={{ fontSize: '0.91rem', marginBottom: '14px' }}>
                {exp.description}
              </p>

              {exp.responsibilities && (
                <ul className="journey-list depth-1">
                  {exp.responsibilities.map((resp, i) => (
                    <li key={i}>{resp}</li>
                  ))}
                </ul>
              )}
            </Tilt3DCard>
          ))}
        </div>

        {/* Education Section */}
        <div className="section-spacer">
          <div className="page-header" style={{ marginBottom: '28px' }}>
            <div>
              <span className="eyebrow">Academic Background</span>
              <h2 style={{ marginBottom: 0 }}>Education.</h2>
            </div>
            <a
              className="btn"
              href={ROUTE_PATHS.certifications}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('certifications');
              }}
            >
              View Certifications Page <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="journey-grid">
            {degrees.degrees.map((deg) => (
              <Tilt3DCard
                key={deg.title}
                as="article"
                className="journey-card"
                maxTilt={7}
              >
                <div className="journey-head depth-1">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {deg.logo_path && (
                      <div className="entity-logo-box">
                        <img src={deg.logo_path} alt={`${deg.alt_name} logo`} />
                      </div>
                    )}
                    <span className="eyebrow" style={{ marginBottom: 0 }}>
                      {deg.duration}
                    </span>
                  </div>
                  <span className="tag" style={{ color: 'var(--accent)' }}>
                    {deg.alt_name}
                  </span>
                </div>

                <h3 className="depth-1" style={{ marginBottom: '6px' }}>
                  {deg.title}
                </h3>
                <strong
                  className="depth-1"
                  style={{
                    display: 'block',
                    color: 'var(--text)',
                    fontSize: '0.95rem',
                    marginBottom: deg.grade ? '6px' : '14px',
                  }}
                >
                  {deg.subtitle}
                </strong>
                {deg.grade && (
                  <div className="project-subtitle depth-1" style={{ marginBottom: '14px' }}>
                    {deg.grade}
                  </div>
                )}

                <ul className="journey-list depth-1">
                  {deg.descriptions.map((desc, i) => (
                    <li key={i}>{desc}</li>
                  ))}
                </ul>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
