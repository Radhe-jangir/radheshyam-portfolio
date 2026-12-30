import type React from 'react';
import rawContent from './siteContent.json';
import type { ResumeData, ResumeStyle } from './resumeDefaults';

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

export interface MediaConfig {
  navbarLogoUrl?: string;
  faviconUrl?: string;
  heroAvatarUrl?: string;
  heroBgImageUrl?: string;
}

export interface ThemeColorsConfig {
  darkBg: string;
  darkSurface: string;
  darkAccent: string;
  darkAccent2: string;
  lightBg: string;
  lightSurface: string;
  lightAccent: string;
  lightAccent2: string;
}

export interface ExtraContactLink {
  id: string;
  label: string;
  url: string;
  handle?: string;
}

export interface Certification {
  id: string;
  title: string;
  subtitle: string;
  category: 'ai' | 'security' | 'corporate';
  description: string;
  logo_path?: string;
  certificate_link?: string;
  certificate_file_url?: string;
  certificate_file_type?: 'image' | 'pdf';
  certificate_file_name?: string;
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
  coverImageUrl?: string;
  badge?: string;
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface GreetingConfig {
  title: string;
  logo_name: string;
  nickname: string;
  subTitle: string;
  roleAlternative: string;
  location: string;
  phone: string;
  email: string;
  heroSummary: string;
  summary: string;
  resumeLink: string;
  resumeDownloadUrl: string;
  portfolio_repository: string;
  githubProfile: string;
}

export interface SocialLinksConfig {
  github: string;
  linkedin: string;
  gmail: string;
  phone: string;
  phoneDisplay: string;
}

export interface ContactConfig {
  title: string;
  subtitle: string;
  ctaHeading: string;
  ctaSubtext: string;
  location: string;
  email: string;
  phone: string;
  phoneHref: string;
  github: string;
  linkedin: string;
}

export interface SiteContent {
  media?: MediaConfig;
  themeColors?: ThemeColorsConfig;
  extraContactLinks?: ExtraContactLink[];
  greeting: GreetingConfig;
  socialMediaLinks: SocialLinksConfig;
  competenciesStrip: string[];
  groupedSkills: SkillCategory[];
  degrees: Degree[];
  certifications: Certification[];
  leadership: LeadershipItem[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  contactConfig: ContactConfig;
  resumeStyle: ResumeStyle;
  resumeData: ResumeData;
}

export const siteContent = rawContent as SiteContent;

export const settings = {
  isSplash: false,
  useCustomCursor: false,
  googleTrackingId: '',
};

export const DEFAULT_THEME_COLORS: ThemeColorsConfig = {
  darkBg: '#070a11',
  darkSurface: '#111724',
  darkAccent: '#bbf36b',
  darkAccent2: '#5eead4',
  lightBg: '#f3f6fc',
  lightSurface: '#ffffff',
  lightAccent: '#bbf36b',
  lightAccent2: '#0d9488',
};

export const greeting: GreetingConfig = siteContent.greeting;
export const mediaConfig: MediaConfig = siteContent.media || {};
export const themeColorsConfig: ThemeColorsConfig = {
  ...DEFAULT_THEME_COLORS,
  ...(siteContent.themeColors || {}),
};
export const extraContactLinks: ExtraContactLink[] = siteContent.extraContactLinks || [];
export const socialMediaLinks: SocialLinksConfig = siteContent.socialMediaLinks;
export const competenciesStrip: string[] = siteContent.competenciesStrip;
export const groupedSkills: SkillCategory[] = siteContent.groupedSkills;

export const degrees = {
  degrees: siteContent.degrees,
};

export const certifications = {
  certifications: siteContent.certifications,
};

export const leadership: LeadershipItem[] = siteContent.leadership;

export const experiences = {
  sections: [
    {
      title: 'Work Experience & Internships',
      experiences: siteContent.experiences,
    },
  ],
};

export const projects = {
  data: siteContent.projects,
};

export const contactConfig: ContactConfig = siteContent.contactConfig;
