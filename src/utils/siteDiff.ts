import { DEFAULT_THEME_COLORS, type SiteContent } from '../portfolio';

export interface DiffEntry {
  id: string;
  section: string;
  label: string;
  kind: 'added' | 'removed' | 'modified';
  before?: string;
  after?: string;
}

function short(val: unknown): string {
  if (val === undefined || val === null || val === '') return '(empty)';
  const str = typeof val === 'string' ? val : JSON.stringify(val);
  return str.length > 72 ? `${str.slice(0, 69)}...` : str;
}

function pushIfChanged(
  out: DiffEntry[],
  section: string,
  label: string,
  a: unknown,
  b: unknown
) {
  if (JSON.stringify(a ?? '') !== JSON.stringify(b ?? '')) {
    out.push({
      id: `${section}:${label}:${out.length}`,
      section,
      label,
      kind: 'modified',
      before: short(a),
      after: short(b),
    });
  }
}

export function computeSiteDiff(live: SiteContent, draft: SiteContent): DiffEntry[] {
  const out: DiffEntry[] = [];

  // Theme colors
  const lt = { ...DEFAULT_THEME_COLORS, ...(live.themeColors || {}) };
  const dt = { ...DEFAULT_THEME_COLORS, ...(draft.themeColors || {}) };
  (Object.keys(DEFAULT_THEME_COLORS) as (keyof typeof DEFAULT_THEME_COLORS)[]).forEach((k) => {
    pushIfChanged(out, 'Theme Colors', k, lt[k], dt[k]);
  });

  // Media & Logos
  const lm = live.media || {};
  const dm = draft.media || {};
  pushIfChanged(out, 'Logos & Media', 'Navbar Logo', lm.navbarLogoUrl, dm.navbarLogoUrl);
  pushIfChanged(out, 'Logos & Media', 'Favicon', lm.faviconUrl, dm.faviconUrl);
  pushIfChanged(out, 'Logos & Media', 'Hero Avatar', lm.heroAvatarUrl, dm.heroAvatarUrl);
  pushIfChanged(out, 'Logos & Media', 'Hero Background', lm.heroBgImageUrl, dm.heroBgImageUrl);

  // Greeting / Identity
  pushIfChanged(out, 'Home & Contact', 'Full Name', live.greeting.title, draft.greeting.title);
  pushIfChanged(out, 'Home & Contact', 'Nickname', live.greeting.nickname, draft.greeting.nickname);
  pushIfChanged(out, 'Home & Contact', 'Navbar Logo Text', live.greeting.logo_name, draft.greeting.logo_name);
  pushIfChanged(out, 'Home & Contact', 'Headline', live.greeting.subTitle, draft.greeting.subTitle);
  pushIfChanged(out, 'Home & Contact', 'Hero Lead', live.greeting.heroSummary, draft.greeting.heroSummary);
  pushIfChanged(out, 'Home & Contact', 'Summary', live.greeting.summary, draft.greeting.summary);
  pushIfChanged(out, 'Home & Contact', 'Email', live.greeting.email, draft.greeting.email);
  pushIfChanged(out, 'Home & Contact', 'Phone', live.greeting.phone, draft.greeting.phone);
  pushIfChanged(out, 'Home & Contact', 'Location', live.greeting.location, draft.greeting.location);
  pushIfChanged(out, 'Home & Contact', 'GitHub URL', live.socialMediaLinks.github, draft.socialMediaLinks.github);
  pushIfChanged(out, 'Home & Contact', 'LinkedIn URL', live.socialMediaLinks.linkedin, draft.socialMediaLinks.linkedin);
  pushIfChanged(out, 'Home & Contact', 'Contact Subtitle', live.contactConfig.subtitle, draft.contactConfig.subtitle);
  pushIfChanged(out, 'Home & Contact', 'Marquee Items', live.competenciesStrip, draft.competenciesStrip);

  // Extra contact links
  const lextra = live.extraContactLinks || [];
  const dextra = draft.extraContactLinks || [];
  if (JSON.stringify(lextra) !== JSON.stringify(dextra)) {
    const diffCount = dextra.length - lextra.length;
    out.push({
      id: `extra-links-${out.length}`,
      section: 'More Links',
      label:
        diffCount > 0
          ? `Added ${diffCount} extra contact link(s)`
          : diffCount < 0
          ? `Removed ${Math.abs(diffCount)} extra contact link(s)`
          : 'Updated extra contact links',
      kind: diffCount > 0 ? 'added' : diffCount < 0 ? 'removed' : 'modified',
      before: `${lextra.length} links`,
      after: `${dextra.length} links`,
    });
  }

  // Projects
  const lProjMap = new Map(live.projects.map((p) => [p.id, p]));
  const dProjMap = new Map(draft.projects.map((p) => [p.id, p]));
  draft.projects.forEach((dp) => {
    const lp = lProjMap.get(dp.id);
    if (!lp) {
      out.push({ id: `proj-add-${dp.id}`, section: 'Projects', label: `Added "${dp.name}"`, kind: 'added' });
    } else if (JSON.stringify(lp) !== JSON.stringify(dp)) {
      out.push({
        id: `proj-mod-${dp.id}`,
        section: 'Projects',
        label: `Modified "${dp.name}"`,
        kind: 'modified',
        before: lp.name !== dp.name ? lp.name : 'fields updated',
        after: lp.name !== dp.name ? dp.name : 'draft edited',
      });
    }
  });
  live.projects.forEach((lp) => {
    if (!dProjMap.has(lp.id)) {
      out.push({ id: `proj-rem-${lp.id}`, section: 'Projects', label: `Removed "${lp.name}"`, kind: 'removed' });
    }
  });

  // Experience & Education
  if (JSON.stringify(live.experiences) !== JSON.stringify(draft.experiences)) {
    out.push({
      id: 'exp-diff',
      section: 'Experience',
      label: 'Updated Work & Internships list',
      kind: draft.experiences.length > live.experiences.length ? 'added' : draft.experiences.length < live.experiences.length ? 'removed' : 'modified',
      before: `${live.experiences.length} entries`,
      after: `${draft.experiences.length} entries`,
    });
  }
  if (JSON.stringify(live.degrees) !== JSON.stringify(draft.degrees)) {
    out.push({
      id: 'edu-diff',
      section: 'Education',
      label: 'Updated Education entries',
      kind: draft.degrees.length > live.degrees.length ? 'added' : draft.degrees.length < live.degrees.length ? 'removed' : 'modified',
      before: `${live.degrees.length} entries`,
      after: `${draft.degrees.length} entries`,
    });
  }

  // Certifications
  const lCertMap = new Map(live.certifications.map((c) => [c.id, c]));
  const dCertMap = new Map(draft.certifications.map((c) => [c.id, c]));
  draft.certifications.forEach((dc) => {
    const lc = lCertMap.get(dc.id);
    if (!lc) {
      out.push({ id: `cert-add-${dc.id}`, section: 'Certifications', label: `Added "${dc.title}"`, kind: 'added' });
    } else if (JSON.stringify(lc) !== JSON.stringify(dc)) {
      out.push({
        id: `cert-mod-${dc.id}`,
        section: 'Certifications',
        label: `Modified "${dc.title}"`,
        kind: 'modified',
        before: lc.certificate_file_url !== dc.certificate_file_url ? (lc.certificate_file_url ? 'previous file' : 'no file') : 'updated',
        after: lc.certificate_file_url !== dc.certificate_file_url ? (dc.certificate_file_url ? dc.certificate_file_type?.toUpperCase() || 'file attached' : 'removed file') : 'edited',
      });
    }
  });
  live.certifications.forEach((lc) => {
    if (!dCertMap.has(lc.id)) {
      out.push({ id: `cert-rem-${lc.id}`, section: 'Certifications', label: `Removed "${lc.title}"`, kind: 'removed' });
    }
  });

  // Skills & Leadership
  if (JSON.stringify(live.groupedSkills) !== JSON.stringify(draft.groupedSkills)) {
    out.push({
      id: 'skills-diff',
      section: 'Skills',
      label: 'Updated Technical Skills matrix',
      kind: 'modified',
      before: `${live.groupedSkills.length} categories`,
      after: `${draft.groupedSkills.length} categories`,
    });
  }
  if (JSON.stringify(live.leadership) !== JSON.stringify(draft.leadership)) {
    out.push({
      id: 'lead-diff',
      section: 'Leadership',
      label: 'Updated Leadership & Activities',
      kind: 'modified',
      before: `${live.leadership.length} items`,
      after: `${draft.leadership.length} items`,
    });
  }

  // Resume Style & Data
  pushIfChanged(out, 'Resume Studio', 'Template', live.resumeStyle.template, draft.resumeStyle.template);
  pushIfChanged(out, 'Resume Studio', 'Font', live.resumeStyle.font, draft.resumeStyle.font);
  pushIfChanged(out, 'Resume Studio', 'Accent Color', live.resumeStyle.accentColor, draft.resumeStyle.accentColor);
  pushIfChanged(out, 'Resume Studio', 'Font Size', live.resumeStyle.fontSizePt, draft.resumeStyle.fontSizePt);
  pushIfChanged(out, 'Resume Studio', 'Line Height', live.resumeStyle.lineHeight, draft.resumeStyle.lineHeight);
  pushIfChanged(out, 'Resume Studio', 'Margins (mm)', live.resumeStyle.marginMm, draft.resumeStyle.marginMm);
  pushIfChanged(out, 'Resume Studio', 'Section Order', live.resumeStyle.sectionOrder, draft.resumeStyle.sectionOrder);
  pushIfChanged(out, 'Resume Studio', 'Hidden Sections', live.resumeStyle.hiddenSections, draft.resumeStyle.hiddenSections);
  if (JSON.stringify(live.resumeData) !== JSON.stringify(draft.resumeData)) {
    out.push({
      id: 'resume-data-diff',
      section: 'Resume Studio',
      label: 'Edited resume text / sections / PDF',
      kind: 'modified',
      before: 'live version',
      after: 'draft updated',
    });
  }

  return out;
}
