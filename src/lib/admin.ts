import { backend, CONTENT_VERSION } from './store'
import { uid } from './backend'
import type { ImageRecord, PortfolioData, Project, SiteSettings, TextContent } from './types'
import { DEFAULT_PROJECTS } from '../content/defaults'

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime']
export const ACCEPTED = [...IMAGE_TYPES, ...VIDEO_TYPES]
export const ACCEPT_ATTR = '.jpg,.jpeg,.png,.webp,.mp4,.webm,.mov,image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime'
export const MAX_VIDEO_MB = 50
export const isVideoFile = (f: File) => VIDEO_TYPES.includes(f.type) || /\.(mp4|webm|mov)$/i.test(f.name)
const MAX_EDGE = 2400

export interface Prepared {
  blob: Blob
  name: string
  width: number
  height: number
  alpha: boolean
}

/** Read dimensions + transparency; optionally downscale and convert to WebP (keeps alpha). */
export async function prepareImage(file: File, optimize: boolean): Promise<Prepared> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error(`${file.name}: only JPG, JPEG, PNG and WebP images are supported`)
  const bmp = await createImageBitmap(file)
  const { width, height } = bmp
  // transparency check on a small copy
  let alpha = false
  if (file.type !== 'image/jpeg') {
    const s = Math.min(1, 256 / Math.max(width, height))
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(width * s))
    c.height = Math.max(1, Math.round(height * s))
    const ctx = c.getContext('2d')!
    ctx.drawImage(bmp, 0, 0, c.width, c.height)
    const px = ctx.getImageData(0, 0, c.width, c.height).data
    // count clearly transparent pixels; ignore anti-aliased / rounded corners (<3%)
    let n = 0
    for (let i = 3; i < px.length; i += 4) if (px[i] < 250) n++
    alpha = n / (px.length / 4) > 0.03
  }
  if (!optimize) {
    bmp.close()
    return { blob: file, name: file.name, width, height, alpha }
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height))
  const w = Math.round(width * scale)
  const h = Math.round(height * scale)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/webp', 0.88))
  if (!blob || blob.type !== 'image/webp') {
    // browser cannot encode WebP → keep the original file
    return { blob: file, name: file.name, width, height, alpha }
  }
  return { blob, name: file.name.replace(/\.[^.]+$/, '') + '.webp', width: w, height: h, alpha }
}

/** Grab a poster frame (≈1 s in) from a video file, as WebP. */
export async function videoPoster(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const url = URL.createObjectURL(file)
  try {
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    v.src = url
    await new Promise<void>((res, rej) => {
      v.onloadedmetadata = () => res()
      v.onerror = () => rej(new Error(`${file.name}: this browser can’t read the video (try MP4/H.264)`))
    })
    v.currentTime = Math.min(1, (v.duration || 2) / 3)
    await new Promise<void>((res) => {
      v.onseeked = () => res()
      setTimeout(res, 4000)
    })
    const scale = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(v.videoWidth * scale)
    c.height = Math.round(v.videoHeight * scale)
    c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height)
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85))
    if (!blob) throw new Error('Could not create a thumbnail')
    return { blob, width: c.width, height: c.height }
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function uploadVideo(file: File, folder: string) {
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`${file.name} is larger than ${MAX_VIDEO_MB} MB — please export a smaller MP4.`)
  const poster = await videoPoster(file)
  const v = await backend.uploadFile(file, file.name, folder)
  const p = await backend.uploadFile(poster.blob, file.name.replace(/\.[^.]+$/, '') + '-poster.webp', folder)
  return { url: p.url, storage_path: p.storage_path, video_url: v.url, video_path: v.storage_path, width: poster.width, height: poster.height }
}

/**
 * Copy the curated defaults into the database once (and upgrade v1 libraries), so every image
 * can be edited, replaced, reordered, shown/hidden or deleted. Original files are never deleted.
 */
export async function ensureSeeded(data: PortfolioData) {
  if (data.settings.seeded && (data.settings.version ?? 1) >= CONTENT_VERSION) {
    if (data.settings.videos_seeded) return false
    // add the video-editing examples to an existing library (shown already via the store)
    await backend.upsertImages(data.images.filter((i) => i.video_url && !i.storage_path && i.id.startsWith('seed2-')))
    await saveSettings(data.settings, { videos_seeded: true })
    return true
  }
  if (data.settings.seeded) {
    // v1 → v2: replace the old 31-section seed rows (they only pointed at bundled files)
    const stored = await backend.load()
    const old = stored.images.filter((i) => i.id.startsWith('seed-') && !i.storage_path).map((i) => i.id)
    await backend.deleteImages(old)
  }
  const images = data.images.map((im, i) => ({ ...im, sort_order: i }))
  await backend.upsertImages(images)
  for (const p of data.projects) await backend.upsertProject(p)
  await saveSettings(data.settings, { seeded: true, version: CONTENT_VERSION, videos_seeded: true, hidden_sections: data.settings.seeded ? [] : data.settings.hidden_sections })
  return true
}

export async function saveSettings(current: SiteSettings, patch: Partial<SiteSettings>) {
  await backend.setContent('settings', { ...current, ...patch })
}

export async function saveText(text: TextContent) {
  await backend.setContent('text', text)
}

function nextOrder(data: PortfolioData) {
  return data.images.reduce((m, i) => Math.max(m, i.sort_order), 0) + 1
}

export interface UploadItem {
  file: File
  title: string
  description: string
}

export async function uploadImages(
  data: PortfolioData,
  items: UploadItem[],
  category: string,
  slot: string | null,
  optimize: boolean,
  onProgress?: (done: number, total: number) => void,
) {
  let order = nextOrder(data)
  const rows: ImageRecord[] = []
  let done = 0
  for (const it of items) {
    let media: { url: string; storage_path: string; width: number; height: number; alpha: boolean; video_url?: string; video_path?: string }
    if (isVideoFile(it.file)) {
      media = { ...(await uploadVideo(it.file, category)), alpha: false }
    } else {
      const prep = await prepareImage(it.file, optimize)
      media = { ...(await backend.uploadFile(prep.blob, prep.name, category)), width: prep.width, height: prep.height, alpha: prep.alpha }
    }
    rows.push({
      id: uid(),
      category,
      slot,
      title: it.title.trim(),
      description: it.description.trim(),
      ...media,
      hidden: false,
      sort_order: order++,
      created_at: new Date().toISOString(),
    })
    onProgress?.(++done, items.length)
  }
  await backend.upsertImages(rows)
  return rows
}

async function removeFileIfUnused(data: PortfolioData, path: string | null | undefined, exceptId?: string) {
  if (!path) return
  const used = data.images.some((i) => (i.storage_path === path || i.video_path === path) && i.id !== exceptId)
  if (!used) await backend.deleteFile(path).catch((e) => console.warn('delete file failed', e))
}

/**
 * Replace a file. A video replaces the video (and its thumbnail); an image replaces the
 * picture — for a video item that means a custom thumbnail, the video itself is kept.
 */
export async function replaceImage(data: PortfolioData, rec: ImageRecord, file: File, optimize: boolean) {
  let updated: ImageRecord
  if (isVideoFile(file)) {
    const v = await uploadVideo(file, rec.category)
    updated = { ...rec, ...v, alpha: false }
    await backend.upsertImages([updated])
    await removeFileIfUnused(data, rec.video_path, rec.id)
  } else {
    const prep = await prepareImage(file, optimize)
    const { url, storage_path } = await backend.uploadFile(prep.blob, prep.name, rec.category)
    updated = { ...rec, url, storage_path, width: prep.width, height: prep.height, alpha: prep.alpha }
    await backend.upsertImages([updated])
  }
  await removeFileIfUnused(data, rec.storage_path, rec.id)
  return updated
}

export async function deleteImages(data: PortfolioData, recs: ImageRecord[]) {
  await backend.deleteImages(recs.map((r) => r.id))
  const remaining = { ...data, images: data.images.filter((i) => !recs.some((r) => r.id === i.id)) }
  for (const r of recs) {
    await removeFileIfUnused(remaining, r.storage_path)
    await removeFileIfUnused(remaining, r.video_path)
  }
}

export async function updateImage(rec: ImageRecord) {
  await backend.upsertImages([rec])
}

/** Persist a new order for a list of images (keeps their existing order slots). */
export async function reorderImages(list: ImageRecord[]) {
  const slots = [...list.map((i) => i.sort_order)].sort((a, b) => a - b)
  // ensure unique ascending slots
  for (let i = 1; i < slots.length; i++) if (slots[i] <= slots[i - 1]) slots[i] = slots[i - 1] + 1
  const rows = list.map((im, i) => ({ ...im, sort_order: slots[i] }))
  await backend.upsertImages(rows)
}

export async function saveProject(p: Project) {
  await backend.upsertProject(p)
}

export async function deleteProject(data: PortfolioData, p: Project, withImages: boolean) {
  await backend.deleteProject(p.id)
  if (withImages) await deleteImages(data, data.images.filter((i) => i.category === p.slug))
}

export function newProject(sort: number): Project {
  return {
    id: uid(),
    slug: '',
    name: '',
    kicker: '',
    category: '',
    description: '',
    role: '',
    summary: '',
    tags: '',
    responsibilities: '',
    process: '',
    features: '',
    year: '',
    details_label: 'Key deliverables',
    details: '',
    cover_url: null,
    layout: 'generic',
    kind: 'portfolio',
    sort_order: sort,
    published: true,
  }
}

export const isDefaultProject = (slug: string) => DEFAULT_PROJECTS.some((p) => p.slug === slug)
