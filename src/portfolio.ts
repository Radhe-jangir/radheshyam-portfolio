import type React from 'react';

export interface SoftwareSkill {
  skillName: string;
  fontAwesomeClassname?: string;
  style?: React.CSSProperties;
}

export interface SkillDomain {
  title: string;
  fileName: string;
  skills: string[];
  softwareSkills: SoftwareSkill[];
}

export interface Degree {
  title: string;
  subtitle: string;
  logo_path?: string;
  alt_name: string;
  duration: string;
  descriptions: string[];
  website_link?: string;
  grade?: string;
}

export interface Certification {
  id: string;
  title: string;
  subtitle: string;
  category: 'ai' | 'security' | 'corporate';
  description: string;
  logo_path?: string;
  certificate_link?: string;
  alt_name: string;
  seal: string;
  color_code: string;
  date?: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  company_url?: string;
  logo_path?: string;
  duration: string;
  location: string;
  description: string;
  responsibilities?: string[];
  color: string;
}

export interface LeadershipItem {
  role: string;
  organization: string;
  description: string;
  tag: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  subtitle?: string;
  category: 'ai' | 'nlp' | 'web';
  artClass: string;
  miniTitle: string;
  eyebrow: string;
  description: string;
  highlights: string[];
  languages: {
    name: string;
    color: string;
  }[];
  githubUrl?: string;
  liveDemoUrl?: string;
  badge?: string;
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

// Portfolio Configuration & Data — synced with latest resume
export const settings = {
  isSplash: false,
  useCustomCursor: false,
  googleTrackingId: '',
};

export const greeting = {
  title: 'Radheshyam Suthar',
  logo_name: 'rdj.',
  nickname: 'RDJ',
  subTitle: 'AI/ML Engineer | Python Developer | Data Analyst',
  roleAlternative: 'AI/ML & Full-Stack Developer',
  location: 'Amarkantak, MP, India',
  phone: '+91 9079733810',
  email: 'jangirradhe175@gmail.com',
  heroSummary:
    'Building end-to-end AI/ML pipelines, GenAI/LLM applications, REST APIs, and full-stack analytics dashboards with Python, FastAPI, Scikit-learn, and React.',
  summary:
    'BCA Computer Science student at IGNTU with hands-on experience building AI/ML applications, REST APIs, and data-driven systems. Developed end-to-end projects spanning NLP, supervised machine learning, GenAI/LLM integration, sustainability analytics, and full-stack dashboards. Completed concurrent internship programs in applied ML and AI-driven sustainability, with practical exposure to FastAPI, Scikit-learn, Pandas, and OpenRouter-powered LLM pipelines. Brings a research-oriented, experimental approach — seeking roles at the intersection of AI/ML engineering, data analytics, and intelligent system design.',
  resumeLink: '#contact',
  resumeDownloadUrl: '',
  portfolio_repository: 'https://github.com/Radhe-jangir/radheshyam-portfolio',
  githubProfile: 'https://github.com/Radhe-jangir',
};

export const socialMediaLinks = {
  github: 'https://github.com/Radhe-jangir',
  linkedin: 'https://linkedin.com/in/radheshyamsuthar',
  gmail: 'jangirradhe175@gmail.com',
  phone: '+919079733810',
  phoneDisplay: '+91 9079733810',
};

export const competenciesStrip = [
  'AI / ML ENGINEERING',
  'PYTHON & FASTAPI',
  'GENAI & LLMs',
  'DATA ANALYTICS',
  'FULL-STACK SYSTEMS',
];

export const groupedSkills: SkillCategory[] = [
  {
    category: 'Programming',
    skills: ['Python', 'JavaScript', 'TypeScript', 'SQL', 'C++', 'HTML', 'CSS'],
  },
  {
    category: 'Data & Analytics',
    skills: [
      'Pandas',
      'NumPy',
      'Matplotlib',
      'Data Visualization',
      'Exploratory Data Analysis',
      'Forecasting',
    ],
  },
  {
    category: 'Machine Learning',
    skills: [
      'Scikit-learn',
      'Regression',
      'Classification',
      'Model Evaluation',
      'Hyperparameter Tuning',
      'NLP',
      'Sentiment Analysis',
    ],
  },
  {
    category: 'AI / GenAI',
    skills: [
      'Generative AI',
      'LLM Integration',
      'Prompt Engineering',
      'OpenRouter',
      'Groq API',
      'MCP',
      'LLM Architecture',
    ],
  },
  {
    category: 'Web Development',
    skills: [
      'React.js',
      'Flask',
      'FastAPI',
      'Node.js',
      'REST APIs',
      'Backend Development',
      'API Integration',
    ],
  },
  {
    category: 'Databases',
    skills: ['SQLite', 'MySQL', 'SQLAlchemy'],
  },
  {
    category: 'Tools',
    skills: [
      'Git',
      'GitHub',
      'VS Code',
      'Postman',
      'Playwright',
      'Vercel',
      'Render',
      'Docker',
    ],
  },
];

export const degrees = {
  degrees: [
    {
      title: 'Bachelor of Computer Applications (BCA), Computer Science',
      subtitle: 'Indira Gandhi National Tribal University (IGNTU), Amarkantak',
      alt_name: 'IGNTU',
      duration: 'Sep 2024 – May 2027 (Expected)',
      grade: 'Third Year / 5th Semester · 3-Year Program',
      descriptions: [
        'Focused on AI/ML engineering, data analytics, REST APIs, and full-stack software development.',
        'Core coursework spanning Data Structures, DBMS, Operating Systems, and Object-Oriented Programming.',
        'Built end-to-end applied ML, NLP, and GenAI projects alongside concurrent internship programs.',
      ],
      website_link: 'https://igntu.ac.in/',
    },
    {
      title: 'Secondary & Senior Secondary Education',
      subtitle: 'Jawahar Navodaya Vidyalaya (JNV)',
      alt_name: 'JNV',
      duration: 'Apr 2019 – May 2023',
      descriptions: [
        'Completed formal schooling with core foundations in Science, Mathematics, and Computer Science.',
        'Built strong analytical thinking and early computational problem-solving skills.',
      ],
    },
  ] as Degree[],
};

export const certifications = {
  certifications: [
    {
      id: 'cllmsp',
      title: 'Certified LLM Security Professional (CLLMSP)',
      subtitle: 'LLM Security',
      category: 'security',
      description:
        'Credential focused on securing large language model workflows, prompt safety, and responsible LLM deployment practices.',
      certificate_link: '',
      alt_name: 'CLLMSP',
      seal: 'LLM',
      color_code: '#bbf36b',
      date: 'Certified',
    },
    {
      id: 'google-ai-prompting',
      title: 'Google Prompting Essentials, Google AI Essentials',
      subtitle: 'Google',
      category: 'ai',
      description:
        'Dual Google credentials covering applied AI foundations, structured prompting techniques, and practical AI productivity workflows.',
      certificate_link: '',
      alt_name: 'Google',
      seal: 'G',
      color_code: '#4285f4',
      date: 'Certified',
    },
    {
      id: 'microsoft-ai-azure',
      title: 'Microsoft AI Skills Passport / Microsoft Azure Essentials',
      subtitle: 'Microsoft (Microsoft Press)',
      category: 'ai',
      description:
        'Foundational certification track spanning core AI concepts, cloud architecture principles, and Microsoft Azure essentials.',
      certificate_link: '',
      alt_name: 'Microsoft',
      seal: 'MS',
      color_code: '#38bdf8',
      date: 'Certified',
    },
    {
      id: 'vertex-ai-2026',
      title: 'Prompt Design in Vertex AI Skill Badge',
      subtitle: 'Google AI Skills Fest 2026',
      category: 'ai',
      description:
        'Hands-on skill badge earned during Google AI Skills Fest 2026 covering prompt engineering and generative AI design in Vertex AI.',
      certificate_link: '',
      alt_name: 'Vertex AI',
      seal: 'VAI',
      color_code: '#34d399',
      date: '2026',
    },
    {
      id: 'ey-tech',
      title: 'EY Technology Program',
      subtitle: 'Ernst & Young (EY)',
      category: 'corporate',
      description:
        'Technology program exploring enterprise software workflows, problem-solving, and modern digital delivery practices.',
      certificate_link: '',
      alt_name: 'EY',
      seal: 'EY',
      color_code: '#facc15',
      date: 'Program',
    },
    {
      id: 'deloitte-cyber',
      title: 'Deloitte Australia — Cyber Job Simulation',
      subtitle: 'Deloitte',
      category: 'security',
      description:
        'Practical cybersecurity job simulation covering security assessment fundamentals and structured incident analysis.',
      certificate_link: '',
      alt_name: 'Deloitte',
      seal: 'DL',
      color_code: '#a3e635',
      date: 'Simulation',
    },
  ] as Certification[],
};

export const leadership: LeadershipItem[] = [
  {
    role: 'Google Student Ambassador',
    organization: 'Google Student Ambassador Program',
    description:
      'Community engagement and outreach for a national initiative.',
    tag: 'Ambassador',
  },
  {
    role: 'INDIA RUNS Ambassador',
    organization: 'Hack2Skill',
    description:
      'Community engagement and outreach for a national initiative.',
    tag: 'Community',
  },
  {
    role: 'National AI/ML Hackathons',
    organization: 'Independent Builder',
    description:
      'Participated in national AI/ML hackathons, delivering multiple production-style AI and Python applications.',
    tag: 'Hackathons',
  },
];

export const experiences = {
  sections: [
    {
      title: 'Work Experience & Internships',
      experiences: [
        {
          title: 'Data Analytics Intern',
          company: 'VOIS and Vodafone Idea Foundation’s',
          company_url: '',
          duration: 'Aug 2026 – Sep 2026',
          location: 'Internship',
          description:
            'Analyzed real-world agriculture and healthcare datasets using Python, Pandas, NumPy, Matplotlib, and Scikit-learn.',
          responsibilities: [
            'Developed a Seasonal Agriculture Performance Analysis project covering 4,000 records, with EDA, statistical testing, correlation analysis, and regression modeling for crop yield and profitability insights.',
            'Conducted hospital and doctor data analysis, applying data preprocessing, visualization, and exploratory techniques to derive actionable insights.',
          ],
          color: '#e11d48',
        },
        {
          title: 'Co-Founder',
          company: 'ElevateX Digital',
          company_url: '',
          duration: '2026 – Present',
          location: 'Startup',
          description:
            'Co-founded a digital services startup focused on web development, automation, and AI-driven digital solutions for clients and projects.',
          responsibilities: [
            'Lead technical strategy and product development, overseeing website development, technology selection, and delivery of digital initiatives.',
          ],
          color: '#bbf36b',
        },
        {
          title: 'Student Intern, Green Skills & Applied AI',
          company: '1M1B (1 Million for 1 Billion)',
          company_url: 'https://1m1b.org/',
          duration: 'Jun 2026 – Aug 2026',
          location: 'Applied AI',
          description:
            'Designed Python-based AI solutions for real-world sustainability challenges under a structured applied AI internship program.',
          responsibilities: [
            'Applied AI/ML techniques collaboratively to environmental and social impact use cases, working with peers and mentors.',
          ],
          color: '#10b981',
        },
        {
          title: 'Python Development Intern',
          company: 'QSkill',
          company_url: '',
          duration: 'Jun 2026 – Jul 2026',
          location: '31-Day Program',
          description:
            'Delivered three production-style Python applications across machine learning, NLP, and interactive analytics; received an official Letter of Recommendation.',
          responsibilities: [
            'Built a supervised ML regression pipeline for house price prediction (Ridge, Decision Tree, Random Forest) with MAE, MSE, RMSE, and R² evaluation.',
            'Developed a full-stack sentiment analysis dashboard for text classification and visualization using Flask, TextBlob, and Pandas.',
            'Engineered an interactive data analytics dashboard delivering chart-based insights via Flask, Scikit-learn, Pandas, and React.js.',
          ],
          color: '#3b82f6',
        },
      ] as ExperienceItem[],
    },
  ],
};

export const projects = {
  data: [
    {
      id: 'predictra-ai',
      name: 'Predictra AI',
      category: 'ai',
      artClass: 'art-one',
      miniTitle: 'predictra.ai',
      eyebrow: 'ML Platform / GenAI',
      badge: 'Gen AI Academy APAC',
      description:
        'AI-powered business analytics and ML platform supporting CSV/Excel data profiling, automated cleaning, interactive visualization, and ML model training with forecasting pipelines.',
      highlights: [
        'Built an AI-powered business analytics and ML platform supporting CSV/Excel data profiling, automated cleaning, interactive visualization, and ML model training with forecasting pipelines.',
        'Integrated OpenRouter (Meta Llama) for AI-generated insights and natural-language data querying; implemented local fallback for offline use.',
        'Submitted as a Gen AI Academy APAC Edition hackathon project with a full 11-slide pitch deck.',
      ],
      languages: [
        { name: 'React', color: '#61dafb' },
        { name: 'TypeScript', color: '#3178c6' },
        { name: 'FastAPI', color: '#009688' },
        { name: 'Python', color: '#3572A5' },
        { name: 'Pandas', color: '#150458' },
        { name: 'Scikit-learn', color: '#f7931e' },
        { name: 'SQLAlchemy', color: '#d71f00' },
        { name: 'SQLite', color: '#0f766e' },
        { name: 'OpenRouter', color: '#6366f1' },
      ],
      githubUrl: 'https://github.com/Radhe-jangir',
      liveDemoUrl: 'https://predictra-ai.vercel.app/',
    },
    {
      id: 'sentiforge',
      name: 'SentiForge',
      subtitle: 'AI Sentiment Intelligence Platform',
      category: 'nlp',
      artClass: 'art-two',
      miniTitle: 'sentiforge.nlp',
      eyebrow: 'NLP / Sentiment Intelligence',
      badge: 'Live App',
      description:
        'Full-stack NLP platform for multi-label sentiment classification, trend analysis, and automated PDF report generation with interactive analytics visualizations.',
      highlights: [
        'Engineered a full-stack NLP platform for multi-label sentiment classification, trend analysis, and automated PDF report generation.',
        'Implemented interactive analytics with visualization layers enabling users to explore sentiment distribution across text datasets.',
      ],
      languages: [
        { name: 'Flask', color: '#000000' },
        { name: 'Python', color: '#3572A5' },
        { name: 'TextBlob', color: '#38bdf8' },
        { name: 'Pandas', color: '#150458' },
        { name: 'Matplotlib', color: '#11557c' },
      ],
      githubUrl: 'https://github.com/Radhe-jangir',
      liveDemoUrl: 'https://sentiforge.onrender.com/',
    },
    {
      id: 'ecotwin-intelligence',
      name: 'EcoTwin Intelligence',
      category: 'web',
      artClass: 'art-three',
      miniTitle: 'ecotwin.eco',
      eyebrow: 'GenAI / Sustainability',
      badge: 'Live App',
      description:
        'Full-stack carbon footprint tracking platform with AI-generated environmental impact analysis, personalized sustainability insights, and interactive data visualization.',
      highlights: [
        'Developed a full-stack carbon footprint tracking platform with AI-generated environmental impact analysis and data visualization.',
        'Integrated Google Generative AI for personalized sustainability insights; deployed publicly at carbontwinai.onrender.com.',
      ],
      languages: [
        { name: 'React 19', color: '#61dafb' },
        { name: 'TypeScript', color: '#3178c6' },
        { name: 'Express', color: '#444444' },
        { name: 'Google Generative AI', color: '#4285f4' },
      ],
      githubUrl: 'https://github.com/Radhe-jangir',
      liveDemoUrl: 'https://carbontwinai.onrender.com',
    },
    {
      id: 'ai-resume-screening-system',
      name: 'AI Resume Screening System',
      category: 'ai',
      artClass: 'art-four',
      miniTitle: 'resume.screen',
      eyebrow: 'Recruitment AI / NLP',
      badge: 'ML Pipeline',
      description:
        'Flask-based recruitment platform performing resume parsing, NLP-based candidate ranking, and automated screening with ML-based relevance scoring.',
      highlights: [
        'Built a Flask-based recruitment platform performing resume parsing, NLP-based candidate ranking, and automated screening.',
        'Applied ML-based scoring to rank candidates by relevance against job descriptions.',
      ],
      languages: [
        { name: 'Flask', color: '#000000' },
        { name: 'Python', color: '#3572A5' },
        { name: 'Scikit-learn', color: '#f7931e' },
        { name: 'NLP', color: '#8b5cf6' },
      ],
      githubUrl: 'https://github.com/Radhe-jangir',
    },
  ] as ProjectItem[],
};

export const contactConfig = {
  title: 'Reach Out to me!',
  subtitle:
    'Seeking roles at the intersection of AI/ML engineering, data analytics, and intelligent system design.',
  ctaHeading: "Let's build something great.",
  ctaSubtext:
    'Open to AI/ML internships, data analytics roles, collaborations, and interesting projects.',
  location: 'Amarkantak, MP, India',
  email: 'jangirradhe175@gmail.com',
  phone: '+91 9079733810',
  phoneHref: 'tel:+919079733810',
  github: 'https://github.com/Radhe-jangir',
  linkedin: 'https://linkedin.com/in/radheshyamsuthar',
};
