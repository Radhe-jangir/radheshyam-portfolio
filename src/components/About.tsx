import React from 'react';
import { greeting, groupedSkills, leadership } from '../portfolio';
import { ROUTE_PATHS, type PageRoute } from '../routes';
import { Tilt3DCard } from './Tilt3DCard';

interface AboutProps {
  onNavigate: (page: PageRoute) => void;
}

export const About: React.FC<AboutProps> = ({ onNavigate }) => {
  return (
    <div className="page-view">
      <section className="page-section container" aria-labelledby="about-title">
        <div className="page-header">
          <div>
            <span className="eyebrow">About Page · Summary, Skills &amp; Leadership</span>
            <h1 id="about-title" style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.6rem)', marginBottom: 0 }}>
              Research-oriented.
              <br />
              Built for <span className="accent-gradient">real impact.</span>
            </h1>
          </div>
          <p>
            BCA Computer Science student at IGNTU, Amarkantak (Third Year / 5th Semester, expected May 2027).
          </p>
        </div>

        <div className="about-top">
          <Tilt3DCard className="about-panel" maxTilt={5}>
            <span className="eyebrow depth-1">Professional Summary</span>
            <p className="lead depth-1" style={{ marginBottom: '20px', maxWidth: 'none' }}>
              {greeting.summary}
            </p>
            <div className="actions depth-1">
              <a
                className="btn btn-primary"
                href={ROUTE_PATHS.projects}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('projects');
                }}
              >
                Explore Projects <span aria-hidden="true">→</span>
              </a>
              <a
                className="btn"
                href={ROUTE_PATHS.contact}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
              >
                Contact Me
              </a>
            </div>
          </Tilt3DCard>

          {/* 3D Leadership & Activities Panel */}
          <Tilt3DCard className="about-panel" maxTilt={7}>
            <span className="eyebrow depth-1" style={{ marginBottom: '16px' }}>
              Leadership &amp; Activities
            </span>
            {leadership.map((item, idx) => (
              <div key={item.role} className="value depth-1">
                <span className="value-number">0{idx + 1}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                    <h3>{item.role}</h3>
                    <span className="tag" style={{ color: 'var(--accent)', fontSize: '0.66rem' }}>
                      {item.tag}
                    </span>
                  </div>
                  <strong style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text)', marginBottom: '4px', fontWeight: 600 }}>
                    {item.organization}
                  </strong>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </Tilt3DCard>
        </div>

        {/* 3D Technical Skills Matrix */}
        <div id="skills" className="section-spacer">
          <div className="page-header" style={{ marginBottom: '24px' }}>
            <div>
              <span className="eyebrow">Technical Skills</span>
              <h2 style={{ marginBottom: 0 }}>Full stack, data &amp; GenAI toolkit.</h2>
            </div>
            <p>Grouped by engineering domain — no arbitrary percentages.</p>
          </div>

          <div className="skills-matrix" aria-label="Technical skills by category">
            {groupedSkills.map((group) => (
              <Tilt3DCard key={group.category} className="skill-group-card" maxTilt={9}>
                <span className="skill-group-title depth-1">{group.category}</span>
                <div className="skills depth-1">
                  {group.skills.map((skill) => (
                    <span key={skill} className="skill">
                      {skill}
                    </span>
                  ))}
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
