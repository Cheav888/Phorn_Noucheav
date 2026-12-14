export interface ImageRecord {
  id: string
  /** Category id (see content/categories.ts) or a project slug */
  category: string
  /** Optional named position inside a section (e.g. "hero" in Personal Portraits, "cover" in a project) */
  slot: string | null
  title: string
  description: string
  /** Public URL (Supabase Storage URL, bundled asset: path, or local blob URL) */
  url: string
  /** Storage object path when the file lives in Supabase Storage / local demo storage */
  storage_path: string | null
  width: number
  height: number
  /** true if the image has transparency (cutouts, mockups) – rendered without a frame */
  alpha: boolean
  /** For videos: the playable file. `url` is then the poster frame. */
  video_url?: string | null
  /** Storage path of the video file (uploaded videos only) */
  video_path?: string | null
  /** Kept in the library but not shown on the public website */
  hidden?: boolean
  sort_order: number
  created_at?: string
}

export type ProjectLayout = 'energyflow' | 'movia' | 'khloem' | 'greenlink' | 'corefy' | 'generic'

export interface Project {
  id: string
  slug: string
  name: string
  /** Small word shown with the title, e.g. "START UP" / "WORKSHOP" */
  kicker: string
  /** Category shown on the card, e.g. "EV Charging Platform & Sustainable Mobility" */
  category: string
  /** newline separated gallery filters (see PROJECT_FILTERS) */
  tags: string
  /** One or two sentences for the project card */
  summary: string
  /** Project overview (detail view) */
  description: string
  role: string
  /** newline separated list — "My responsibilities" */
  responsibilities: string
  /** newline separated list — "Design process / contributions" */
  process: string
  /** e.g. "Body Analysis, Workout, and Food" (shown as Main features) */
  features: string
  year: string
  details_label: string
  /** newline separated list — selected deliverables */
  details: string
  cover_url: string | null
  layout: ProjectLayout
  /** kept for compatibility with v1 data */
  kind: 'portfolio' | 'uiux'
  sort_order: number
  published: boolean
}

export type TextContent = Record<string, Record<string, string>>

export interface SiteSettings {
  hidden_sections: string[]
  seeded: boolean
  /** content/layout version of the stored library (2 = four-section redesign) */
  version?: number
  /** the video-editing examples have been added to the stored library */
  videos_seeded?: boolean
}

export interface PortfolioData {
  images: ImageRecord[]
  projects: Project[]
  text: TextContent
  settings: SiteSettings
}
