import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Backend } from './backend'
import { createSupabaseBackend } from './supabaseBackend'
import { createLocalBackend } from './localBackend'
import type { ImageRecord, PortfolioData, Project, SiteSettings, TextContent } from './types'
import { DEFAULT_TEXT } from '../content/text'
import { DEFAULT_IMAGES, DEFAULT_PROJECTS } from '../content/defaults'

const SB_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const backend: Backend = SB_URL && SB_KEY ? createSupabaseBackend(SB_URL, SB_KEY) : createLocalBackend()

export const CONTENT_VERSION = 2
const DEFAULT_SETTINGS: SiteSettings = { hidden_sections: [], seeded: false }

const LIVE_CATEGORIES = new Set(['portraits', 'achievements', 'work', 'volunteer', 'videos', ...DEFAULT_PROJECTS.map((p) => p.slug)])
const isLive = (c: string) => LIVE_CATEGORIES.has(c)
const normImage = (im: ImageRecord): ImageRecord => ({ ...im, hidden: !!im.hidden })
export const normProject = (p: Project): Project => ({
  ...p,
  tags: p.tags ?? '',
  summary: p.summary ?? '',
  responsibilities: p.responsibilities ?? '',
  process: p.process ?? '',
  features: p.features ?? '',
})

function mergeText(stored: Partial<TextContent> | null): TextContent {
  const out: TextContent = {}
  for (const [k, v] of Object.entries(DEFAULT_TEXT)) out[k] = { ...v, ...(stored?.[k] ?? {}) }
  return out
}

interface Ctx {
  data: PortfolioData
  loading: boolean
  error: string | null
  backendKind: Backend['kind']
  isAdmin: boolean
  userEmail: string | null
  reload: () => Promise<void>
  /** visible images (hidden ones excluded unless includeHidden) */
  imagesFor: (category: string, slot?: string | null, includeHidden?: boolean) => ImageRecord[]
  single: (category: string, slot: string) => ImageRecord | undefined
  t: (section: string, field: string) => string
  isHidden: (section: string) => boolean
  project: (slug: string) => Project | undefined
}

const PortfolioCtx = createContext<Ctx | null>(null)

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>({
    images: DEFAULT_IMAGES,
    projects: DEFAULT_PROJECTS,
    text: mergeText(null),
    settings: DEFAULT_SETTINGS,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      const stored = await backend.load()
      const settings = { ...DEFAULT_SETTINGS, ...(stored.settings ?? {}) }
      let images: ImageRecord[]
      let projects: Project[]
      if (settings.seeded && (settings.version ?? 1) >= CONTENT_VERSION) {
        images = stored.images.map(normImage)
        projects = stored.projects.map(normProject)
        if (!settings.videos_seeded) {
          // libraries created before the video showcase: show the bundled videos until the admin stores them
          const ids = new Set(images.map((i) => i.id))
          images = [...images, ...DEFAULT_IMAGES.filter((i) => i.video_url && !ids.has(i.id)).map((i) => ({ ...i, sort_order: i.sort_order + 20000 }))]
        }
      } else {
        // Not yet imported (or a v1 library awaiting upgrade): show the curated defaults
        // plus the owner's own uploads; v1 seed rows are replaced by the v2 selection.
        const own = stored.images.filter((im) => !im.id.startsWith('seed-'))
        images = [...DEFAULT_IMAGES, ...own.map((im) => normImage({ ...im, hidden: im.hidden ?? !isLive(im.category), sort_order: im.sort_order + 10000 }))]
        const defaults = new Set(DEFAULT_PROJECTS.map((p) => p.slug))
        projects = [...DEFAULT_PROJECTS, ...stored.projects.filter((p) => !defaults.has(p.slug)).map(normProject)]
      }
      images = [...images].sort((a, b) => a.sort_order - b.sort_order)
      projects = [...projects].sort((a, b) => a.sort_order - b.sort_order)
      setData({ images, projects, text: mergeText(stored.text), settings })
      setError(null)
    } catch (e) {
      console.warn('[portfolio] using bundled content:', e)
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshAuth = useCallback(async () => {
    const u = await backend.currentUser()
    setUserEmail(u?.email ?? null)
    setIsAdmin(u ? await backend.isAdmin() : false)
  }, [])

  useEffect(() => {
    reload()
    refreshAuth()
    return backend.onAuthChange(() => {
      refreshAuth()
    })
  }, [reload, refreshAuth])

  const value = useMemo<Ctx>(() => {
    const byCat = new Map<string, ImageRecord[]>()
    for (const im of data.images) {
      const arr = byCat.get(im.category) ?? []
      arr.push(im)
      byCat.set(im.category, arr)
    }
    return {
      data,
      loading,
      error,
      backendKind: backend.kind,
      isAdmin,
      userEmail,
      reload,
      imagesFor: (category, slot, includeHidden) => {
        const arr = (byCat.get(category) ?? []).filter((i) => includeHidden || !i.hidden)
        return slot === undefined ? arr : arr.filter((i) => (i.slot ?? null) === slot)
      },
      single: (category, slot) => {
        const arr = (byCat.get(category) ?? []).filter((i) => i.slot === slot && !i.hidden)
        // the most recently ordered image wins so a fresh upload replaces the old one
        return arr[arr.length - 1]
      },
      t: (section, field) => data.text[section]?.[field] ?? '',
      isHidden: (section) => data.settings.hidden_sections.includes(section),
      project: (slug) => data.projects.find((p) => p.slug === slug && p.published),
    }
  }, [data, loading, error, isAdmin, userEmail, reload])

  return <PortfolioCtx.Provider value={value}>{children}</PortfolioCtx.Provider>
}

export function usePortfolio() {
  const c = useContext(PortfolioCtx)
  if (!c) throw new Error('usePortfolio outside provider')
  return c
}
