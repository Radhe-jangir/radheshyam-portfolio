import React, { useState, useEffect, useRef } from 'react';
import {
  ACCENT_PRESETS,
  DEFAULT_RESUME_DATA,
  DEFAULT_RESUME_STYLE,
  RESUME_STORAGE_KEY,
  SECTION_LABELS,
  loadResumeState,
  resumeToPlainText,
  resumeToWordHtml,
  type ResumeData,
  type ResumeFont,
  type ResumeHeadingStyle,
  type ResumeSectionId,
  type ResumeStyle,
  type ResumeTemplate,
} from '../resumeDefaults';
import { buildResumeDefaultsTs } from '../adminExport';
import { ResumePaper } from './ResumePaper';

type StudioTab = 'style' | 'sections' | 'content' | 'publish';

interface AdminPanelProps {
  onExit: () => void;
  onLogout?: () => void;
  remoteMode?: boolean;
  publishConfigured?: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onExit,
  onLogout,
  remoteMode = false,
  publishConfigured = false,
}) => {
  const initial = loadResumeState();
  const [data, setData] = useState<ResumeData>(initial.data);
  const [style, setStyle] = useState<ResumeStyle>(initial.style);
  const [updatedAt, setUpdatedAt] = useState<string>(initial.updatedAt);
  const [activeTab, setActiveTab] = useState<StudioTab>('style');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [notice, setNotice] = useState<string>('');
  const [publishing, setPublishing] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(90);
  const importJsonRef = useRef<HTMLInputElement | null>(null);
  const uploadPdfRef = useRef<HTMLInputElement | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  useEffect(() => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      localStorage.setItem(
        RESUME_STORAGE_KEY,
        JSON.stringify({ data, style, updatedAt: now })
      );
      setUpdatedAt(now);
    } catch {
      // Storage quota may be reached if a large PDF is attached
    }
  }, [data, style]);

  const handleDownloadWord = () => {
    const html = resumeToWordHtml(data, style);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.fullName.replace(/\s+/g, '_')}_Resume.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Exported Word (.doc) file.');
  };

  const handlePublishLive = async () => {
    setPublishing(true);
    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, style }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        showNotice(json.error || 'Publish failed.');
        return;
      }
      showNotice(json.message || 'Published live! Vercel is redeploying.');
    } catch {
      showNotice('Network error while publishing.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDownloadTsSource = () => {
    const src = buildResumeDefaultsTs(data, style);
    const blob = new Blob([src], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resumeDefaults.ts';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Downloaded resumeDefaults.ts — replace src/resumeDefaults.ts and push!');
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(resumeToPlainText(data, style));
      showNotice('Copied ATS-friendly plain text.');
    } catch {
      showNotice('Copy failed — please allow clipboard access.');
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ data, style }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume-config.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Exported JSON backup.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.data) setData({ ...DEFAULT_RESUME_DATA, ...parsed.data });
        if (parsed.style) setStyle({ ...DEFAULT_RESUME_STYLE, ...parsed.style });
        showNotice('Imported JSON config.');
      } catch {
        showNotice('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUploadPdf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showNotice('Please select a valid PDF file.');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      showNotice('PDF exceeds 2.5 MB limit for local preview.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setData((prev) => ({
        ...prev,
        customPdfDataUrl: String(reader.result),
        customPdfName: file.name,
      }));
      showNotice(`Attached PDF: ${file.name}`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (!window.confirm('Reset local draft back to src/resumeDefaults.ts?')) return;
    setData(DEFAULT_RESUME_DATA);
    setStyle(DEFAULT_RESUME_STYLE);
    localStorage.removeItem(RESUME_STORAGE_KEY);
    showNotice('Reset to default resume.');
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    setStyle((prev) => {
      const order = [...prev.sectionOrder];
      const next = index + direction;
      if (next < 0 || next >= order.length) return prev;
      [order[index], order[next]] = [order[next], order[index]];
      return { ...prev, sectionOrder: order };
    });
  };

  const toggleSectionVisibility = (id: ResumeSectionId) => {
    setStyle((prev) => {
      const exists = prev.hiddenSections.includes(id);
      return {
        ...prev,
        hiddenSections: exists
          ? prev.hiddenSections.filter((s) => s !== id)
          : [...prev.hiddenSections, id],
      };
    });
  };

  const updateBulletText = (
    list: 'experience' | 'projects',
    itemId: string,
    raw: string
  ) => {
    setData((prev) => ({
      ...prev,
      [list]: prev[list].map((item) =>
        item.id === itemId ? { ...item, bullets: raw.split('\n') } : item
      ),
    }));
  };

  return (
    <div className="page-view resume-page-root">
      <section className="page-section container" aria-labelledby="admin-title">
        {/* Private Admin Header */}
        <div className="page-header no-print">
          <div>
            <span className="eyebrow">
              {remoteMode
                ? 'Private 2FA Session · Authenticated via Secret + Gmail OTP'
                : 'Private Local Admin · Development Mode'}
            </span>
            <h1
              id="admin-title"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.2rem)', marginBottom: 0 }}
            >
              Resume <span className="accent-gradient">Admin Panel.</span>
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {remoteMode && publishConfigured ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={publishing}
                onClick={handlePublishLive}
              >
                {publishing ? 'Publishing...' : 'Publish Live ↑'}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleDownloadTsSource}>
                Export resumeDefaults.ts ↓
              </button>
            )}
            <button type="button" className="btn" onClick={onExit}>
              View Public Site
            </button>
            {remoteMode && onLogout && (
              <button type="button" className="btn btn-danger-ghost" onClick={onLogout}>
                Sign Out
              </button>
            )}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="resume-toolbar no-print" role="toolbar" aria-label="Admin resume actions">
          <div className="resume-toolbar-left">
            <button className="btn btn-primary" type="button" onClick={() => window.print()}>
              Print / Save PDF ↓
            </button>
            <button className="btn" type="button" onClick={handleDownloadWord}>
              Word (.doc) ↓
            </button>
            <button className="btn" type="button" onClick={handleCopyPlainText}>
              Copy Text
            </button>
          </div>

          <div className="resume-toolbar-right">
            {!data.customPdfDataUrl && (
              <div className="zoom-controls" aria-label="Preview zoom">
                <button
                  type="button"
                  className="icon-btn zoom-btn"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(60, z - 10))}
                >
                  −
                </button>
                <span className="zoom-label">{zoom}%</span>
                <button
                  type="button"
                  className="icon-btn zoom-btn"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(125, z + 10))}
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>

        {notice && (
          <div className="resume-toast no-print" role="status">
            {notice}
          </div>
        )}

        {/* Mobile pane switcher */}
        <div className="filters mobile-pane-toggle no-print" role="group" aria-label="Switch mobile pane">
          <button
            type="button"
            className="filter"
            aria-pressed={mobilePane === 'editor'}
            onClick={() => setMobilePane('editor')}
          >
            Editor
          </button>
          <button
            type="button"
            className="filter"
            aria-pressed={mobilePane === 'preview'}
            onClick={() => setMobilePane('preview')}
          >
            Preview
          </button>
        </div>

        <div className="resume-workspace is-editing">
          <aside
            className={`resume-studio no-print ${mobilePane === 'preview' ? 'hide-mobile' : ''}`}
            aria-label="Word-like Resume Editor"
          >
            <div className="studio-banner">
              <strong>{remoteMode ? 'Authenticated Owner Session' : 'Owner-Only Local Control'}</strong>
              <small>
                Autosaved on this device{updatedAt ? ` · ${updatedAt}` : ''}.{' '}
                {remoteMode && publishConfigured
                  ? 'Click Publish Live to update your site globally.'
                  : 'Export resumeDefaults.ts or add GITHUB_TOKEN for 1-click live publish.'}
              </small>
            </div>

            <div className="studio-tabs" role="tablist" aria-label="Editor tabs">
              {(
                [
                  ['style', 'Style'],
                  ['sections', 'Layout'],
                  ['content', 'Content'],
                  ['publish', 'Publish'],
                ] as [StudioTab, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === key}
                  className={`studio-tab ${activeTab === key ? 'active' : ''}`}
                  onClick={() => setActiveTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="studio-body">
              {activeTab === 'style' && (
                <div className="studio-stack">
                  <div className="studio-field">
                    <label>Template Design</label>
                    <div className="template-grid">
                      {(
                        [
                          ['classic', 'Classic'],
                          ['modern', 'Modern'],
                          ['sidebar', 'Split Sidebar'],
                          ['tech', 'Tech Mono'],
                        ] as [ResumeTemplate, string][]
                      ).map(([tpl, label]) => (
                        <button
                          key={tpl}
                          type="button"
                          className={`mini-chip ${style.template === tpl ? 'active' : ''}`}
                          onClick={() => setStyle((s) => ({ ...s, template: tpl }))}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="studio-field">
                    <label htmlFor="adm-font">Font Family</label>
                    <select
                      id="adm-font"
                      value={style.font}
                      onChange={(e) =>
                        setStyle((s) => ({ ...s, font: e.target.value as ResumeFont }))
                      }
                    >
                      <option value="serif">Georgia / Editorial Serif</option>
                      <option value="sans">Inter / Modern Sans</option>
                      <option value="system">Calibri / Clean System</option>
                      <option value="mono">JetBrains Mono / Technical</option>
                    </select>
                  </div>

                  <div className="studio-field">
                    <label htmlFor="adm-heading">Section Heading Style</label>
                    <select
                      id="adm-heading"
                      value={style.headingStyle}
                      onChange={(e) =>
                        setStyle((s) => ({
                          ...s,
                          headingStyle: e.target.value as ResumeHeadingStyle,
                        }))
                      }
                    >
                      <option value="rule">Uppercase + Bottom Rule</option>
                      <option value="accent">Left Accent Bar</option>
                      <option value="pill">Subtle Highlight Strip</option>
                      <option value="clean">Minimal Bold</option>
                    </select>
                  </div>

                  <div className="studio-field">
                    <label htmlFor="adm-color">Accent Color</label>
                    <div className="color-swatches">
                      {ACCENT_PRESETS.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          className={`swatch ${style.accentColor === preset.value ? 'active' : ''}`}
                          style={{ background: preset.value }}
                          title={preset.label}
                          aria-label={preset.label}
                          onClick={() =>
                            setStyle((s) => ({ ...s, accentColor: preset.value }))
                          }
                        />
                      ))}
                      <input
                        id="adm-color"
                        type="color"
                        value={style.accentColor}
                        onChange={(e) =>
                          setStyle((s) => ({ ...s, accentColor: e.target.value }))
                        }
                        className="swatch-picker"
                      />
                    </div>
                  </div>

                  <div className="studio-row-2">
                    <div className="studio-field">
                      <label htmlFor="adm-size">Font Size ({style.fontSizePt}pt)</label>
                      <input
                        id="adm-size"
                        type="range"
                        min={8.5}
                        max={12}
                        step={0.25}
                        value={style.fontSizePt}
                        onChange={(e) =>
                          setStyle((s) => ({ ...s, fontSizePt: Number(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label htmlFor="adm-lh">Line Height ({style.lineHeight})</label>
                      <input
                        id="adm-lh"
                        type="range"
                        min={1.2}
                        max={1.7}
                        step={0.04}
                        value={style.lineHeight}
                        onChange={(e) =>
                          setStyle((s) => ({ ...s, lineHeight: Number(e.target.value) }))
                        }
                      />
                    </div>
                  </div>

                  <div className="studio-row-2">
                    <div className="studio-field">
                      <label htmlFor="adm-margin">Margins ({style.marginMm}mm)</label>
                      <input
                        id="adm-margin"
                        type="range"
                        min={8}
                        max={24}
                        step={1}
                        value={style.marginMm}
                        onChange={(e) =>
                          setStyle((s) => ({ ...s, marginMm: Number(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label htmlFor="adm-gap">Section Gap ({style.sectionGapPx}px)</label>
                      <input
                        id="adm-gap"
                        type="range"
                        min={8}
                        max={26}
                        step={1}
                        value={style.sectionGapPx}
                        onChange={(e) =>
                          setStyle((s) => ({ ...s, sectionGapPx: Number(e.target.value) }))
                        }
                      />
                    </div>
                  </div>

                  <div className="studio-row-2">
                    <div className="studio-field">
                      <label>Paper Size</label>
                      <div className="template-grid">
                        <button
                          type="button"
                          className={`mini-chip ${style.paperSize === 'a4' ? 'active' : ''}`}
                          onClick={() => setStyle((s) => ({ ...s, paperSize: 'a4' }))}
                        >
                          A4
                        </button>
                        <button
                          type="button"
                          className={`mini-chip ${style.paperSize === 'letter' ? 'active' : ''}`}
                          onClick={() => setStyle((s) => ({ ...s, paperSize: 'letter' }))}
                        >
                          Letter
                        </button>
                      </div>
                    </div>
                    <div className="studio-field">
                      <label>Text Align</label>
                      <div className="template-grid">
                        <button
                          type="button"
                          className={`mini-chip ${style.textAlign === 'left' ? 'active' : ''}`}
                          onClick={() => setStyle((s) => ({ ...s, textAlign: 'left' }))}
                        >
                          Left
                        </button>
                        <button
                          type="button"
                          className={`mini-chip ${style.textAlign === 'justify' ? 'active' : ''}`}
                          onClick={() => setStyle((s) => ({ ...s, textAlign: 'justify' }))}
                        >
                          Justify
                        </button>
                      </div>
                    </div>
                  </div>

                  <label className="studio-check">
                    <input
                      type="checkbox"
                      checked={style.uppercaseName}
                      onChange={(e) =>
                        setStyle((s) => ({ ...s, uppercaseName: e.target.checked }))
                      }
                    />
                    <span>Uppercase Header Name</span>
                  </label>
                </div>
              )}

              {activeTab === 'sections' && (
                <div className="studio-stack">
                  <p style={{ fontSize: '0.8rem', marginBottom: '4px' }}>
                    Reorder or hide/show sections live.
                  </p>
                  {style.sectionOrder.map((id, idx) => {
                    const hidden = style.hiddenSections.includes(id);
                    return (
                      <div key={id} className={`section-order-row ${hidden ? 'is-hidden' : ''}`}>
                        <label className="studio-check" style={{ margin: 0, flex: 1 }}>
                          <input
                            type="checkbox"
                            checked={!hidden}
                            onChange={() => toggleSectionVisibility(id)}
                          />
                          <span>{SECTION_LABELS[id]}</span>
                        </label>
                        <div className="order-btns">
                          <button
                            type="button"
                            className="mini-chip"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="mini-chip"
                            disabled={idx === style.sectionOrder.length - 1}
                            onClick={() => moveSection(idx, 1)}
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'content' && (
                <div className="studio-stack">
                  <details open className="studio-accordion">
                    <summary>Header &amp; Contact</summary>
                    <div className="studio-acc-body">
                      <label>Full Name</label>
                      <input
                        value={data.fullName}
                        onChange={(e) => setData((d) => ({ ...d, fullName: e.target.value }))}
                      />
                      <label>Title</label>
                      <input
                        value={data.title}
                        onChange={(e) => setData((d) => ({ ...d, title: e.target.value }))}
                      />
                      <label>Email</label>
                      <input
                        value={data.email}
                        onChange={(e) => setData((d) => ({ ...d, email: e.target.value }))}
                      />
                      <label>Phone</label>
                      <input
                        value={data.phone}
                        onChange={(e) => setData((d) => ({ ...d, phone: e.target.value }))}
                      />
                      <label>Location</label>
                      <input
                        value={data.location}
                        onChange={(e) => setData((d) => ({ ...d, location: e.target.value }))}
                      />
                      <label>LinkedIn URL</label>
                      <input
                        value={data.linkedin}
                        onChange={(e) => setData((d) => ({ ...d, linkedin: e.target.value }))}
                      />
                      <label>GitHub URL</label>
                      <input
                        value={data.github}
                        onChange={(e) => setData((d) => ({ ...d, github: e.target.value }))}
                      />
                      <label>Portfolio URL</label>
                      <input
                        value={data.website}
                        onChange={(e) => setData((d) => ({ ...d, website: e.target.value }))}
                      />
                    </div>
                  </details>

                  <details className="studio-accordion">
                    <summary>Summary</summary>
                    <div className="studio-acc-body">
                      <textarea
                        rows={5}
                        value={data.summary}
                        onChange={(e) => setData((d) => ({ ...d, summary: e.target.value }))}
                      />
                    </div>
                  </details>

                  <details className="studio-accordion">
                    <summary>Skills ({data.skills.length})</summary>
                    <div className="studio-acc-body">
                      {data.skills.map((row) => (
                        <div key={row.id} className="studio-item-card">
                          <div className="studio-item-head">
                            <input
                              value={row.category}
                              onChange={(e) =>
                                setData((d) => ({
                                  ...d,
                                  skills: d.skills.map((s) =>
                                    s.id === row.id ? { ...s, category: e.target.value } : s
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              className="mini-chip danger"
                              onClick={() =>
                                setData((d) => ({
                                  ...d,
                                  skills: d.skills.filter((s) => s.id !== row.id),
                                }))
                              }
                            >
                              ×
                            </button>
                          </div>
                          <input
                            value={row.items}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                skills: d.skills.map((s) =>
                                  s.id === row.id ? { ...s, items: e.target.value } : s
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        className="mini-chip active"
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            skills: [
                              ...d.skills,
                              { id: `sk-${Date.now()}`, category: 'New Category', items: 'Skill A, Skill B' },
                            ],
                          }))
                        }
                      >
                        + Add Skill Row
                      </button>
                    </div>
                  </details>

                  <details className="studio-accordion">
                    <summary>Experience ({data.experience.length})</summary>
                    <div className="studio-acc-body">
                      {data.experience.map((exp) => (
                        <div key={exp.id} className="studio-item-card">
                          <div className="studio-item-head">
                            <input
                              value={exp.role}
                              onChange={(e) =>
                                setData((d) => ({
                                  ...d,
                                  experience: d.experience.map((x) =>
                                    x.id === exp.id ? { ...x, role: e.target.value } : x
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              className="mini-chip danger"
                              onClick={() =>
                                setData((d) => ({
                                  ...d,
                                  experience: d.experience.filter((x) => x.id !== exp.id),
                                }))
                              }
                            >
                              ×
                            </button>
                          </div>
                          <input
                            value={exp.organization}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                experience: d.experience.map((x) =>
                                  x.id === exp.id ? { ...x, organization: e.target.value } : x
                                ),
                              }))
                            }
                          />
                          <input
                            value={exp.dates}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                experience: d.experience.map((x) =>
                                  x.id === exp.id ? { ...x, dates: e.target.value } : x
                                ),
                              }))
                            }
                          />
                          <textarea
                            rows={4}
                            value={exp.bullets.join('\n')}
                            onChange={(e) =>
                              updateBulletText('experience', exp.id, e.target.value)
                            }
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        className="mini-chip active"
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            experience: [
                              ...d.experience,
                              {
                                id: `exp-${Date.now()}`,
                                role: 'New Role',
                                organization: 'Organization',
                                dates: '2026 – Present',
                                bullets: ['Achievement bullet here.'],
                              },
                            ],
                          }))
                        }
                      >
                        + Add Experience
                      </button>
                    </div>
                  </details>

                  <details className="studio-accordion">
                    <summary>Projects ({data.projects.length})</summary>
                    <div className="studio-acc-body">
                      {data.projects.map((proj) => (
                        <div key={proj.id} className="studio-item-card">
                          <div className="studio-item-head">
                            <input
                              value={proj.name}
                              onChange={(e) =>
                                setData((d) => ({
                                  ...d,
                                  projects: d.projects.map((p) =>
                                    p.id === proj.id ? { ...p, name: e.target.value } : p
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              className="mini-chip danger"
                              onClick={() =>
                                setData((d) => ({
                                  ...d,
                                  projects: d.projects.filter((p) => p.id !== proj.id),
                                }))
                              }
                            >
                              ×
                            </button>
                          </div>
                          <input
                            value={proj.tech}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === proj.id ? { ...p, tech: e.target.value } : p
                                ),
                              }))
                            }
                          />
                          <input
                            value={proj.link || ''}
                            placeholder="Live URL (optional)"
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === proj.id ? { ...p, link: e.target.value } : p
                                ),
                              }))
                            }
                          />
                          <textarea
                            rows={3}
                            value={proj.bullets.join('\n')}
                            onChange={(e) =>
                              updateBulletText('projects', proj.id, e.target.value)
                            }
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        className="mini-chip active"
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            projects: [
                              ...d.projects,
                              {
                                id: `proj-${Date.now()}`,
                                name: 'New Project',
                                tech: 'Python · React',
                                bullets: ['Built and deployed...'],
                              },
                            ],
                          }))
                        }
                      >
                        + Add Project
                      </button>
                    </div>
                  </details>

                  <details className="studio-accordion">
                    <summary>Education ({data.education.length})</summary>
                    <div className="studio-acc-body">
                      {data.education.map((edu) => (
                        <div key={edu.id} className="studio-item-card">
                          <div className="studio-item-head">
                            <input
                              value={edu.degree}
                              onChange={(e) =>
                                setData((d) => ({
                                  ...d,
                                  education: d.education.map((x) =>
                                    x.id === edu.id ? { ...x, degree: e.target.value } : x
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              className="mini-chip danger"
                              onClick={() =>
                                setData((d) => ({
                                  ...d,
                                  education: d.education.filter((x) => x.id !== edu.id),
                                }))
                              }
                            >
                              ×
                            </button>
                          </div>
                          <input
                            value={edu.institution}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                education: d.education.map((x) =>
                                  x.id === edu.id ? { ...x, institution: e.target.value } : x
                                ),
                              }))
                            }
                          />
                          <input
                            value={edu.dates}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                education: d.education.map((x) =>
                                  x.id === edu.id ? { ...x, dates: e.target.value } : x
                                ),
                              }))
                            }
                          />
                          <input
                            value={edu.details}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                education: d.education.map((x) =>
                                  x.id === edu.id ? { ...x, details: e.target.value } : x
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </details>

                  <details className="studio-accordion">
                    <summary>Certifications ({data.certifications.length})</summary>
                    <div className="studio-acc-body">
                      <textarea
                        rows={6}
                        value={data.certifications.join('\n')}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            certifications: e.target.value.split('\n'),
                          }))
                        }
                      />
                    </div>
                  </details>

                  <details className="studio-accordion">
                    <summary>Leadership ({data.leadership.length})</summary>
                    <div className="studio-acc-body">
                      <textarea
                        rows={4}
                        value={data.leadership.join('\n')}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            leadership: e.target.value.split('\n'),
                          }))
                        }
                      />
                    </div>
                  </details>
                </div>
              )}

              {activeTab === 'publish' && (
                <div className="studio-stack">
                  <div className="studio-item-card">
                    <strong style={{ fontSize: '0.88rem', color: 'var(--accent)' }}>
                      Publish to Live Website
                    </strong>
                    {remoteMode && publishConfigured ? (
                      <>
                        <p style={{ fontSize: '0.78rem', margin: '6px 0 10px' }}>
                          Commits your updated <code>src/resumeDefaults.ts</code> directly to GitHub so Vercel automatically redeploys for all viewers.
                        </p>
                        <button
                          type="button"
                          className="mini-chip active"
                          disabled={publishing}
                          onClick={handlePublishLive}
                        >
                          {publishing ? 'Publishing to GitHub...' : 'Publish Live Now ↑'}
                        </button>
                      </>
                    ) : (
                      <>
                        <ol className="journey-list" style={{ marginTop: '8px', fontSize: '0.8rem' }}>
                          <li>Click <b>Export resumeDefaults.ts</b> below.</li>
                          <li>Replace <code>src/resumeDefaults.ts</code> in this repo (or add <code>GITHUB_TOKEN</code> in Vercel for 1-click publishing from phone/PC).</li>
                          <li>Commit &amp; push — Vercel updates your live resume automatically.</li>
                        </ol>
                        <button
                          type="button"
                          className="mini-chip active"
                          style={{ marginTop: '8px' }}
                          onClick={handleDownloadTsSource}
                        >
                          Export resumeDefaults.ts ↓
                        </button>
                      </>
                    )}
                  </div>

                  <div className="studio-item-card">
                    <strong style={{ fontSize: '0.84rem' }}>Upload Custom PDF (Optional)</strong>
                    <p style={{ fontSize: '0.76rem', margin: '4px 0 8px' }}>
                      Replaces the live rendered sheet with a pre-made PDF (max 2.5 MB).
                    </p>
                    <input
                      ref={uploadPdfRef}
                      type="file"
                      accept="application/pdf"
                      hidden
                      onChange={handleUploadPdf}
                    />
                    <div className="template-grid">
                      <button
                        type="button"
                        className="mini-chip active"
                        onClick={() => uploadPdfRef.current?.click()}
                      >
                        Upload PDF
                      </button>
                      {data.customPdfDataUrl && (
                        <button
                          type="button"
                          className="mini-chip danger"
                          onClick={() =>
                            setData((d) => ({
                              ...d,
                              customPdfDataUrl: undefined,
                              customPdfName: undefined,
                            }))
                          }
                        >
                          Remove PDF
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="studio-item-card">
                    <strong style={{ fontSize: '0.84rem' }}>JSON Backup</strong>
                    <input
                      ref={importJsonRef}
                      type="file"
                      accept="application/json"
                      hidden
                      onChange={handleImportJson}
                    />
                    <div className="template-grid" style={{ marginTop: '6px' }}>
                      <button type="button" className="mini-chip" onClick={handleExportJson}>
                        Export JSON
                      </button>
                      <button
                        type="button"
                        className="mini-chip"
                        onClick={() => importJsonRef.current?.click()}
                      >
                        Import JSON
                      </button>
                    </div>
                  </div>

                  <button type="button" className="mini-chip danger" onClick={handleReset}>
                    Reset Local Draft
                  </button>
                </div>
              )}
            </div>
          </aside>

          <div
            className={`resume-preview-stage ${mobilePane === 'editor' ? 'hide-mobile' : ''}`}
          >
            {data.customPdfDataUrl ? (
              <div className="pdf-embed-wrap">
                <iframe
                  title={`${data.fullName} Resume PDF`}
                  src={data.customPdfDataUrl}
                  className="pdf-embed-frame"
                />
              </div>
            ) : (
              <div
                className="resume-zoom-wrap"
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top center',
                }}
              >
                <ResumePaper data={data} style={style} />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
