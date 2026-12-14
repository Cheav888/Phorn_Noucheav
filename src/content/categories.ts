export interface SlotDef {
  key: string
  label: string
  /** single image position (newest image wins) vs. a group of images */
  single?: boolean
}

export interface CategoryDef {
  id: string
  label: string
  /** page where this category is displayed */
  page: string
  slots?: SlotDef[]
  hint?: string
}

/** Upload categories used by the website. Project galleries use the project's URL id (e.g. "movia"). */
export const CATEGORIES: CategoryDef[] = [
  {
    id: 'portraits',
    label: 'Personal Portraits',
    page: 'home',
    hint: 'Transparent PNG cut-outs look best.',
    slots: [
      { key: 'hero', label: 'Home — hero portrait', single: true },
      { key: 'experience', label: 'Experience — cover portrait', single: true },
      { key: 'contact', label: 'Contact — portrait', single: true },
    ],
  },
  { id: 'achievements', label: 'Selected Achievements', page: 'home', hint: 'Title = award, description = year. Four look best.' },
  {
    id: 'work',
    label: 'Work Experience',
    page: 'experience',
    hint: 'One or two images per job. Position = which job.',
    slots: [
      { key: 'qlinicos', label: 'QlinicOS' },
      { key: 'moringa', label: 'Moringa Healing Center' },
      { key: 'happyfarm', label: 'Happy Farm Mart' },
    ],
  },
  {
    id: 'volunteer',
    label: 'Volunteer & Community',
    page: 'experience',
    slots: [
      { key: 'nyd', label: 'National Youth Debate' },
      { key: 'francotech', label: 'FrancoTech 2026' },
      { key: 'dgf', label: 'Digital Government Forum' },
      { key: 'educationusa', label: 'EducationUSA Fair' },
      { key: 'heart2heart', label: 'HEART2HEART' },
    ],
  },
  {
    id: 'videos',
    label: 'Video Editing',
    page: 'experience',
    hint: 'Upload MP4, WebM or MOV (max 50 MB). A thumbnail is taken from the video automatically; replace it with an image any time. The first video is shown large.',
  },
]

export const PROJECT_SLOTS: SlotDef[] = [
  { key: 'cover', label: 'Cover image', single: true },
  { key: 'process', label: 'Design process strip' },
]

const ARCHIVE_LABELS: Record<string, string> = {
  portraits: 'Portraits',
  achievements: 'Achievements',
  experience: 'Experience & events',
  social: 'Social media',
  branding: 'Branding',
  graphic: 'Graphic design',
  uiux: 'UI/UX',
  projects: 'Project photos',
  photography: 'Photography',
}

export const isArchive = (id: string) => id.startsWith('archive-')

export function categoryLabel(id: string, projects?: { slug: string; name: string }[]): string {
  const c = CATEGORIES.find((x) => x.id === id)
  if (c) return c.label
  const p = projects?.find((x) => x.slug === id)
  if (p) return `Project · ${p.name}`
  if (isArchive(id)) return `Archive · ${ARCHIVE_LABELS[id.slice(8)] ?? id.slice(8)}`
  return `Unused · ${id}`
}
