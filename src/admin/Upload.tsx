import { useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { siteUrl } from '../lib/backend'
import { ACCEPTED, ACCEPT_ATTR, MAX_VIDEO_MB, isVideoFile, uploadImages } from '../lib/admin'
import { CATEGORIES } from '../content/categories'
import { Btn, Card, CategorySelect, Field, Input, PageTitle, SlotSelect, Textarea, errMsg, useCategoryOptions, useUI } from './kit'

interface Queued {
  key: string
  file: File
  preview: string
  title: string
  description: string
  w?: number
  h?: number
}

export default function UploadManager() {
  const [params] = useSearchParams()
  const { data, reload } = usePortfolio()
  const { toast } = useUI()
  const [category, setCategory] = useState(params.get('category') || 'achievements')
  const [slot, setSlot] = useState<string | null>(params.get('slot'))
  const [optimize, setOptimize] = useState(true)
  const [queue, setQueue] = useState<Queued[]>([])
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState<null | { done: number; total: number }>(null)
  const input = useRef<HTMLInputElement>(null)
  const opts = useCategoryOptions()

  useEffect(() => () => queue.forEach((q) => URL.revokeObjectURL(q.preview)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const add = (files: FileList | File[]) => {
    const list = Array.from(files)
    const okType = (f: File) => ACCEPTED.includes(f.type) || isVideoFile(f)
    const tooBig = (f: File) => isVideoFile(f) && f.size > MAX_VIDEO_MB * 1024 * 1024
    const bad = list.filter((f) => !okType(f))
    if (bad.length) toast(`Skipped ${bad.length} file(s): use JPG, PNG, WebP images or MP4, MOV, WebM videos.`, 'err')
    const big = list.filter((f) => okType(f) && tooBig(f))
    if (big.length) toast(`Skipped ${big.length} video(s) over ${MAX_VIDEO_MB} MB — export a smaller MP4 (e.g. 1080p) and try again.`, 'err')
    const ok = list.filter((f) => okType(f) && !tooBig(f))
    const items = ok.map((f) => ({
      key: f.name + f.size + Math.random(),
      file: f,
      preview: URL.createObjectURL(f),
      title: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
      description: '',
    }))
    setQueue((q) => [...q, ...items])
  }

  const patch = (key: string, p: Partial<Queued>) => setQueue((q) => q.map((x) => (x.key === key ? { ...x, ...p } : x)))
  const remove = (key: string) =>
    setQueue((q) => {
      const it = q.find((x) => x.key === key)
      if (it) URL.revokeObjectURL(it.preview)
      return q.filter((x) => x.key !== key)
    })

  const publish = async () => {
    if (!queue.length) return
    setBusy({ done: 0, total: queue.length })
    try {
      await uploadImages(data, queue, category, slot, optimize, (done, total) => setBusy({ done, total }))
      await reload()
      toast(`${queue.length} image(s) published to the website.`)
      queue.forEach((q) => URL.revokeObjectURL(q.preview))
      setQueue([])
    } catch (e) {
      toast('Upload failed: ' + errMsg(e), 'err')
    } finally {
      setBusy(null)
    }
  }

  const cat = CATEGORIES.find((c) => c.id === category)
  const pagePath = cat ? (cat.page === 'home' ? '/' : `/${cat.page}`) : `/projects/${category}`
  const slotDef = cat?.slots?.find((s) => s.key === slot)
  const hasSlots = (opts.find((o) => o.id === category)?.slots.length ?? 0) > 0

  return (
    <div>
      <PageTitle title="Upload manager" sub="Add photos and design work. They appear automatically in the matching website section, keeping their aspect ratio, layout and animations." />
      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <Card className="h-fit space-y-4 xl:sticky xl:top-6">
          <Field label="Category / section">
            <CategorySelect
              value={category}
              onChange={(v) => {
                setCategory(v)
                setSlot(null)
              }}
            />
          </Field>
          {hasSlots && (
            <Field label="Position" hint={slotDef?.single ? 'Single position — the newest image here replaces the current one on the site.' : undefined}>
              <SlotSelect category={category} value={slot} onChange={setSlot} />
            </Field>
          )}
          {cat?.hint && <p className="rounded-lg bg-white/5 p-3 text-xs text-white/60">{cat.hint}</p>}
          <label className="flex items-start gap-3 text-sm text-white/80">
            <input type="checkbox" checked={optimize} onChange={(e) => setOptimize(e.target.checked)} className="mt-1 accent-[#ED252B]" />
            <span>
              Optimize for web <span className="text-white/45">(resize to max 2400px and convert to WebP — transparent PNG backgrounds are preserved)</span>
            </span>
          </label>
          <Btn className="w-full" disabled={!queue.length || !!busy} onClick={publish}>
            <UploadCloud size={16} />
            {busy ? `Uploading ${busy.done}/${busy.total}…` : `Publish ${queue.length || ''} file${queue.length === 1 ? '' : 's'}`}
          </Btn>
          {busy && (
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-brand transition-all" style={{ width: `${(busy.done / busy.total) * 100}%` }} />
            </div>
          )}
          <Link to={`/admin/library?category=${category}`} className="block text-center text-xs text-white/50 hover:text-white">
            View images already in this category →
          </Link>
          <a href={siteUrl(pagePath)} target="_blank" rel="noreferrer" className="block text-center text-xs text-white/50 hover:text-white">
            View this page on the website ↗
          </a>
        </Card>

        <div className="space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDrag(true)
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDrag(false)
              add(e.dataTransfer.files)
            }}
            onClick={() => input.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-14 text-center transition ${
              drag ? 'border-brand bg-brand/10' : 'border-white/15 bg-white/[0.02] hover:border-white/30'
            }`}
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-white">
              <ImagePlus size={24} />
            </span>
            <p className="font-display text-2xl uppercase">Drop images here</p>
            <p className="text-sm text-white/50">or click to choose from your computer · JPG, PNG, WebP images · MP4, MOV, WebM videos (max 50 MB) · multiple files allowed</p>
            <input ref={input} type="file" accept={ACCEPT_ATTR} multiple hidden onChange={(e) => e.target.files && add(e.target.files)} />
          </div>

          {queue.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {queue.map((q) => (
                <Card key={q.key} className="!p-3">
                  <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-[repeating-conic-gradient(#222_0_25%,#1a1a1a_0_50%)] bg-[length:18px_18px]">
                    {isVideoFile(q.file) ? (
                      <video
                        src={q.preview}
                        muted
                        controls
                        playsInline
                        className="max-h-full max-w-full"
                        onLoadedMetadata={(e) => patch(q.key, { w: e.currentTarget.videoWidth, h: e.currentTarget.videoHeight })}
                      />
                    ) : (
                      <img
                        src={q.preview}
                        alt=""
                        className="max-h-full max-w-full object-contain"
                        onLoad={(e) => patch(q.key, { w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                      />
                    )}
                    <button onClick={() => remove(q.key)} className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-brand" aria-label="Remove from queue">
                      <Trash2 size={14} />
                    </button>
                    <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[10px] text-white/80">
                      {(q.file.type.split('/')[1] || 'file').replace('quicktime', 'mov').toUpperCase()} · {(q.file.size / 1024 / 1024).toFixed(1)} MB{q.w ? ` · ${q.w}×${q.h}` : ''}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <Input placeholder="Title / caption" value={q.title} onChange={(e) => patch(q.key, { title: e.target.value })} aria-label="Title" />
                    <Textarea placeholder="Description (optional)" className="!min-h-[60px]" value={q.description} onChange={(e) => patch(q.key, { description: e.target.value })} aria-label="Description" />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
