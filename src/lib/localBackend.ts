/**
 * Demo backend used when Supabase is not configured yet.
 * Everything is stored in this browser only (IndexedDB) so the admin
 * dashboard can be tried end-to-end before connecting Supabase.
 */
import type { Backend, ContactMessage, StoredData } from './backend'
import type { ImageRecord, Project } from './types'

const DB_NAME = 'jenjeav-demo'
const STORES = ['images', 'projects', 'content', 'files', 'messages'] as const
type Store = (typeof STORES)[number]

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2)
    req.onupgradeneeded = () => {
      const db = req.result
      for (const s of STORES) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

let dbp: Promise<IDBDatabase> | null = null
const db = () => (dbp ??= openDb())

async function tx<T>(store: Store, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const d = await db()
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode)
    const s = t.objectStore(store)
    const r = fn(s)
    t.oncomplete = () => resolve(r ? (r.result as T) : undefined)
    t.onerror = () => reject(t.error)
    t.onabort = () => reject(t.error)
  })
}

const getAll = <T,>(store: Store) => tx<T[]>(store, 'readonly', (s) => s.getAll() as IDBRequest<T[]>).then((r) => r ?? [])
const get = <T,>(store: Store, key: string) => tx<T>(store, 'readonly', (s) => s.get(key) as IDBRequest<T>)

const objectUrls = new Map<string, string>()

async function fileUrl(path: string): Promise<string> {
  const cached = objectUrls.get(path)
  if (cached) return cached
  const blob = await get<Blob>('files', path)
  if (!blob) return ''
  const u = URL.createObjectURL(blob)
  objectUrls.set(path, u)
  return u
}

const SESSION_KEY = 'jenjeav-demo-session'
const listeners = new Set<() => void>()

export function createLocalBackend(): Backend {
  return {
    kind: 'local',

    async load(): Promise<StoredData> {
      const [images, projects, text, settings] = await Promise.all([
        getAll<ImageRecord>('images'),
        getAll<Project>('projects'),
        get<StoredData['text']>('content', 'text'),
        get<StoredData['settings']>('content', 'settings'),
      ])
      for (const im of images) {
        if (im.url.startsWith('idb:')) im.url = await fileUrl(im.url.slice(4))
        if (im.video_url?.startsWith('idb:')) im.video_url = await fileUrl(im.video_url.slice(4))
      }
      for (const p of projects) if (p.cover_url?.startsWith('idb:')) p.cover_url = await fileUrl(p.cover_url.slice(4))
      images.sort((a, b) => a.sort_order - b.sort_order)
      projects.sort((a, b) => a.sort_order - b.sort_order)
      return { images, projects, text: text ?? null, settings: settings ?? null }
    },

    async currentUser() {
      return sessionStorage.getItem(SESSION_KEY) ? { id: 'demo', email: 'demo@local' } : null
    },
    async isAdmin() {
      return !!sessionStorage.getItem(SESSION_KEY)
    },
    async signIn() {
      sessionStorage.setItem(SESSION_KEY, '1')
      listeners.forEach((l) => l())
    },
    async signOut() {
      sessionStorage.removeItem(SESSION_KEY)
      listeners.forEach((l) => l())
    },
    onAuthChange(cb) {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },

    async uploadFile(file, name, folder) {
      const ext = (name.split('.').pop() || 'bin').toLowerCase()
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
      await tx('files', 'readwrite', (s) => s.put(file, path))
      return { url: await fileUrl(path), storage_path: path }
    },
    async deleteFile(path) {
      await tx('files', 'readwrite', (s) => s.delete(path))
      const u = objectUrls.get(path)
      if (u) URL.revokeObjectURL(u)
      objectUrls.delete(path)
    },

    async upsertImages(rows) {
      await tx('images', 'readwrite', (s) => {
        for (const r of rows) {
          const url = r.storage_path && r.url.startsWith('blob:') ? 'idb:' + r.storage_path : r.url
          const video_url = r.video_path && r.video_url?.startsWith('blob:') ? 'idb:' + r.video_path : r.video_url
          s.put({ ...r, url, video_url }, r.id)
        }
      })
    },
    async deleteImages(ids) {
      await tx('images', 'readwrite', (s) => ids.forEach((id) => s.delete(id)))
    },
    async upsertProject(p) {
      let cover = p.cover_url
      if (cover?.startsWith('blob:')) {
        for (const [path, u] of objectUrls) if (u === cover) cover = 'idb:' + path
      }
      await tx('projects', 'readwrite', (s) => s.put({ ...p, cover_url: cover }, p.id))
    },
    async deleteProject(id) {
      await tx('projects', 'readwrite', (s) => s.delete(id))
    },
    async sendMessage(m) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
      await tx('messages', 'readwrite', (s) => s.put({ ...m, id, created_at: new Date().toISOString() }, id))
    },
    async listMessages() {
      const all = await getAll<ContactMessage>('messages')
      return all.sort((a, b) => b.created_at.localeCompare(a.created_at))
    },
    async deleteMessage(id) {
      await tx('messages', 'readwrite', (s) => s.delete(id))
    },
    async setContent(key, value) {
      await tx('content', 'readwrite', (s) => s.put(value, key))
    },
  }
}

export async function resetLocalDemo() {
  const d = await db()
  d.close()
  dbp = null
  await new Promise<void>((res) => {
    const r = indexedDB.deleteDatabase(DB_NAME)
    r.onsuccess = r.onerror = r.onblocked = () => res()
  })
}
