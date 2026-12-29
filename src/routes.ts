export type PageRoute =
  | 'home'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'resume'
  | 'about'
  | 'contact';

export const ROUTE_PATHS: Record<PageRoute, string> = {
  home: '#/',
  projects: '#/projects',
  experience: '#/experience',
  certifications: '#/certifications',
  resume: '#/resume',
  about: '#/about',
  contact: '#/contact',
};

export function parseHashRoute(hash: string): PageRoute {
  const cleaned = hash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  switch (cleaned) {
    case 'projects':
    case 'work':
      return 'projects';
    case 'experience':
    case 'education':
      return 'experience';
    case 'certifications':
    case 'certificates':
    case 'certs':
      return 'certifications';
    case 'resume':
    case 'cv':
      return 'resume';
    case 'about':
    case 'skills':
      return 'about';
    case 'contact':
      return 'contact';
    default:
      return 'home';
  }
}
