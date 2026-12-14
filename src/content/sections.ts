/** Blocks of the four website pages. Each can be shown/hidden in /admin → Section manager. */
export interface SectionDef {
  id: string
  label: string
  page: 'Home' | 'Experience' | 'Projects' | 'Contact'
  path: string
  /** Text group in content editor */
  textKey?: string
  /** Upload categories shown in this block */
  categories: string[]
  slot?: string
}

export const PAGES = [
  { path: '/', label: 'Home' },
  { path: '/experience', label: 'Experience' },
  { path: '/projects', label: 'Projects' },
  { path: '/contact', label: 'Contact' },
] as const

export const SECTIONS: SectionDef[] = [
  { id: 'home-hero', label: 'Hero', page: 'Home', path: '/', textKey: 'home', categories: ['portraits'], slot: 'hero' },
  { id: 'home-skills', label: 'Skills & tools', page: 'Home', path: '/', textKey: 'home', categories: [] },
  { id: 'home-achievements', label: 'Selected achievements', page: 'Home', path: '/', textKey: 'home', categories: ['achievements'] },
  { id: 'home-projects', label: 'Featured projects preview', page: 'Home', path: '/', categories: [] },
  { id: 'home-experience', label: 'Experience preview', page: 'Home', path: '/', textKey: 'experience', categories: [] },
  { id: 'experience-work', label: 'Work experience timeline', page: 'Experience', path: '/experience', textKey: 'experience', categories: ['work'] },
  { id: 'experience-video', label: 'Video editing showcase', page: 'Experience', path: '/experience', textKey: 'experience', categories: ['videos'] },
  { id: 'experience-volunteer', label: 'Volunteer & community', page: 'Experience', path: '/experience', textKey: 'experience', categories: ['volunteer'] },
  { id: 'experience-education', label: 'Education', page: 'Experience', path: '/experience', textKey: 'experience', categories: [] },
  { id: 'experience-workflow', label: 'How I work', page: 'Experience', path: '/experience', textKey: 'experience', categories: [] },
  { id: 'projects-grid', label: 'Project gallery & filters', page: 'Projects', path: '/projects', textKey: 'projects', categories: [] },
  { id: 'contact-main', label: 'Contact details & portrait', page: 'Contact', path: '/contact', textKey: 'contact', categories: ['portraits'], slot: 'contact' },
  { id: 'contact-form', label: 'Contact form', page: 'Contact', path: '/contact', textKey: 'contact', categories: [] },
]
