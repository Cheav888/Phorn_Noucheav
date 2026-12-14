import type { ImageRecord, Project, SiteSettings, TextContent } from './types'

export interface StoredData {
  images: ImageRecord[]
  projects: Project[]
  text: Partial<TextContent> | null
  settings: Partial<SiteSettings> | null
}

export interface AdminUser {
  id: string
  email: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  created_at: string
}
export type NewMessage = Pick<ContactMessage, 'name' | 'email' | 'subject' | 'message'>

export interface Backend {
  kind: 'supabase' | 'local'
  load(): Promise<StoredData>
  // auth
  currentUser(): Promise<AdminUser | null>
  isAdmin(): Promise<boolean>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  onAuthChange(cb: () => void): () => void
  // files
  uploadFile(file: Blob, name: string, folder: string): Promise<{ url: string; storage_path: string }>
  deleteFile(storage_path: string): Promise<void>
  // rows
  upsertImages(rows: ImageRecord[]): Promise<void>
  deleteImages(ids: string[]): Promise<void>
  upsertProject(p: Project): Promise<void>
  deleteProject(id: string): Promise<void>
  setContent(key: 'text' | 'settings', value: unknown): Promise<void>
  // contact form
  sendMessage(m: NewMessage): Promise<void>
  listMessages(): Promise<ContactMessage[]>
  deleteMessage(id: string): Promise<void>
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Resolve stored URLs: `asset:` → bundled file in /public, `idb:` handled by local backend */
export function resolveUrl(u: string | null | undefined): string {
  if (!u) return ''
  if (u.startsWith('asset:')) return `${BASE}/${u.slice(6)}`
  return u
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

/** URL of a page of the public website (e.g. "/projects/movia"). Works with Browser & Hash routers. */
export function siteUrl(path = '/'): string {
  const clean = path.startsWith('/') ? path : '/' + path
  if (import.meta.env.VITE_ROUTER === 'hash') return window.location.pathname + '#' + clean
  return import.meta.env.BASE_URL.replace(/\/$/, '') + clean
}
