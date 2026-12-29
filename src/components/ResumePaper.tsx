import React from 'react';
import {
  FONT_STACKS,
  SECTION_LABELS,
  type ResumeData,
  type ResumeSectionId,
  type ResumeStyle,
} from '../resumeDefaults';

interface ResumePaperProps {
  data: ResumeData;
  style: ResumeStyle;
}

export const ResumePaper: React.FC<ResumePaperProps> = ({ data, style }) => {
  const fontFamily = FONT_STACKS[style.font];
  const isVisible = (id: ResumeSectionId) => !style.hiddenSections.includes(id);

  const paperStyle = {
    '--rp-accent': style.accentColor,
    '--rp-font': fontFamily,
    '--rp-size': `${style.fontSizePt}pt`,
    '--rp-lh': String(style.lineHeight),
    '--rp-pad': `${style.marginMm}mm`,
    '--rp-gap': `${style.sectionGapPx}px`,
    '--rp-align': style.textAlign,
  } as React.CSSProperties;

  const renderSection = (id: ResumeSectionId) => {
    if (!isVisible(id)) return null;

    const heading = (
      <h2 className={`rp-heading rp-heading-${style.headingStyle}`}>
        {SECTION_LABELS[id]}
      </h2>
    );

    switch (id) {
      case 'summary':
        return (
          <section key={id} className="rp-section">
            {heading}
            <p className="rp-summary">{data.summary}</p>
          </section>
        );

      case 'skills':
        return (
          <section key={id} className="rp-section">
            {heading}
            <div className="rp-skills">
              {data.skills.map((row) => (
                <div key={row.id} className="rp-skill-row">
                  <strong>{row.category}:</strong> {row.items}
                </div>
              ))}
            </div>
          </section>
        );

      case 'education':
        return (
          <section key={id} className="rp-section">
            {heading}
            {data.education.map((edu) => (
              <div key={edu.id} className="rp-entry">
                <div className="rp-entry-top">
                  <strong>{edu.degree}</strong>
                  <span className="rp-dates">{edu.dates}</span>
                </div>
                <div className="rp-entry-sub">{edu.institution}</div>
                {edu.details && <div className="rp-entry-meta">{edu.details}</div>}
              </div>
            ))}
          </section>
        );

      case 'experience':
        return (
          <section key={id} className="rp-section">
            {heading}
            {data.experience.map((exp) => (
              <div key={exp.id} className="rp-entry">
                <div className="rp-entry-top">
                  <strong>
                    {exp.role} — <span className="rp-org">{exp.organization}</span>
                  </strong>
                  <span className="rp-dates">{exp.dates}</span>
                </div>
                {exp.bullets.length > 0 && (
                  <ul className="rp-bullets">
                    {exp.bullets
                      .filter((b) => b.trim().length > 0)
                      .map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        );

      case 'projects':
        return (
          <section key={id} className="rp-section">
            {heading}
            {data.projects.map((proj) => (
              <div key={proj.id} className="rp-entry">
                <div className="rp-entry-top">
                  <div className="rp-proj-title">
                    <strong>{proj.name}</strong>
                    {proj.tech && <span className="rp-proj-tech"> · {proj.tech}</span>}
                  </div>
                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rp-proj-link"
                    >
                      Live ↗
                    </a>
                  )}
                </div>
                {proj.bullets.length > 0 && (
                  <ul className="rp-bullets">
                    {proj.bullets
                      .filter((b) => b.trim().length > 0)
                      .map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        );

      case 'certifications':
        return (
          <section key={id} className="rp-section">
            {heading}
            <ul className="rp-bullets">
              {data.certifications
                .filter((c) => c.trim().length > 0)
                .map((cert, idx) => (
                  <li key={idx}>{cert}</li>
                ))}
            </ul>
          </section>
        );

      case 'leadership':
        return (
          <section key={id} className="rp-section">
            {heading}
            <ul className="rp-bullets">
              {data.leadership
                .filter((l) => l.trim().length > 0)
                .map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
            </ul>
          </section>
        );

      default:
        return null;
    }
  };

  const contactItems = (
    <div className="rp-contact">
      {data.email && <a href={`mailto:${data.email}`}>{data.email}</a>}
      {data.phone && (
        <>
          <span className="rp-sep">·</span>
          <a href={`tel:${data.phone.replace(/\s+/g, '')}`}>{data.phone}</a>
        </>
      )}
      {data.location && (
        <>
          <span className="rp-sep">·</span>
          <span>{data.location}</span>
        </>
      )}
      {data.linkedin && (
        <>
          <span className="rp-sep">·</span>
          <a href={data.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </>
      )}
      {data.github && (
        <>
          <span className="rp-sep">·</span>
          <a href={data.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </>
      )}
      {data.website && (
        <>
          <span className="rp-sep">·</span>
          <a href={data.website} target="_blank" rel="noopener noreferrer">
            Portfolio
          </a>
        </>
      )}
    </div>
  );

  // Two-column Split Sidebar Template
  if (style.template === 'sidebar') {
    const sideIds: ResumeSectionId[] = ['skills', 'education', 'certifications'];
    const mainIds = style.sectionOrder.filter((id) => !sideIds.includes(id));
    const orderedSide = style.sectionOrder.filter((id) => sideIds.includes(id));

    return (
      <article
        id="printable-resume"
        className={`resume-paper rp-tpl-sidebar rp-paper-${style.paperSize}`}
        style={paperStyle}
      >
        <aside className="rp-sidebar">
          <h1 className={`rp-name ${style.uppercaseName ? 'is-upper' : ''}`}>
            {data.fullName}
          </h1>
          <div className="rp-title">{data.title}</div>
          <div className="rp-sidebar-contact">
            {data.email && <div>{data.email}</div>}
            {data.phone && <div>{data.phone}</div>}
            {data.location && <div>{data.location}</div>}
            {data.linkedin && (
              <a href={data.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            )}
            {data.github && (
              <a href={data.github} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            )}
            {data.website && (
              <a href={data.website} target="_blank" rel="noopener noreferrer">
                Portfolio ↗
              </a>
            )}
          </div>
          {orderedSide.map(renderSection)}
        </aside>
        <div className="rp-main">{mainIds.map(renderSection)}</div>
      </article>
    );
  }

  return (
    <article
      id="printable-resume"
      className={`resume-paper rp-tpl-${style.template} rp-paper-${style.paperSize}`}
      style={paperStyle}
    >
      <header className="rp-header">
        <h1 className={`rp-name ${style.uppercaseName ? 'is-upper' : ''}`}>
          {data.fullName}
        </h1>
        <div className="rp-title">{data.title}</div>
        {contactItems}
      </header>
      <div className="rp-body">
        {style.sectionOrder.map(renderSection)}
      </div>
    </article>
  );
};
