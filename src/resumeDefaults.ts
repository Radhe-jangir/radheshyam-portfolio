export type ResumeTemplate = 'classic' | 'modern' | 'sidebar' | 'tech';

export type ResumeFont = 'serif' | 'sans' | 'mono' | 'system';

export type ResumeHeadingStyle = 'rule' | 'accent' | 'pill' | 'clean';

export type ResumeSectionId =
  | 'summary'
  | 'skills'
  | 'education'
  | 'experience'
  | 'projects'
  | 'certifications'
  | 'leadership';

export interface ResumeStyle {
  template: ResumeTemplate;
  font: ResumeFont;
  accentColor: string;
  fontSizePt: number;
  lineHeight: number;
  marginMm: number;
  sectionGapPx: number;
  headingStyle: ResumeHeadingStyle;
  paperSize: 'a4' | 'letter';
  textAlign: 'left' | 'justify';
  uppercaseName: boolean;
  sectionOrder: ResumeSectionId[];
  hiddenSections: ResumeSectionId[];
}

export interface ResumeSkillRow {
  id: string;
  category: string;
  items: string;
}

export interface ResumeEducationItem {
  id: string;
  degree: string;
  institution: string;
  dates: string;
  details: string;
}

export interface ResumeExperienceItem {
  id: string;
  role: string;
  organization: string;
  dates: string;
  bullets: string[];
}

export interface ResumeProjectItem {
  id: string;
  name: string;
  tech: string;
  link?: string;
  bullets: string[];
}

export interface ResumeData {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  summary: string;
  skills: ResumeSkillRow[];
  education: ResumeEducationItem[];
  experience: ResumeExperienceItem[];
  projects: ResumeProjectItem[];
  certifications: string[];
  leadership: string[];
  customPdfDataUrl?: string;
  customPdfName?: string;
}

export interface StoredResumeState {
  data: ResumeData;
  style: ResumeStyle;
  updatedAt: string;
}

export const SECTION_LABELS: Record<ResumeSectionId, string> = {
  summary: 'Professional Summary',
  skills: 'Technical Skills',
  education: 'Education',
  experience: 'Experience',
  projects: 'Projects',
  certifications: 'Certifications',
  leadership: 'Leadership & Activities',
};

export const FONT_STACKS: Record<ResumeFont, string> = {
  serif: 'Georgia, "Times New Roman", Times, serif',
  sans: 'Inter, "Segoe UI", Arial, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
  system: 'Calibri, "Segoe UI", system-ui, -apple-system, sans-serif',
};

export const ACCENT_PRESETS = [
  { label: 'Classic Black', value: '#111827' },
  { label: 'Deep Navy', value: '#1e3a8a' },
  { label: 'Emerald', value: '#065f46' },
  { label: 'Teal', value: '#0f766e' },
  { label: 'Indigo', value: '#4338ca' },
  { label: 'Slate', value: '#334155' },
  { label: 'Burgundy', value: '#881337' },
  { label: 'Lime Dark', value: '#3f6212' },
];

export const DEFAULT_RESUME_STYLE: ResumeStyle = {
  template: 'classic',
  font: 'serif',
  accentColor: '#111827',
  fontSizePt: 10,
  lineHeight: 1.42,
  marginMm: 14,
  sectionGapPx: 14,
  headingStyle: 'rule',
  paperSize: 'a4',
  textAlign: 'left',
  uppercaseName: true,
  sectionOrder: [
    'summary',
    'skills',
    'education',
    'experience',
    'projects',
    'certifications',
    'leadership',
  ],
  hiddenSections: [],
};

export const DEFAULT_RESUME_DATA: ResumeData = {
  fullName: 'Radheshyam Suthar',
  title: 'AI/ML Engineer | Python Developer | Data Analyst',
  email: 'jangirradhe175@gmail.com',
  phone: '+91 9079733810',
  location: 'Amarkantak, MP, India',
  linkedin: 'https://linkedin.com/in/radheshyamsuthar',
  github: 'https://github.com/Radhe-jangir',
  website: 'https://radheshyam.is-a.dev/',
  summary:
    'BCA Computer Science student at IGNTU with hands-on experience building AI/ML applications, REST APIs, and data-driven systems. Developed end-to-end projects spanning NLP, supervised machine learning, GenAI/LLM integration, sustainability analytics, and full-stack dashboards. Completed concurrent internship programs in applied ML and AI-driven sustainability, with practical exposure to FastAPI, Scikit-learn, Pandas, and OpenRouter-powered LLM pipelines. Brings a research-oriented, experimental approach — seeking roles at the intersection of AI/ML engineering, data analytics, and intelligent system design.',
  skills: [
    { id: 'sk-1', category: 'Programming', items: 'Python, JavaScript, TypeScript, SQL, C++, HTML, CSS' },
    { id: 'sk-2', category: 'Data & Analytics', items: 'Pandas, NumPy, Matplotlib, Data Visualization, Exploratory Data Analysis, Forecasting' },
    { id: 'sk-3', category: 'Machine Learning', items: 'Scikit-learn, Regression, Classification, Model Evaluation, Hyperparameter Tuning, NLP, Sentiment Analysis' },
    { id: 'sk-4', category: 'AI / GenAI', items: 'Generative AI, LLM Integration, Prompt Engineering, OpenRouter, Groq API, MCP, LLM Architecture' },
    { id: 'sk-5', category: 'Web Development', items: 'React.js, Flask, FastAPI, Node.js, REST APIs, Backend Development, API Integration' },
    { id: 'sk-6', category: 'Databases', items: 'SQLite, MySQL, SQLAlchemy' },
    { id: 'sk-7', category: 'Tools', items: 'Git, GitHub, VS Code, Postman, Playwright, Vercel, Render, Docker' },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Bachelor of Computer Applications (BCA), Computer Science',
      institution: 'Indira Gandhi National Tribal University (IGNTU), Amarkantak',
      dates: 'Sep 2024 – May 2027 (Expected)',
      details: 'Third Year / 5th Semester · 3-Year Program',
    },
    {
      id: 'edu-2',
      degree: 'Jawahar Navodaya Vidyalaya (JNV)',
      institution: 'Secondary & Senior Secondary Education',
      dates: 'Apr 2019 – May 2023',
      details: '',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Data Analytics Intern',
      organization: 'VOIS and Vodafone Idea Foundation’s',
      dates: 'Aug 2026 – Sep 2026',
      bullets: [
        'Analyzed real-world agriculture and healthcare datasets using Python, Pandas, NumPy, Matplotlib, and Scikit-learn.',
        'Developed a Seasonal Agriculture Performance Analysis project covering 4,000 records, with EDA, statistical testing, correlation analysis, and regression modeling for crop yield and profitability insights.',
        'Conducted hospital and doctor data analysis, applying data preprocessing, visualization, and exploratory techniques to derive actionable insights.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Co-Founder',
      organization: 'ElevateX Digital',
      dates: '2026 – Present',
      bullets: [
        'Co-founded a digital services startup focused on web development, automation, and AI-driven digital solutions for clients and projects.',
        'Lead technical strategy and product development, overseeing website development, technology selection, and delivery of digital initiatives.',
      ],
    },
    {
      id: 'exp-3',
      role: 'Student Intern, Green Skills & Applied AI',
      organization: '1M1B (1 Million for 1 Billion)',
      dates: 'Jun 2026 – Aug 2026',
      bullets: [
        'Designed Python-based AI solutions for real-world sustainability challenges under a structured applied AI internship program.',
        'Applied AI/ML techniques collaboratively to environmental and social impact use cases, working with peers and mentors.',
      ],
    },
    {
      id: 'exp-4',
      role: 'Python Development Intern',
      organization: 'QSkill',
      dates: 'Jun 2026 – Jul 2026',
      bullets: [
        'Built a supervised ML regression pipeline for house price prediction (Ridge, Decision Tree, Random Forest) with MAE, MSE, RMSE, and R² evaluation.',
        'Developed a full-stack sentiment analysis dashboard for text classification and visualization using Flask, TextBlob, and Pandas.',
        'Engineered an interactive data analytics dashboard delivering chart-based insights via Flask, Scikit-learn, Pandas, and React.js.',
        'Completed a 31-day internship delivering three production-style Python applications; received an official Letter of Recommendation.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Predictra AI',
      tech: 'React · TypeScript · FastAPI · Python · Pandas · Scikit-learn · SQLAlchemy · SQLite · OpenRouter',
      link: 'https://predictra-ai.vercel.app/',
      bullets: [
        'Built an AI-powered business analytics and ML platform supporting CSV/Excel data profiling, automated cleaning, interactive visualization, and ML model training with forecasting pipelines.',
        'Integrated OpenRouter (Meta Llama) for AI-generated insights and natural-language data querying; implemented local fallback for offline use.',
        'Submitted as a Gen AI Academy APAC Edition hackathon project with a full 11-slide pitch deck.',
      ],
    },
    {
      id: 'proj-2',
      name: 'SentiForge — AI Sentiment Intelligence Platform',
      tech: 'Flask · Python · TextBlob · Pandas · Matplotlib',
      link: 'https://sentiforge.onrender.com/',
      bullets: [
        'Engineered a full-stack NLP platform for multi-label sentiment classification, trend analysis, and automated PDF report generation.',
        'Implemented interactive analytics with visualization layers enabling users to explore sentiment distribution across text datasets.',
      ],
    },
    {
      id: 'proj-3',
      name: 'EcoTwin Intelligence',
      tech: 'React 19 · TypeScript · Express · Google Generative AI',
      link: 'https://carbontwinai.onrender.com',
      bullets: [
        'Developed a full-stack carbon footprint tracking platform with AI-generated environmental impact analysis and data visualization.',
        'Integrated Google Generative AI for personalized sustainability insights; deployed publicly at carbontwinai.onrender.com.',
      ],
    },
    {
      id: 'proj-4',
      name: 'AI Resume Screening System',
      tech: 'Flask · Python · Scikit-learn · NLP',
      bullets: [
        'Built a Flask-based recruitment platform performing resume parsing, NLP-based candidate ranking, and automated screening.',
        'Applied ML-based scoring to rank candidates by relevance against job descriptions.',
      ],
    },
  ],
  certifications: [
    'Certified LLM Security Professional (CLLMSP)',
    'Google Prompting Essentials, Google AI Essentials',
    'Microsoft AI Skills Passport / Microsoft Azure Essentials (Microsoft Press)',
    'Prompt Design in Vertex AI Skill Badge — Google AI Skills Fest 2026',
    'EY Technology Program',
    'Deloitte Australia — Cyber Job Simulation',
  ],
  leadership: [
    'Google Student Ambassador — Community engagement and outreach for a national initiative.',
    'INDIA RUNS Ambassador, Hack2Skill — Community engagement and outreach for a national initiative.',
    'Participated in national AI/ML hackathons, delivering multiple production-style AI and Python applications.',
  ],
};

export const RESUME_STORAGE_KEY = 'rdj-resume-studio-v1';

export function loadResumeState(): StoredResumeState {
  if (typeof window === 'undefined') {
    return {
      data: DEFAULT_RESUME_DATA,
      style: DEFAULT_RESUME_STYLE,
      updatedAt: '',
    };
  }
  try {
    const raw = localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) {
      return {
        data: DEFAULT_RESUME_DATA,
        style: DEFAULT_RESUME_STYLE,
        updatedAt: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredResumeState>;
    return {
      data: { ...DEFAULT_RESUME_DATA, ...(parsed.data || {}) },
      style: {
        ...DEFAULT_RESUME_STYLE,
        ...(parsed.style || {}),
        sectionOrder:
          parsed.style?.sectionOrder && parsed.style.sectionOrder.length > 0
            ? parsed.style.sectionOrder
            : DEFAULT_RESUME_STYLE.sectionOrder,
        hiddenSections: parsed.style?.hiddenSections || [],
      },
      updatedAt: parsed.updatedAt || '',
    };
  } catch {
    return {
      data: DEFAULT_RESUME_DATA,
      style: DEFAULT_RESUME_STYLE,
      updatedAt: '',
    };
  }
}

export function resumeToPlainText(data: ResumeData, style: ResumeStyle): string {
  const lines: string[] = [];
  lines.push(style.uppercaseName ? data.fullName.toUpperCase() : data.fullName);
  lines.push(data.title);
  lines.push(
    [data.email, data.phone, data.location, data.linkedin, data.github, data.website]
      .filter(Boolean)
      .join(' | ')
  );
  lines.push('');

  for (const id of style.sectionOrder) {
    if (style.hiddenSections.includes(id)) continue;
    lines.push(SECTION_LABELS[id].toUpperCase());
    lines.push('-'.repeat(SECTION_LABELS[id].length));
    if (id === 'summary') {
      lines.push(data.summary);
    } else if (id === 'skills') {
      data.skills.forEach((s) => lines.push(`${s.category}: ${s.items}`));
    } else if (id === 'education') {
      data.education.forEach((e) => {
        lines.push(`${e.degree} (${e.dates})`);
        lines.push(e.institution);
        if (e.details) lines.push(e.details);
      });
    } else if (id === 'experience') {
      data.experience.forEach((x) => {
        lines.push(`${x.role} — ${x.organization} (${x.dates})`);
        x.bullets.forEach((b) => lines.push(`  • ${b}`));
      });
    } else if (id === 'projects') {
      data.projects.forEach((p) => {
        lines.push(`${p.name} | ${p.tech}${p.link ? ` | ${p.link}` : ''}`);
        p.bullets.forEach((b) => lines.push(`  • ${b}`));
      });
    } else if (id === 'certifications') {
      data.certifications.forEach((c) => lines.push(`• ${c}`));
    } else if (id === 'leadership') {
      data.leadership.forEach((l) => lines.push(`• ${l}`));
    }
    lines.push('');
  }
  return lines.join('\n');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function resumeToWordHtml(data: ResumeData, style: ResumeStyle): string {
  const font = FONT_STACKS[style.font];
  const headingBorder =
    style.headingStyle === 'rule'
      ? `border-bottom: 1.5px solid ${style.accentColor}; padding-bottom: 3px;`
      : style.headingStyle === 'accent'
      ? `border-left: 4px solid ${style.accentColor}; padding-left: 8px;`
      : '';

  const renderSection = (id: ResumeSectionId): string => {
    if (style.hiddenSections.includes(id)) return '';
    const heading = `<h2 style="font-size:${style.fontSizePt + 1.5}pt; color:${style.accentColor}; text-transform:uppercase; letter-spacing:0.06em; margin:${style.sectionGapPx}px 0 6px; ${headingBorder}">${escapeHtml(SECTION_LABELS[id])}</h2>`;
    if (id === 'summary') {
      return `${heading}<p style="margin:0; text-align:${style.textAlign};">${escapeHtml(data.summary)}</p>`;
    }
    if (id === 'skills') {
      return `${heading}${data.skills
        .map(
          (s) =>
            `<p style="margin:2px 0;"><strong>${escapeHtml(s.category)}:</strong> ${escapeHtml(s.items)}</p>`
        )
        .join('')}`;
    }
    if (id === 'education') {
      return `${heading}${data.education
        .map(
          (e) =>
            `<div style="margin:4px 0;"><strong>${escapeHtml(e.degree)}</strong> <span style="float:right; color:#4b5563;"><em>${escapeHtml(e.dates)}</em></span><br/><span>${escapeHtml(e.institution)}</span>${e.details ? `<br/><span style="color:#4b5563; font-size:${style.fontSizePt - 0.5}pt;">${escapeHtml(e.details)}</span>` : ''}</div>`
        )
        .join('')}`;
    }
    if (id === 'experience') {
      return `${heading}${data.experience
        .map(
          (x) =>
            `<div style="margin:6px 0;"><strong>${escapeHtml(x.role)} — <span style="color:${style.accentColor};">${escapeHtml(x.organization)}</span></strong> <span style="float:right; color:#4b5563;"><em>${escapeHtml(x.dates)}</em></span><ul style="margin:3px 0 4px 18px; padding:0;">${x.bullets.map((b) => `<li style="margin:2px 0;">${escapeHtml(b)}</li>`).join('')}</ul></div>`
        )
        .join('')}`;
    }
    if (id === 'projects') {
      return `${heading}${data.projects
        .map(
          (p) =>
            `<div style="margin:6px 0;"><strong>${escapeHtml(p.name)}</strong> · <em style="color:#4b5563;">${escapeHtml(p.tech)}</em>${p.link ? ` · <a href="${escapeHtml(p.link)}">${escapeHtml(p.link)}</a>` : ''}<ul style="margin:3px 0 4px 18px; padding:0;">${p.bullets.map((b) => `<li style="margin:2px 0;">${escapeHtml(b)}</li>`).join('')}</ul></div>`
        )
        .join('')}`;
    }
    if (id === 'certifications') {
      return `${heading}<ul style="margin:3px 0 4px 18px; padding:0;">${data.certifications.map((c) => `<li style="margin:2px 0;">${escapeHtml(c)}</li>`).join('')}</ul>`;
    }
    return `${heading}<ul style="margin:3px 0 4px 18px; padding:0;">${data.leadership.map((l) => `<li style="margin:2px 0;">${escapeHtml(l)}</li>`).join('')}</ul>`;
  };

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(data.fullName)} — Resume</title>
</head>
<body style="font-family:${font}; font-size:${style.fontSizePt}pt; line-height:${style.lineHeight}; color:#111827; padding:${style.marginMm}mm; max-width:210mm; margin:0 auto;">
  <div style="text-align:center; margin-bottom:10px;">
    <h1 style="margin:0; font-size:${style.fontSizePt + 12}pt; color:${style.accentColor}; letter-spacing:0.02em;">${escapeHtml(style.uppercaseName ? data.fullName.toUpperCase() : data.fullName)}</h1>
    <div style="font-weight:bold; margin:2px 0;">${escapeHtml(data.title)}</div>
    <div style="font-size:${style.fontSizePt - 0.8}pt; color:#374151;">${escapeHtml([data.email, data.phone, data.location].filter(Boolean).join(' · '))}${data.linkedin ? ` · <a href="${escapeHtml(data.linkedin)}">LinkedIn</a>` : ''}${data.github ? ` · <a href="${escapeHtml(data.github)}">GitHub</a>` : ''}</div>
  </div>
  ${style.sectionOrder.map(renderSection).join('\n')}
</body>
</html>`;
}
