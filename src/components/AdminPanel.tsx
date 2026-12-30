import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  DEFAULT_THEME_COLORS,
  siteContent as DEFAULT_SITE,
  type Certification,
  type Degree,
  type ExperienceItem,
  type LeadershipItem,
  type ProjectItem,
  type SiteContent,
  type ThemeColorsConfig,
} from '../portfolio';
import {
  ACCENT_PRESETS,
  SECTION_LABELS,
  resumeToPlainText,
  resumeToWordHtml,
  type ResumeFont,
  type ResumeHeadingStyle,
  type ResumeSectionId,
  type ResumeTemplate,
} from '../resumeDefaults';
import { ResumePaper } from './ResumePaper';
import { MediaUploader } from './MediaUploader';
import { PortalModal } from './PortalModal';
import { downloadResumePdf } from '../utils/downloadResumePdf';
import { SiteContentProvider } from '../context/SiteContentContext';
import { computeSiteDiff } from '../utils/siteDiff';
import { Header } from './Header';
import { Footer } from './Footer';
import { Greeting } from './Greeting';
import { Projects } from './Projects';
import { Experience } from './Experience';
import { Certifications } from './Certifications';
import { Resume } from './Resume';
import { About } from './About';
import { Contact } from './Contact';
import type { PageRoute } from '../routes';

const WEBSITE_PALETTES: { name: string; colors: ThemeColorsConfig }[] = [
  {
    name: 'Obsidian Lime',
    colors: {
      darkBg: '#070a11', darkSurface: '#111724', darkAccent: '#bbf36b', darkAccent2: '#5eead4',
      lightBg: '#f3f6fc', lightSurface: '#ffffff', lightAccent: '#bbf36b', lightAccent2: '#0d9488',
    },
  },
  {
    name: 'Midnight Cyan',
    colors: {
      darkBg: '#060c18', darkSurface: '#0f1b30', darkAccent: '#38bdf8', darkAccent2: '#818cf8',
      lightBg: '#f0f7ff', lightSurface: '#ffffff', lightAccent: '#0284c7', lightAccent2: '#4f46e5',
    },
  },
  {
    name: 'Emerald Slate',
    colors: {
      darkBg: '#07110e', darkSurface: '#0f201b', darkAccent: '#34d399', darkAccent2: '#a7f3d0',
      lightBg: '#f0fdf7', lightSurface: '#ffffff', lightAccent: '#059669', lightAccent2: '#0d9488',
    },
  },
  {
    name: 'Royal Indigo',
    colors: {
      darkBg: '#090914', darkSurface: '#14142b', darkAccent: '#a5b4fc', darkAccent2: '#f0abfc',
      lightBg: '#f5f5ff', lightSurface: '#ffffff', lightAccent: '#4f46e5', lightAccent2: '#9333ea',
    },
  },
  {
    name: 'Crimson Noir',
    colors: {
      darkBg: '#12080a', darkSurface: '#211015', darkAccent: '#fb7185', darkAccent2: '#fdba74',
      lightBg: '#fff5f6', lightSurface: '#ffffff', lightAccent: '#e11d48', lightAccent2: '#ea580c',
    },
  },
  {
    name: 'Amber Carbon',
    colors: {
      darkBg: '#0e0c07', darkSurface: '#1d180e', darkAccent: '#fbbf24', darkAccent2: '#fef08a',
      lightBg: '#fffdf4', lightSurface: '#ffffff', lightAccent: '#d97706', lightAccent2: '#b45309',
    },
  },
];

type MainTab =
  | 'identity'
  | 'media'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'skills'
  | 'resume';

type ResumeTab = 'style' | 'sections' | 'content' | 'pdf';

const CMS_STORAGE_KEY = 'rdj-site-cms-v1';

interface AdminPanelProps {
  onExit: () => void;
  onLogout?: () => void;
  remoteMode?: boolean;
  publishConfigured?: boolean;
}

function loadInitialSite(): SiteContent {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_SITE);
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SITE);
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    return {
      ...structuredClone(DEFAULT_SITE),
      ...parsed,
      media: { ...(DEFAULT_SITE.media || {}), ...(parsed.media || {}) },
      themeColors: { ...DEFAULT_THEME_COLORS, ...(DEFAULT_SITE.themeColors || {}), ...(parsed.themeColors || {}) },
      extraContactLinks: parsed.extraContactLinks || DEFAULT_SITE.extraContactLinks || [],
      greeting: { ...DEFAULT_SITE.greeting, ...(parsed.greeting || {}) },
      socialMediaLinks: { ...DEFAULT_SITE.socialMediaLinks, ...(parsed.socialMediaLinks || {}) },
      contactConfig: { ...DEFAULT_SITE.contactConfig, ...(parsed.contactConfig || {}) },
      resumeStyle: { ...DEFAULT_SITE.resumeStyle, ...(parsed.resumeStyle || {}) },
      resumeData: { ...DEFAULT_SITE.resumeData, ...(parsed.resumeData || {}) },
    };
  } catch {
    return structuredClone(DEFAULT_SITE);
  }
}

function moveItem<T>(arr: T[], idx: number, dir: -1 | 1): T[] {
  const next = idx + dir;
  if (next < 0 || next >= arr.length) return arr;
  const copy = [...arr];
  [copy[idx], copy[next]] = [copy[next], copy[idx]];
  return copy;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onExit,
  onLogout,
  remoteMode = false,
  publishConfigured = false,
}) => {
  const [cms, setCms] = useState<SiteContent>(loadInitialSite);
  const [mainTab, setMainTab] = useState<MainTab>('identity');
  const [resumeTab, setResumeTab] = useState<ResumeTab>('style');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [notice, setNotice] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [zoom, setZoom] = useState(85);
  const [savedTime, setSavedTime] = useState('');
  const [showTracker, setShowTracker] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [previewPage, setPreviewPage] = useState<PageRoute>('home');
  const importRef = useRef<HTMLInputElement | null>(null);
  const pdfRef = useRef<HTMLInputElement | null>(null);

  const changes = useMemo(() => computeSiteDiff(DEFAULT_SITE, cms), [cms]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((p) => (p === msg ? '' : p)), 4000);
  };

  useEffect(() => {
    const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cms));
      setSavedTime(t);
    } catch {
      // Storage quota fallback
    }
  }, [cms]);

  const handlePublishAll = async () => {
    setPublishing(true);
    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteContent: cms }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        showNotice(json.error || `Publish failed (HTTP ${res.status}).`);
        return;
      }
      showNotice(json.message || 'Published! Vercel is redeploying your full website.');
    } catch {
      showNotice('Network error while publishing.');
    } finally {
      setPublishing(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'siteContent.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Exported src/siteContent.json backup!');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<SiteContent>;
        if (!parsed.greeting || !Array.isArray(parsed.projects)) {
          showNotice('Invalid siteContent.json format.');
          return;
        }
        setCms({ ...structuredClone(DEFAULT_SITE), ...parsed });
        showNotice('Imported website data!');
      } catch {
        showNotice('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (!window.confirm('Discard local draft and reload current live site content?')) return;
    localStorage.removeItem(CMS_STORAGE_KEY);
    setCms(structuredClone(DEFAULT_SITE));
    showNotice('Reset to live site content.');
  };

  const syncResumeFromSite = () => {
    setCms((prev) => ({
      ...prev,
      resumeData: {
        ...prev.resumeData,
        fullName: prev.greeting.title,
        title: prev.greeting.subTitle,
        email: prev.greeting.email,
        phone: prev.greeting.phone,
        location: prev.greeting.location,
        linkedin: prev.socialMediaLinks.linkedin,
        github: prev.socialMediaLinks.github,
        summary: prev.greeting.summary,
        skills: prev.groupedSkills.map((g, i) => ({
          id: `sk-sync-${i}`,
          category: g.category,
          items: g.skills.join(', '),
        })),
        education: prev.degrees.map((d, i) => ({
          id: `edu-sync-${i}`,
          degree: d.title,
          institution: d.subtitle,
          dates: d.duration,
          details: d.grade || '',
        })),
        experience: prev.experiences.map((x, i) => ({
          id: `exp-sync-${i}`,
          role: x.title,
          organization: x.company,
          dates: x.duration,
          bullets: x.responsibilities?.length ? x.responsibilities : [x.description],
        })),
        projects: prev.projects.map((p, i) => ({
          id: `proj-sync-${i}`,
          name: p.subtitle ? `${p.name} — ${p.subtitle}` : p.name,
          tech: p.languages.map((l) => l.name).join(' · '),
          link: p.liveDemoUrl || undefined,
          bullets: p.highlights,
        })),
        certifications: prev.certifications.map((c) => c.title),
        leadership: prev.leadership.map((l) => `${l.role} — ${l.description}`),
      },
    }));
    showNotice('Synced Resume content from your website data!');
  };

  const handleDownloadWord = () => {
    const html = resumeToWordHtml(cms.resumeData, cms.resumeStyle);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cms.resumeData.fullName.replace(/\s+/g, '_')}_Resume.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Downloaded Word (.doc) file!');
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(resumeToPlainText(cms.resumeData, cms.resumeStyle));
      showNotice('Copied ATS plain text!');
    } catch {
      showNotice('Clipboard permission denied.');
    }
  };

  const handleUploadPdf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showNotice('Please pick a PDF file.');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      showNotice('PDF exceeds 2.5 MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCms((p) => ({
        ...p,
        resumeData: {
          ...p.resumeData,
          customPdfDataUrl: String(reader.result),
          customPdfName: file.name,
        },
      }));
      showNotice(`Attached PDF: ${file.name}`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateProject = (idx: number, patch: Partial<ProjectItem>) => {
    setCms((p) => ({
      ...p,
      projects: p.projects.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const updateExperience = (idx: number, patch: Partial<ExperienceItem>) => {
    setCms((p) => ({
      ...p,
      experiences: p.experiences.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const updateDegree = (idx: number, patch: Partial<Degree>) => {
    setCms((p) => ({
      ...p,
      degrees: p.degrees.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const updateCert = (idx: number, patch: Partial<Certification>) => {
    setCms((p) => ({
      ...p,
      certifications: p.certifications.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const updateLeadership = (idx: number, patch: Partial<LeadershipItem>) => {
    setCms((p) => ({
      ...p,
      leadership: p.leadership.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const updateThemeColor = (key: keyof ThemeColorsConfig, value: string) => {
    setCms((p) => ({
      ...p,
      themeColors: {
        ...DEFAULT_THEME_COLORS,
        ...(p.themeColors || {}),
        [key]: value,
      },
    }));
  };

  const trackerModal = showTracker && (
    <PortalModal
      onClose={() => setShowTracker(false)}
      ariaLabelledBy="tracker-title"
      className="cert-modal-wide"
    >
      <div className="dialog-top">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          Change Tracker · {changes.length} pending
        </span>
        <button
          className="icon-btn"
          type="button"
          onClick={() => setShowTracker(false)}
          aria-label="Close change tracker"
        >
          ×
        </button>
      </div>
      <h2 id="tracker-title" style={{ fontSize: '1.7rem', marginBottom: '12px' }}>
        Unpublished Changes
      </h2>
      {changes.length === 0 ? (
        <p style={{ padding: '18px 0' }}>
          Your draft matches the currently published website — zero unpublished changes.
        </p>
      ) : (
        <div className="diff-list">
          {changes.map((c) => (
            <div key={c.id} className={`diff-row diff-${c.kind}`}>
              <div className="diff-row-top">
                <span className="tag">{c.section}</span>
                <span className={`diff-kind diff-kind-${c.kind}`}>{c.kind}</span>
              </div>
              <strong style={{ fontSize: '0.92rem' }}>{c.label}</strong>
              {(c.before !== undefined || c.after !== undefined) && (
                <div className="diff-values">
                  {c.before !== undefined && <span className="diff-before">− {c.before}</span>}
                  {c.after !== undefined && <span className="diff-after">+ {c.after}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '20px' }}>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setShowTracker(false);
            setPreviewMode(true);
            setPreviewPage('home');
          }}
        >
          Preview Changes 👁
        </button>
        {remoteMode && publishConfigured && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={publishing || changes.length === 0}
            onClick={() => {
              setShowTracker(false);
              handlePublishAll();
            }}
          >
            {publishing ? 'Publishing...' : 'Publish Full Website ↑'}
          </button>
        )}
        <button type="button" className="btn" onClick={() => setShowTracker(false)}>
          Close
        </button>
      </div>
    </PortalModal>
  );

  // FULL LIVE WEBSITE PREVIEW MODE (renders real site with unpublished draft!)
  if (previewMode) {
    const renderPreviewPage = () => {
      switch (previewPage) {
        case 'projects': return <Projects key="pv-projects" />;
        case 'experience': return <Experience key="pv-exp" onNavigate={setPreviewPage} />;
        case 'certifications': return <Certifications key="pv-certs" />;
        case 'resume': return <Resume key="pv-resume" />;
        case 'about': return <About key="pv-about" onNavigate={setPreviewPage} />;
        case 'contact': return <Contact key="pv-contact" />;
        case 'home':
        default: return <Greeting key="pv-home" onNavigate={setPreviewPage} />;
      }
    };

    return (
      <SiteContentProvider value={cms}>
        <div className="preview-fullscreen-overlay">
          <div className="preview-draft-bar no-print">
            <div className="preview-draft-inner container">
              <span className="preview-pill">
                PREVIEWING DRAFT · {changes.length} change{changes.length === 1 ? '' : 's'}
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="mini-chip" onClick={() => setShowTracker(true)}>
                  Track Lines ({changes.length})
                </button>
                <button type="button" className="mini-chip" onClick={() => setPreviewMode(false)}>
                  ← Back to Editor
                </button>
                {remoteMode && publishConfigured && (
                  <button
                    type="button"
                    className="mini-chip active"
                    disabled={publishing}
                    onClick={handlePublishAll}
                  >
                    {publishing ? 'Publishing...' : 'Publish Live ↑'}
                  </button>
                )}
              </div>
            </div>
          </div>
          <Header activePage={previewPage} onNavigate={setPreviewPage} />
          <main id="preview-main">{renderPreviewPage()}</main>
          <Footer onNavigate={setPreviewPage} />
          {trackerModal}
        </div>
      </SiteContentProvider>
    );
  }

  return (
    <div className="page-view resume-page-root">
      <section className="page-section container" aria-labelledby="admin-title">
        {/* Global Admin Header */}
        <div className="page-header no-print">
          <div>
            <span className="eyebrow">
              {remoteMode
                ? `Full Website CMS · Autosaved${savedTime ? ` ${savedTime}` : ''}`
                : 'Local Admin CMS · Development Mode'}
            </span>
            <h1 id="admin-title" style={{ fontSize: 'clamp(2rem, 4.2vw, 3.2rem)', marginBottom: 0 }}>
              Website <span className="accent-gradient">Admin Panel.</span>
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '9px', flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={() => setShowTracker(true)}>
              Track Lines ({changes.length})
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPreviewPage('home');
                setPreviewMode(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Preview Site 👁
            </button>
            {remoteMode && publishConfigured ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={publishing}
                onClick={handlePublishAll}
              >
                {publishing ? 'Publishing...' : 'Publish Full Website ↑'}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleExportJson}>
                Export siteContent.json ↓
              </button>
            )}
            <button type="button" className="btn" onClick={handleExportJson}>
              Backup JSON
            </button>
            <input ref={importRef} type="file" accept="application/json" hidden onChange={handleImportJson} />
            <button type="button" className="btn" onClick={() => importRef.current?.click()}>
              Import
            </button>
            <button type="button" className="btn" onClick={onExit}>
              Public Site
            </button>
            {remoteMode && onLogout && (
              <button type="button" className="btn btn-danger-ghost" onClick={onLogout}>
                Sign Out
              </button>
            )}
          </div>
        </div>

        {notice && (
          <div className="resume-toast no-print" role="status">
            {notice}
          </div>
        )}

        {/* Top-Level Website Section Tabs */}
        <div className="cms-tabs no-print" role="tablist" aria-label="Website sections">
          {(
            [
              ['identity', 'Home & Contact'],
              ['media', 'Theme & Media'],
              ['projects', `Projects (${cms.projects.length})`],
              ['experience', `Experience & Edu (${cms.experiences.length})`],
              ['certifications', `Certifications (${cms.certifications.length})`],
              ['skills', `Skills & Leadership (${cms.groupedSkills.length})`],
              ['resume', 'Resume Studio'],
            ] as [MainTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mainTab === key}
              className={`filter ${mainTab === key ? 'cms-tab-active' : ''}`}
              aria-pressed={mainTab === key}
              onClick={() => setMainTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* =============== TAB 1: HOME, IDENTITY & CONTACT =============== */}
        {mainTab === 'identity' && (
          <div className="cms-grid">
            <div className="cms-card">
              <h3>Identity &amp; Hero</h3>
              <div className="cms-fields">
                <label>Full Name</label>
                <input
                  value={cms.greeting.title}
                  onChange={(e) =>
                    setCms((p) => ({ ...p, greeting: { ...p.greeting, title: e.target.value } }))
                  }
                />
                <div className="studio-row-2">
                  <div>
                    <label>Nickname / Monogram</label>
                    <input
                      value={cms.greeting.nickname}
                      onChange={(e) =>
                        setCms((p) => ({
                          ...p,
                          greeting: { ...p.greeting, nickname: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label>Navbar Logo</label>
                    <input
                      value={cms.greeting.logo_name}
                      onChange={(e) =>
                        setCms((p) => ({
                          ...p,
                          greeting: { ...p.greeting, logo_name: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <label>Headline / Role Subtitle</label>
                <input
                  value={cms.greeting.subTitle}
                  onChange={(e) =>
                    setCms((p) => ({ ...p, greeting: { ...p.greeting, subTitle: e.target.value } }))
                  }
                />
                <label>Short Hero Lead (Home page)</label>
                <textarea
                  rows={3}
                  value={cms.greeting.heroSummary}
                  onChange={(e) =>
                    setCms((p) => ({
                      ...p,
                      greeting: { ...p.greeting, heroSummary: e.target.value },
                    }))
                  }
                />
                <label>Full Professional Summary (About page)</label>
                <textarea
                  rows={5}
                  value={cms.greeting.summary}
                  onChange={(e) =>
                    setCms((p) => ({ ...p, greeting: { ...p.greeting, summary: e.target.value } }))
                  }
                />
              </div>
            </div>

            <div className="cms-card">
              <h3>Contact, Links &amp; Marquee</h3>
              <div className="cms-fields">
                <label>Email</label>
                <input
                  value={cms.greeting.email}
                  onChange={(e) =>
                    setCms((p) => ({
                      ...p,
                      greeting: { ...p.greeting, email: e.target.value },
                      socialMediaLinks: { ...p.socialMediaLinks, gmail: e.target.value },
                      contactConfig: { ...p.contactConfig, email: e.target.value },
                    }))
                  }
                />
                <div className="studio-row-2">
                  <div>
                    <label>Phone Display</label>
                    <input
                      value={cms.greeting.phone}
                      onChange={(e) =>
                        setCms((p) => ({
                          ...p,
                          greeting: { ...p.greeting, phone: e.target.value },
                          socialMediaLinks: {
                            ...p.socialMediaLinks,
                            phoneDisplay: e.target.value,
                            phone: e.target.value.replace(/\s+/g, ''),
                          },
                          contactConfig: {
                            ...p.contactConfig,
                            phone: e.target.value,
                            phoneHref: `tel:${e.target.value.replace(/\s+/g, '')}`,
                          },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label>Location</label>
                    <input
                      value={cms.greeting.location}
                      onChange={(e) =>
                        setCms((p) => ({
                          ...p,
                          greeting: { ...p.greeting, location: e.target.value },
                          contactConfig: { ...p.contactConfig, location: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <label>GitHub URL</label>
                <input
                  value={cms.socialMediaLinks.github}
                  onChange={(e) =>
                    setCms((p) => ({
                      ...p,
                      socialMediaLinks: { ...p.socialMediaLinks, github: e.target.value },
                      contactConfig: { ...p.contactConfig, github: e.target.value },
                    }))
                  }
                />
                <label>LinkedIn URL</label>
                <input
                  value={cms.socialMediaLinks.linkedin}
                  onChange={(e) =>
                    setCms((p) => ({
                      ...p,
                      socialMediaLinks: { ...p.socialMediaLinks, linkedin: e.target.value },
                      contactConfig: { ...p.contactConfig, linkedin: e.target.value },
                    }))
                  }
                />
                <label>Contact Page Subtitle</label>
                <input
                  value={cms.contactConfig.subtitle}
                  onChange={(e) =>
                    setCms((p) => ({
                      ...p,
                      contactConfig: { ...p.contactConfig, subtitle: e.target.value },
                    }))
                  }
                />
                <label>Competencies Marquee Items (one per line)</label>
                <textarea
                  rows={5}
                  value={cms.competenciesStrip.join('\n')}
                  onChange={(e) =>
                    setCms((p) => ({
                      ...p,
                      competenciesStrip: e.target.value.split('\n').filter((x) => x.trim()),
                    }))
                  }
                />
              </div>
            </div>

            {/* Extra Contact Links for "More Links" button on Home & Contact */}
            <div className="cms-card" style={{ gridColumn: '1 / -1' }}>
              <div className="cms-card-head">
                <div>
                  <h3 style={{ margin: 0 }}>Extra Contact &amp; Social Links (“More Links” Button)</h3>
                  <small style={{ color: 'var(--muted)' }}>
                    Shown when visitors click “More Links” on your Home and Contact pages (e.g., X/Twitter, Instagram, Kaggle, Hugging Face, WhatsApp).
                  </small>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setCms((p) => ({
                      ...p,
                      extraContactLinks: [
                        ...(p.extraContactLinks || []),
                        { id: `lnk-${Date.now()}`, label: 'Platform', url: 'https://', handle: '' },
                      ],
                    }))
                  }
                >
                  + Add Link
                </button>
              </div>
              <div className="cms-stack" style={{ gap: '10px' }}>
                {(cms.extraContactLinks || []).length === 0 && (
                  <p style={{ margin: 0, fontSize: '0.86rem' }}>No extra links yet. Click “+ Add Link” to add one.</p>
                )}
                {(cms.extraContactLinks || []).map((lnk, idx) => (
                  <div key={lnk.id} className="studio-item-card">
                    <div className="cms-fields-grid" style={{ gridTemplateColumns: '1fr 1fr 1.6fr auto', alignItems: 'end' }}>
                      <div>
                        <label>Label</label>
                        <input
                          value={lnk.label}
                          placeholder="Kaggle / X / WhatsApp"
                          onChange={(e) =>
                            setCms((p) => ({
                              ...p,
                              extraContactLinks: (p.extraContactLinks || []).map((x, i) =>
                                i === idx ? { ...x, label: e.target.value } : x
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label>Display Handle (optional)</label>
                        <input
                          value={lnk.handle || ''}
                          placeholder="@radheshyam"
                          onChange={(e) =>
                            setCms((p) => ({
                              ...p,
                              extraContactLinks: (p.extraContactLinks || []).map((x, i) =>
                                i === idx ? { ...x, handle: e.target.value } : x
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label>URL</label>
                        <input
                          value={lnk.url}
                          placeholder="https://..."
                          onChange={(e) =>
                            setCms((p) => ({
                              ...p,
                              extraContactLinks: (p.extraContactLinks || []).map((x, i) =>
                                i === idx ? { ...x, url: e.target.value } : x
                              ),
                            }))
                          }
                        />
                      </div>
                      <button
                        type="button"
                        className="mini-chip danger"
                        onClick={() =>
                          setCms((p) => ({
                            ...p,
                            extraContactLinks: (p.extraContactLinks || []).filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =============== TAB: THEME COLORS, LOGOS & MEDIA =============== */}
        {mainTab === 'media' && (
          <div className="cms-grid">
            <div className="cms-card" style={{ gridColumn: '1 / -1' }}>
              <h3>Website Theme Colors</h3>
              <p style={{ fontSize: '0.82rem', marginBottom: '14px' }}>
                Pick a preset palette or customize every Dark &amp; Light mode color. Click <strong>Preview Site 👁</strong> to inspect before publishing!
              </p>
              <div className="palette-grid" style={{ marginBottom: '18px' }}>
                {WEBSITE_PALETTES.map((pal) => (
                  <button
                    key={pal.name}
                    type="button"
                    className="palette-chip"
                    onClick={() => setCms((p) => ({ ...p, themeColors: { ...pal.colors } }))}
                  >
                    <span className="palette-dots">
                      <i style={{ background: pal.colors.darkBg }} />
                      <i style={{ background: pal.colors.darkAccent }} />
                      <i style={{ background: pal.colors.darkAccent2 }} />
                    </span>
                    <span>{pal.name}</span>
                  </button>
                ))}
              </div>
              <div className="cms-fields-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
                {(
                  [
                    ['darkBg', 'Dark Background'],
                    ['darkSurface', 'Dark Cards'],
                    ['darkAccent', 'Dark Accent 1'],
                    ['darkAccent2', 'Dark Accent 2'],
                    ['lightBg', 'Light Background'],
                    ['lightSurface', 'Light Cards'],
                    ['lightAccent', 'Light Accent 1'],
                    ['lightAccent2', 'Light Accent 2'],
                  ] as [keyof ThemeColorsConfig, string][]
                ).map(([key, label]) => (
                  <div key={key} className="color-field-box">
                    <label>{label}</label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="color"
                        value={cms.themeColors?.[key] || DEFAULT_THEME_COLORS[key]}
                        onChange={(e) => updateThemeColor(key, e.target.value)}
                        className="swatch-picker"
                        style={{ width: '40px', height: '36px' }}
                      />
                      <input
                        value={cms.themeColors?.[key] || DEFAULT_THEME_COLORS[key]}
                        onChange={(e) => updateThemeColor(key, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="cms-card">
              <h3>Brand Logos &amp; Icons (SVG / PNG / WEBP)</h3>
              <p style={{ fontSize: '0.82rem', marginBottom: '14px' }}>
                Upload your custom SVG or PNG logos to replace the navbar badge and browser favicon across the whole site.
              </p>
              <div className="cms-fields">
                <MediaUploader
                  label="Navbar Brand Logo (replaces 3D badge)"
                  hint="SVG / PNG"
                  folder="logos"
                  accept="image/svg+xml,image/png,image/jpeg,image/webp,image/gif"
                  value={cms.media?.navbarLogoUrl || ''}
                  remoteMode={remoteMode}
                  publishConfigured={publishConfigured}
                  onNotice={showNotice}
                  onChange={(url) =>
                    setCms((p) => ({
                      ...p,
                      media: { ...(p.media || {}), navbarLogoUrl: url },
                    }))
                  }
                />
                <MediaUploader
                  label="Browser Favicon"
                  hint="SVG / PNG / ICO"
                  folder="logos"
                  accept="image/svg+xml,image/png,image/x-icon,image/vnd.microsoft.icon,image/webp"
                  value={cms.media?.faviconUrl || ''}
                  remoteMode={remoteMode}
                  publishConfigured={publishConfigured}
                  onNotice={showNotice}
                  onChange={(url) =>
                    setCms((p) => ({
                      ...p,
                      media: { ...(p.media || {}), faviconUrl: url },
                    }))
                  }
                />
              </div>
            </div>

            <div className="cms-card">
              <h3>Hero Card Photo &amp; Artwork</h3>
              <p style={{ fontSize: '0.82rem', marginBottom: '14px' }}>
                Replace the lime monogram with your own photo, custom SVG illustration, or background artwork.
              </p>
              <div className="cms-fields">
                <MediaUploader
                  label="Hero Avatar / Photo / SVG"
                  hint="PNG / JPG / SVG"
                  folder="images"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                  value={cms.media?.heroAvatarUrl || ''}
                  remoteMode={remoteMode}
                  publishConfigured={publishConfigured}
                  onNotice={showNotice}
                  onChange={(url) =>
                    setCms((p) => ({
                      ...p,
                      media: { ...(p.media || {}), heroAvatarUrl: url },
                    }))
                  }
                />
                <MediaUploader
                  label="Hero Card Background Image (optional)"
                  hint="PNG / JPG / WEBP"
                  folder="images"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  value={cms.media?.heroBgImageUrl || ''}
                  remoteMode={remoteMode}
                  publishConfigured={publishConfigured}
                  onNotice={showNotice}
                  onChange={(url) =>
                    setCms((p) => ({
                      ...p,
                      media: { ...(p.media || {}), heroBgImageUrl: url },
                    }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* =============== TAB 2: PROJECTS =============== */}
        {mainTab === 'projects' && (
          <div className="cms-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <p style={{ margin: 0 }}>Edit cards, live links, tags, and highlights for your Projects page.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  setCms((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      {
                        id: `proj-${Date.now()}`,
                        name: 'New Project',
                        category: 'ai',
                        artClass: 'art-one',
                        miniTitle: 'project.app',
                        eyebrow: 'AI / ML',
                        badge: 'New',
                        description: 'Short description of your project.',
                        highlights: ['Built with Python and React.'],
                        languages: [{ name: 'Python', color: '#3572A5' }],
                        githubUrl: p.socialMediaLinks.github,
                        liveDemoUrl: '',
                      },
                    ],
                  }))
                }
              >
                + Add Project
              </button>
            </div>

            {cms.projects.map((proj, idx) => (
              <div key={proj.id} className="cms-card">
                <div className="cms-card-head">
                  <strong>{proj.name}</strong>
                  <div className="order-btns">
                    <button
                      type="button"
                      className="mini-chip"
                      disabled={idx === 0}
                      onClick={() => setCms((p) => ({ ...p, projects: moveItem(p.projects, idx, -1) }))}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="mini-chip"
                      disabled={idx === cms.projects.length - 1}
                      onClick={() => setCms((p) => ({ ...p, projects: moveItem(p.projects, idx, 1) }))}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="mini-chip danger"
                      onClick={() =>
                        setCms((p) => ({ ...p, projects: p.projects.filter((_, i) => i !== idx) }))
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="cms-fields-grid">
                  <div>
                    <label>Project Name</label>
                    <input value={proj.name} onChange={(e) => updateProject(idx, { name: e.target.value })} />
                  </div>
                  <div>
                    <label>Subtitle (optional)</label>
                    <input
                      value={proj.subtitle || ''}
                      onChange={(e) => updateProject(idx, { subtitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Category</label>
                    <select
                      value={proj.category}
                      onChange={(e) =>
                        updateProject(idx, { category: e.target.value as 'ai' | 'nlp' | 'web' })
                      }
                    >
                      <option value="ai">AI / Machine Learning</option>
                      <option value="nlp">NLP &amp; Sentiment</option>
                      <option value="web">GenAI &amp; Web Apps</option>
                    </select>
                  </div>
                  <div>
                    <label>Card Art Color</label>
                    <select
                      value={proj.artClass}
                      onChange={(e) => updateProject(idx, { artClass: e.target.value })}
                    >
                      <option value="art-one">Emerald Gradient</option>
                      <option value="art-two">Purple Gradient</option>
                      <option value="art-three">Terracotta Gradient</option>
                      <option value="art-four">Ocean Teal Gradient</option>
                    </select>
                  </div>
                  <div>
                    <label>Eyebrow Label</label>
                    <input
                      value={proj.eyebrow}
                      onChange={(e) => updateProject(idx, { eyebrow: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Badge Text</label>
                    <input
                      value={proj.badge || ''}
                      onChange={(e) => updateProject(idx, { badge: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Mini Window Title</label>
                    <input
                      value={proj.miniTitle}
                      onChange={(e) => updateProject(idx, { miniTitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Tech Stack Tags (comma-separated)</label>
                    <input
                      value={proj.languages.map((l) => l.name).join(', ')}
                      onChange={(e) =>
                        updateProject(idx, {
                          languages: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((name) => ({ name, color: '#bbf36b' })),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label>GitHub URL</label>
                    <input
                      value={proj.githubUrl || ''}
                      onChange={(e) => updateProject(idx, { githubUrl: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Live Demo URL</label>
                    <input
                      value={proj.liveDemoUrl || ''}
                      onChange={(e) => updateProject(idx, { liveDemoUrl: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ marginTop: '12px' }}>
                  <MediaUploader
                    label="Project Cover Screenshot / SVG (replaces mockup)"
                    hint="PNG / JPG / WEBP / SVG"
                    folder="images"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                    value={proj.coverImageUrl || ''}
                    remoteMode={remoteMode}
                    publishConfigured={publishConfigured}
                    onNotice={showNotice}
                    onChange={(url) => updateProject(idx, { coverImageUrl: url })}
                  />
                </div>
                <label style={{ marginTop: '10px', display: 'block', fontSize: '0.78rem' }}>Description</label>
                <textarea
                  rows={2}
                  value={proj.description}
                  onChange={(e) => updateProject(idx, { description: e.target.value })}
                />
                <label style={{ marginTop: '10px', display: 'block', fontSize: '0.78rem' }}>
                  Modal Highlights (one bullet per line)
                </label>
                <textarea
                  rows={3}
                  value={proj.highlights.join('\n')}
                  onChange={(e) =>
                    updateProject(idx, {
                      highlights: e.target.value.split('\n').filter((x) => x.trim()),
                    })
                  }
                />
              </div>
            ))}
          </div>
        )}

        {/* =============== TAB 3: EXPERIENCE & EDUCATION =============== */}
        {mainTab === 'experience' && (
          <div className="cms-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ margin: 0 }}>Work &amp; Internships</h3>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  setCms((p) => ({
                    ...p,
                    experiences: [
                      {
                        title: 'New Role',
                        company: 'Organization',
                        duration: '2026 – Present',
                        location: 'Internship',
                        description: 'Short role summary.',
                        responsibilities: ['Key impact bullet.'],
                        color: '#bbf36b',
                      },
                      ...p.experiences,
                    ],
                  }))
                }
              >
                + Add Experience
              </button>
            </div>

            {cms.experiences.map((exp, idx) => (
              <div key={`${exp.company}-${idx}`} className="cms-card">
                <div className="cms-card-head">
                  <strong>
                    {exp.title} — {exp.company}
                  </strong>
                  <div className="order-btns">
                    <button
                      type="button"
                      className="mini-chip"
                      disabled={idx === 0}
                      onClick={() =>
                        setCms((p) => ({ ...p, experiences: moveItem(p.experiences, idx, -1) }))
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="mini-chip"
                      disabled={idx === cms.experiences.length - 1}
                      onClick={() =>
                        setCms((p) => ({ ...p, experiences: moveItem(p.experiences, idx, 1) }))
                      }
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="mini-chip danger"
                      onClick={() =>
                        setCms((p) => ({
                          ...p,
                          experiences: p.experiences.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="cms-fields-grid">
                  <div>
                    <label>Role Title</label>
                    <input value={exp.title} onChange={(e) => updateExperience(idx, { title: e.target.value })} />
                  </div>
                  <div>
                    <label>Company / Organization</label>
                    <input value={exp.company} onChange={(e) => updateExperience(idx, { company: e.target.value })} />
                  </div>
                  <div>
                    <label>Duration</label>
                    <input value={exp.duration} onChange={(e) => updateExperience(idx, { duration: e.target.value })} />
                  </div>
                  <div>
                    <label>Badge / Type</label>
                    <input value={exp.location} onChange={(e) => updateExperience(idx, { location: e.target.value })} />
                  </div>
                  <div>
                    <label>Accent Color</label>
                    <input
                      type="color"
                      value={exp.color}
                      onChange={(e) => updateExperience(idx, { color: e.target.value })}
                      className="swatch-picker"
                      style={{ width: '60px', height: '38px' }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: '12px' }}>
                  <MediaUploader
                    label="Company Logo (SVG / PNG)"
                    hint="Optional"
                    folder="logos"
                    accept="image/svg+xml,image/png,image/jpeg,image/webp"
                    value={exp.logo_path || ''}
                    remoteMode={remoteMode}
                    publishConfigured={publishConfigured}
                    onNotice={showNotice}
                    onChange={(url) => updateExperience(idx, { logo_path: url })}
                  />
                </div>
                <label style={{ marginTop: '10px', display: 'block', fontSize: '0.78rem' }}>Summary</label>
                <textarea
                  rows={2}
                  value={exp.description}
                  onChange={(e) => updateExperience(idx, { description: e.target.value })}
                />
                <label style={{ marginTop: '10px', display: 'block', fontSize: '0.78rem' }}>
                  Bullets (one per line)
                </label>
                <textarea
                  rows={3}
                  value={(exp.responsibilities || []).join('\n')}
                  onChange={(e) =>
                    updateExperience(idx, {
                      responsibilities: e.target.value.split('\n').filter((x) => x.trim()),
                    })
                  }
                />
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ margin: 0 }}>Education</h3>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  setCms((p) => ({
                    ...p,
                    degrees: [
                      ...p.degrees,
                      {
                        title: 'Degree Name',
                        subtitle: 'Institution Name',
                        alt_name: 'INST',
                        duration: '2024 – 2027',
                        grade: '',
                        descriptions: ['Coursework highlight.'],
                      },
                    ],
                  }))
                }
              >
                + Add Education
              </button>
            </div>

            {cms.degrees.map((deg, idx) => (
              <div key={`${deg.alt_name}-${idx}`} className="cms-card">
                <div className="cms-card-head">
                  <strong>{deg.title}</strong>
                  <button
                    type="button"
                    className="mini-chip danger"
                    onClick={() =>
                      setCms((p) => ({ ...p, degrees: p.degrees.filter((_, i) => i !== idx) }))
                    }
                  >
                    Delete
                  </button>
                </div>
                <div className="cms-fields-grid">
                  <div>
                    <label>Degree</label>
                    <input value={deg.title} onChange={(e) => updateDegree(idx, { title: e.target.value })} />
                  </div>
                  <div>
                    <label>Institution</label>
                    <input value={deg.subtitle} onChange={(e) => updateDegree(idx, { subtitle: e.target.value })} />
                  </div>
                  <div>
                    <label>Duration</label>
                    <input value={deg.duration} onChange={(e) => updateDegree(idx, { duration: e.target.value })} />
                  </div>
                  <div>
                    <label>Short Badge</label>
                    <input value={deg.alt_name} onChange={(e) => updateDegree(idx, { alt_name: e.target.value })} />
                  </div>
                  <div>
                    <label>Grade / Semester</label>
                    <input value={deg.grade || ''} onChange={(e) => updateDegree(idx, { grade: e.target.value })} />
                  </div>
                </div>
                <div style={{ marginTop: '12px' }}>
                  <MediaUploader
                    label="Institution Logo (SVG / PNG)"
                    hint="Optional"
                    folder="logos"
                    accept="image/svg+xml,image/png,image/jpeg,image/webp"
                    value={deg.logo_path || ''}
                    remoteMode={remoteMode}
                    publishConfigured={publishConfigured}
                    onNotice={showNotice}
                    onChange={(url) => updateDegree(idx, { logo_path: url })}
                  />
                </div>
                <label style={{ marginTop: '10px', display: 'block', fontSize: '0.78rem' }}>
                  Bullets (one per line)
                </label>
                <textarea
                  rows={2}
                  value={deg.descriptions.join('\n')}
                  onChange={(e) =>
                    updateDegree(idx, {
                      descriptions: e.target.value.split('\n').filter((x) => x.trim()),
                    })
                  }
                />
              </div>
            ))}
          </div>
        )}

        {/* =============== TAB 4: CERTIFICATIONS =============== */}
        {mainTab === 'certifications' && (
          <div className="cms-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <p style={{ margin: 0 }}>Customize the 3D foil cards on your Certifications page.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  setCms((p) => ({
                    ...p,
                    certifications: [
                      ...p.certifications,
                      {
                        id: `cert-${Date.now()}`,
                        title: 'New Certification',
                        subtitle: 'Issuer Name',
                        category: 'ai',
                        description: 'Summary of skills covered.',
                        certificate_link: '',
                        alt_name: 'NEW',
                        seal: 'AI',
                        color_code: '#bbf36b',
                        date: '2026',
                      },
                    ],
                  }))
                }
              >
                + Add Certification
              </button>
            </div>

            {cms.certifications.map((cert, idx) => (
              <div key={cert.id} className="cms-card">
                <div className="cms-card-head">
                  <strong>{cert.title}</strong>
                  <div className="order-btns">
                    <button
                      type="button"
                      className="mini-chip"
                      disabled={idx === 0}
                      onClick={() =>
                        setCms((p) => ({
                          ...p,
                          certifications: moveItem(p.certifications, idx, -1),
                        }))
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="mini-chip"
                      disabled={idx === cms.certifications.length - 1}
                      onClick={() =>
                        setCms((p) => ({
                          ...p,
                          certifications: moveItem(p.certifications, idx, 1),
                        }))
                      }
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="mini-chip danger"
                      onClick={() =>
                        setCms((p) => ({
                          ...p,
                          certifications: p.certifications.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="cms-fields-grid">
                  <div>
                    <label>Title</label>
                    <input value={cert.title} onChange={(e) => updateCert(idx, { title: e.target.value })} />
                  </div>
                  <div>
                    <label>Issuer</label>
                    <input value={cert.subtitle} onChange={(e) => updateCert(idx, { subtitle: e.target.value })} />
                  </div>
                  <div>
                    <label>Category</label>
                    <select
                      value={cert.category}
                      onChange={(e) =>
                        updateCert(idx, { category: e.target.value as 'ai' | 'security' | 'corporate' })
                      }
                    >
                      <option value="ai">AI &amp; Cloud</option>
                      <option value="security">LLM &amp; Security</option>
                      <option value="corporate">Corporate Program</option>
                    </select>
                  </div>
                  <div>
                    <label>Date / Label</label>
                    <input value={cert.date || ''} onChange={(e) => updateCert(idx, { date: e.target.value })} />
                  </div>
                  <div>
                    <label>Seal Emblem (2-4 letters)</label>
                    <input value={cert.seal} onChange={(e) => updateCert(idx, { seal: e.target.value })} />
                  </div>
                  <div>
                    <label>Short Tag</label>
                    <input value={cert.alt_name} onChange={(e) => updateCert(idx, { alt_name: e.target.value })} />
                  </div>
                  <div>
                    <label>Verify Link (optional)</label>
                    <input
                      value={cert.certificate_link || ''}
                      placeholder="https://..."
                      onChange={(e) => updateCert(idx, { certificate_link: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Card Accent Color</label>
                    <input
                      type="color"
                      value={cert.color_code}
                      onChange={(e) => updateCert(idx, { color_code: e.target.value })}
                      className="swatch-picker"
                      style={{ width: '60px', height: '38px' }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <MediaUploader
                    label="Issuer Logo (SVG / PNG — replaces badge text)"
                    hint="Optional"
                    folder="logos"
                    accept="image/svg+xml,image/png,image/jpeg,image/webp"
                    value={cert.logo_path || ''}
                    remoteMode={remoteMode}
                    publishConfigured={publishConfigured}
                    onNotice={showNotice}
                    onChange={(url) => updateCert(idx, { logo_path: url })}
                  />
                  <MediaUploader
                    label="Certificate File (Image or PDF previewed on website)"
                    hint="PNG / JPG / WEBP / SVG / PDF · max 3 MB"
                    folder="certificates"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
                    value={cert.certificate_file_url || ''}
                    remoteMode={remoteMode}
                    publishConfigured={publishConfigured}
                    onNotice={showNotice}
                    onChange={(url, meta) =>
                      updateCert(idx, {
                        certificate_file_url: url,
                        certificate_file_type: url ? meta?.fileType || 'image' : undefined,
                        certificate_file_name: url ? meta?.fileName || '' : undefined,
                      })
                    }
                  />
                </div>
                <label style={{ marginTop: '10px', display: 'block', fontSize: '0.78rem' }}>Description</label>
                <textarea
                  rows={2}
                  value={cert.description}
                  onChange={(e) => updateCert(idx, { description: e.target.value })}
                />
              </div>
            ))}
          </div>
        )}

        {/* =============== TAB 5: SKILLS & LEADERSHIP =============== */}
        {mainTab === 'skills' && (
          <div className="cms-grid">
            <div className="cms-card">
              <div className="cms-card-head">
                <h3 style={{ margin: 0 }}>Technical Skill Categories</h3>
                <button
                  type="button"
                  className="mini-chip active"
                  onClick={() =>
                    setCms((p) => ({
                      ...p,
                      groupedSkills: [...p.groupedSkills, { category: 'New Group', skills: ['Skill A'] }],
                    }))
                  }
                >
                  + Add
                </button>
              </div>
              <div className="cms-fields">
                {cms.groupedSkills.map((g, idx) => (
                  <div key={`${idx}`} className="studio-item-card">
                    <div className="studio-item-head">
                      <input
                        value={g.category}
                        onChange={(e) =>
                          setCms((p) => ({
                            ...p,
                            groupedSkills: p.groupedSkills.map((row, i) =>
                              i === idx ? { ...row, category: e.target.value } : row
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="mini-chip danger"
                        onClick={() =>
                          setCms((p) => ({
                            ...p,
                            groupedSkills: p.groupedSkills.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        ×
                      </button>
                    </div>
                    <input
                      value={g.skills.join(', ')}
                      placeholder="Skill 1, Skill 2, ..."
                      onChange={(e) =>
                        setCms((p) => ({
                          ...p,
                          groupedSkills: p.groupedSkills.map((row, i) =>
                            i === idx
                              ? {
                                  ...row,
                                  skills: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : row
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="cms-card">
              <div className="cms-card-head">
                <h3 style={{ margin: 0 }}>Leadership &amp; Activities</h3>
                <button
                  type="button"
                  className="mini-chip active"
                  onClick={() =>
                    setCms((p) => ({
                      ...p,
                      leadership: [
                        ...p.leadership,
                        { role: 'New Role', organization: 'Org', description: 'Details', tag: 'Tag' },
                      ],
                    }))
                  }
                >
                  + Add
                </button>
              </div>
              <div className="cms-fields">
                {cms.leadership.map((item, idx) => (
                  <div key={`${idx}`} className="studio-item-card">
                    <div className="studio-item-head">
                      <input
                        value={item.role}
                        onChange={(e) => updateLeadership(idx, { role: e.target.value })}
                      />
                      <button
                        type="button"
                        className="mini-chip danger"
                        onClick={() =>
                          setCms((p) => ({
                            ...p,
                            leadership: p.leadership.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        ×
                      </button>
                    </div>
                    <div className="studio-row-2">
                      <input
                        value={item.organization}
                        placeholder="Organization"
                        onChange={(e) => updateLeadership(idx, { organization: e.target.value })}
                      />
                      <input
                        value={item.tag}
                        placeholder="Badge Tag"
                        onChange={(e) => updateLeadership(idx, { tag: e.target.value })}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => updateLeadership(idx, { description: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =============== TAB 6: WORD-LIKE RESUME STUDIO =============== */}
        {mainTab === 'resume' && (
          <>
            <div className="resume-toolbar no-print">
              <div className="resume-toolbar-left">
                <button
                  className="btn btn-primary"
                  type="button"
                  disabled={pdfDownloading}
                  onClick={async () => {
                    setPdfDownloading(true);
                    try {
                      const saved = await downloadResumePdf(cms.resumeData.fullName, 'printable-resume');
                      showNotice(`Downloaded ${saved} (1 A4 page)!`);
                    } catch {
                      showNotice('PDF generation failed. Try again.');
                    } finally {
                      setPdfDownloading(false);
                    }
                  }}
                >
                  {pdfDownloading ? 'Generating PDF...' : 'Download 1-Page PDF ↓'}
                </button>
                <button className="btn" type="button" onClick={handleDownloadWord}>
                  Word (.doc) ↓
                </button>
                <button className="btn" type="button" onClick={handleCopyText}>
                  Copy Text
                </button>
                <button className="btn" type="button" onClick={syncResumeFromSite}>
                  Sync from Site Data
                </button>
              </div>
              {!cms.resumeData.customPdfDataUrl && (
                <div className="zoom-controls">
                  <button
                    type="button"
                    className="icon-btn zoom-btn"
                    onClick={() => setZoom((z) => Math.max(60, z - 10))}
                  >
                    −
                  </button>
                  <span className="zoom-label">{zoom}%</span>
                  <button
                    type="button"
                    className="icon-btn zoom-btn"
                    onClick={() => setZoom((z) => Math.min(125, z + 10))}
                  >
                    +
                  </button>
                </div>
              )}
            </div>

            <div className="filters mobile-pane-toggle no-print">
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
              <aside className={`resume-studio no-print ${mobilePane === 'preview' ? 'hide-mobile' : ''}`}>
                <div className="studio-tabs">
                  {(
                    [
                      ['style', 'Style'],
                      ['sections', 'Layout'],
                      ['content', 'Text'],
                      ['pdf', 'PDF'],
                    ] as [ResumeTab, string][]
                  ).map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      className={`studio-tab ${resumeTab === k ? 'active' : ''}`}
                      onClick={() => setResumeTab(k)}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                <div className="studio-body">
                  {resumeTab === 'style' && (
                    <div className="studio-stack">
                      <div className="studio-field">
                        <label>Template</label>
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
                              className={`mini-chip ${cms.resumeStyle.template === tpl ? 'active' : ''}`}
                              onClick={() =>
                                setCms((p) => ({
                                  ...p,
                                  resumeStyle: { ...p.resumeStyle, template: tpl },
                                }))
                              }
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="studio-field">
                        <label>Font Family</label>
                        <select
                          value={cms.resumeStyle.font}
                          onChange={(e) =>
                            setCms((p) => ({
                              ...p,
                              resumeStyle: { ...p.resumeStyle, font: e.target.value as ResumeFont },
                            }))
                          }
                        >
                          <option value="serif">Georgia / Serif</option>
                          <option value="sans">Inter / Sans</option>
                          <option value="system">Calibri / System</option>
                          <option value="mono">JetBrains Mono</option>
                        </select>
                      </div>

                      <div className="studio-field">
                        <label>Heading Style</label>
                        <select
                          value={cms.resumeStyle.headingStyle}
                          onChange={(e) =>
                            setCms((p) => ({
                              ...p,
                              resumeStyle: {
                                ...p.resumeStyle,
                                headingStyle: e.target.value as ResumeHeadingStyle,
                              },
                            }))
                          }
                        >
                          <option value="rule">Uppercase + Rule</option>
                          <option value="accent">Left Accent Bar</option>
                          <option value="pill">Highlight Strip</option>
                          <option value="clean">Minimal Bold</option>
                        </select>
                      </div>

                      <div className="studio-field">
                        <label>Accent Color</label>
                        <div className="color-swatches">
                          {ACCENT_PRESETS.map((pr) => (
                            <button
                              key={pr.value}
                              type="button"
                              className={`swatch ${cms.resumeStyle.accentColor === pr.value ? 'active' : ''}`}
                              style={{ background: pr.value }}
                              onClick={() =>
                                setCms((p) => ({
                                  ...p,
                                  resumeStyle: { ...p.resumeStyle, accentColor: pr.value },
                                }))
                              }
                            />
                          ))}
                          <input
                            type="color"
                            value={cms.resumeStyle.accentColor}
                            className="swatch-picker"
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeStyle: { ...p.resumeStyle, accentColor: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="studio-row-2">
                        <div className="studio-field">
                          <label>Size ({cms.resumeStyle.fontSizePt}pt)</label>
                          <input
                            type="range"
                            min={8.5}
                            max={12}
                            step={0.25}
                            value={cms.resumeStyle.fontSizePt}
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeStyle: { ...p.resumeStyle, fontSizePt: Number(e.target.value) },
                              }))
                            }
                          />
                        </div>
                        <div className="studio-field">
                          <label>Line ({cms.resumeStyle.lineHeight})</label>
                          <input
                            type="range"
                            min={1.2}
                            max={1.7}
                            step={0.04}
                            value={cms.resumeStyle.lineHeight}
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeStyle: { ...p.resumeStyle, lineHeight: Number(e.target.value) },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="studio-row-2">
                        <div className="studio-field">
                          <label>Margin ({cms.resumeStyle.marginMm}mm)</label>
                          <input
                            type="range"
                            min={8}
                            max={24}
                            step={1}
                            value={cms.resumeStyle.marginMm}
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeStyle: { ...p.resumeStyle, marginMm: Number(e.target.value) },
                              }))
                            }
                          />
                        </div>
                        <div className="studio-field">
                          <label>Gap ({cms.resumeStyle.sectionGapPx}px)</label>
                          <input
                            type="range"
                            min={8}
                            max={26}
                            step={1}
                            value={cms.resumeStyle.sectionGapPx}
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeStyle: { ...p.resumeStyle, sectionGapPx: Number(e.target.value) },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="template-grid">
                        <button
                          type="button"
                          className={`mini-chip ${cms.resumeStyle.paperSize === 'a4' ? 'active' : ''}`}
                          onClick={() =>
                            setCms((p) => ({
                              ...p,
                              resumeStyle: { ...p.resumeStyle, paperSize: 'a4' },
                            }))
                          }
                        >
                          A4 Paper
                        </button>
                        <button
                          type="button"
                          className={`mini-chip ${cms.resumeStyle.paperSize === 'letter' ? 'active' : ''}`}
                          onClick={() =>
                            setCms((p) => ({
                              ...p,
                              resumeStyle: { ...p.resumeStyle, paperSize: 'letter' },
                            }))
                          }
                        >
                          US Letter
                        </button>
                      </div>

                      <label className="studio-check">
                        <input
                          type="checkbox"
                          checked={cms.resumeStyle.uppercaseName}
                          onChange={(e) =>
                            setCms((p) => ({
                              ...p,
                              resumeStyle: { ...p.resumeStyle, uppercaseName: e.target.checked },
                            }))
                          }
                        />
                        <span>Uppercase Name</span>
                      </label>
                    </div>
                  )}

                  {resumeTab === 'sections' && (
                    <div className="studio-stack">
                      {cms.resumeStyle.sectionOrder.map((id, idx) => {
                        const hidden = cms.resumeStyle.hiddenSections.includes(id);
                        return (
                          <div key={id} className={`section-order-row ${hidden ? 'is-hidden' : ''}`}>
                            <label className="studio-check" style={{ margin: 0, flex: 1 }}>
                              <input
                                type="checkbox"
                                checked={!hidden}
                                onChange={() =>
                                  setCms((p) => ({
                                    ...p,
                                    resumeStyle: {
                                      ...p.resumeStyle,
                                      hiddenSections: hidden
                                        ? p.resumeStyle.hiddenSections.filter((s) => s !== id)
                                        : [...p.resumeStyle.hiddenSections, id],
                                    },
                                  }))
                                }
                              />
                              <span>{SECTION_LABELS[id as ResumeSectionId]}</span>
                            </label>
                            <div className="order-btns">
                              <button
                                type="button"
                                className="mini-chip"
                                disabled={idx === 0}
                                onClick={() =>
                                  setCms((p) => ({
                                    ...p,
                                    resumeStyle: {
                                      ...p.resumeStyle,
                                      sectionOrder: moveItem(p.resumeStyle.sectionOrder, idx, -1),
                                    },
                                  }))
                                }
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="mini-chip"
                                disabled={idx === cms.resumeStyle.sectionOrder.length - 1}
                                onClick={() =>
                                  setCms((p) => ({
                                    ...p,
                                    resumeStyle: {
                                      ...p.resumeStyle,
                                      sectionOrder: moveItem(p.resumeStyle.sectionOrder, idx, 1),
                                    },
                                  }))
                                }
                              >
                                ↓
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {resumeTab === 'content' && (
                    <div className="studio-stack">
                      <p style={{ fontSize: '0.78rem', margin: 0 }}>
                        Tip: edit your site tabs first, then click <strong>Sync from Site Data</strong> — or tweak resume-only wording below.
                      </p>
                      <details open className="studio-accordion">
                        <summary>Resume Header &amp; Summary</summary>
                        <div className="studio-acc-body">
                          <label>Name</label>
                          <input
                            value={cms.resumeData.fullName}
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeData: { ...p.resumeData, fullName: e.target.value },
                              }))
                            }
                          />
                          <label>Headline</label>
                          <input
                            value={cms.resumeData.title}
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeData: { ...p.resumeData, title: e.target.value },
                              }))
                            }
                          />
                          <label>Summary</label>
                          <textarea
                            rows={5}
                            value={cms.resumeData.summary}
                            onChange={(e) =>
                              setCms((p) => ({
                                ...p,
                                resumeData: { ...p.resumeData, summary: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </details>
                      <button type="button" className="mini-chip active" onClick={syncResumeFromSite}>
                        Sync All Sections from Website Data
                      </button>
                    </div>
                  )}

                  {resumeTab === 'pdf' && (
                    <div className="studio-stack">
                      <p style={{ fontSize: '0.8rem', margin: 0 }}>
                        Upload a custom PDF to replace the live Word resume (max 2.5 MB).
                      </p>
                      <input ref={pdfRef} type="file" accept="application/pdf" hidden onChange={handleUploadPdf} />
                      <div className="template-grid">
                        <button type="button" className="mini-chip active" onClick={() => pdfRef.current?.click()}>
                          Upload PDF
                        </button>
                        {cms.resumeData.customPdfDataUrl && (
                          <button
                            type="button"
                            className="mini-chip danger"
                            onClick={() =>
                              setCms((p) => ({
                                ...p,
                                resumeData: {
                                  ...p.resumeData,
                                  customPdfDataUrl: undefined,
                                  customPdfName: undefined,
                                },
                              }))
                            }
                          >
                            Remove PDF
                          </button>
                        )}
                      </div>
                      <button type="button" className="mini-chip danger" onClick={handleReset}>
                        Reset Entire Draft
                      </button>
                    </div>
                  )}
                </div>
              </aside>

              <div className={`resume-preview-stage ${mobilePane === 'editor' ? 'hide-mobile' : ''}`}>
                {cms.resumeData.customPdfDataUrl ? (
                  <div className="pdf-embed-wrap">
                    <iframe
                      title={`${cms.resumeData.fullName} Resume PDF`}
                      src={cms.resumeData.customPdfDataUrl}
                      className="pdf-embed-frame"
                    />
                  </div>
                ) : (
                  <div
                    className="resume-zoom-wrap"
                    style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                  >
                    <ResumePaper data={cms.resumeData} style={cms.resumeStyle} />
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        <div className="cms-bottom-bar no-print">
          <button type="button" className="mini-chip danger" onClick={handleReset}>
            Reset All Local Drafts
          </button>
          <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            {remoteMode && publishConfigured
              ? 'Ready to commit straight to GitHub & redeploy Vercel.'
              : 'Add GITHUB_TOKEN in Vercel for 1-click Publish, or export siteContent.json.'}
          </span>
        </div>
      </section>
      {trackerModal}
    </div>
  );
};
