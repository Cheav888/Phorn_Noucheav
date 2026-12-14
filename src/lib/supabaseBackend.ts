import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Backend, ContactMessage, StoredData } from './backend'
import type { ImageRecord, Project } from './types'

export const BUCKET = 'portfolio'

export function createSupabaseBackend(url: string, anonKey: string): Backend {
  const sb: SupabaseClient = createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  })

  const check = (error: { message: string } | null) => {
    if (error) throw new Error(error.message)
  }

  return {
    kind: 'supabase',

    async load(): Promise<StoredData> {
      const [imgs, projs, content] = await Promise.all([
        sb.from('images').select('*').order('sort_order', { ascending: true }),
        sb.from('projects').select('*').order('sort_order', { ascending: true }),
        sb.from('site_content').select('key,value'),
      ])
      check(imgs.error)
      check(projs.error)
      check(content.error)
      const kv = Object.fromEntries((content.data ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value]))
      return {
        images: (imgs.data ?? []) as ImageRecord[],
        projects: (projs.data ?? []) as Project[],
        text: (kv.text as StoredData['text']) ?? null,
        settings: (kv.settings as StoredData['settings']) ?? null,
      }
    },

    async currentUser() {
      const { data } = await sb.auth.getSession()
      const u = data.session?.user
      return u ? { id: u.id, email: u.email ?? '' } : null
    },

    async isAdmin() {
      const { data, error } = await sb.rpc('is_admin')
      if (error) return false
      return data === true
    },

    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      check(error)
    },

    async signOut() {
      await sb.auth.signOut()
    },

    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange(() => cb())
      return () => data.subscription.unsubscribe()
    },

    async uploadFile(file, name, folder) {
      const ext = (name.split('.').pop() || 'bin').toLowerCase()
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
      const { error } = await sb.storage.from(BUCKET).upload(path, file, {
        cacheControl: '31536000',
        upsert: false,
        contentType: file.type || undefined,
      })
      check(error)
      const { data } = sb.storage.from(BUCKET).getPublicUrl(path)
      return { url: data.publicUrl, storage_path: path }
    },

    async deleteFile(path) {
      const { error } = await sb.storage.from(BUCKET).remove([path])
      check(error)
    },

    async upsertImages(rows) {
      if (!rows.length) return
      const { error } = await sb.from('images').upsert(rows.map(({ created_at: _c, ...r }) => r))
      check(error)
    },

    async deleteImages(ids) {
      if (!ids.length) return
      const { error } = await sb.from('images').delete().in('id', ids)
      check(error)
    },

    async upsertProject(p: Project) {
      const { error } = await sb.from('projects').upsert(p)
      check(error)
    },

    async deleteProject(id) {
      const { error } = await sb.from('projects').delete().eq('id', id)
      check(error)
    },

    async sendMessage(m) {
      const { error } = await sb.from('messages').insert(m)
      check(error)
    },

    async listMessages() {
      const { data, error } = await sb.from('messages').select('*').order('created_at', { ascending: false })
      check(error)
      return (data ?? []) as ContactMessage[]
    },

    async deleteMessage(id) {
      const { error } = await sb.from('messages').delete().eq('id', id)
      check(error)
    },

    async setContent(key, value) {
      const { error } = await sb.from('site_content').upsert({ key, value, updated_at: new Date().toISOString() })
      check(error)
    },
  }
}
