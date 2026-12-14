import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, GripVertical, Play, Pencil, Replace, Search, Trash2, X } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { resolveUrl, siteUrl } from '../lib/backend'
import { ACCEPT_ATTR, deleteImages, reorderImages, replaceImage, updateImage } from '../lib/admin'
import { CATEGORIES, categoryLabel } from '../content/categories'
import type { ImageRecord } from '../lib/types'
import { Btn, Card, CategorySelect, Field, Input, PageTitle, Select, SlotSelect, Textarea, errMsg, useCategoryOptions, useUI } from './kit'

export default function Library() {
  const { data, reload } = usePortfolio()
  const { toast, confirm } = useUI()
  const [params, setParams] = useSearchParams()
  const focus = params.get('focus')
  const focused = focus ? data.images.find((i) => i.id === focus) : undefined
  const [category, setCategory] = useState(params.get('category') ?? focused?.category ?? '')
  const [slot, setSlot] = useState<string>(params.get('slot') ?? '')
  const [q, setQ] = useState('')
  const [vis, setVis] = useState<'all' | 'shown' | 'hidden'>('all')
  const [editing, setEditing] = useState<ImageRecord | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [order, setOrder] = useState<ImageRecord[] | null>(null)
  const [busy, setBusy] = useState(false)
  const dragId = useRef<string | null>(null)
  const replaceInput = useRef<HTMLInputElement>(null)
  const replaceTarget = useRef<ImageRecord | null>(null)
  const opts = useCategoryOptions()
  const slots = opts.find((o) => o.id === category)?.slots ?? []

  useEffect(() => {
    if (focused) {
      setCategory(focused.category)
      setEditing(focused)
      setTimeout(() => document.getElementById('img-' + focused.id)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 200)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus])

  const list = useMemo(() => {
    let l = data.images
    if (category) l = l.filter((i) => i.category === category)
    if (category && slot) l = l.filter((i) => (slot === '__none' ? !i.slot : i.slot === slot))
    if (vis !== 'all') l = l.filter((i) => (vis === 'hidden' ? !!i.hidden : !i.hidden))
    if (q) {
      const s = q.toLowerCase()
      l = l.filter((i) => `${i.title} ${i.description} ${i.category} ${i.slot ?? ''}`.toLowerCase().includes(s))
    }
    return l
  }, [data.images, category, slot, q, vis])

  useEffect(() => setOrder(null), [list])
  const shown = order ?? list
  const canReorder = !!category && !q

  const persistOrder = async (next: ImageRecord[]) => {
    setOrder(next)
    try {
      await reorderImages(next)
      await reload()
      toast('Order saved — the website now shows images in this order.')
    } catch (e) {
      toast(errMsg(e), 'err')
      setOrder(null)
    }
  }

  const move = (idx: number, d: number) => {
    const next = [...shown]
    const j = idx + d
    if (j < 0 || j >= next.length) return
    ;[next[idx], next[j]] = [next[j], next[idx]]
    persistOrder(next)
  }

  const onDrop = (targetId: string) => {
    const from = shown.findIndex((i) => i.id === dragId.current)
    const to = shown.findIndex((i) => i.id === targetId)
    dragId.current = null
    if (from < 0 || to < 0 || from === to) return
    const next = [...shown]
    const [m] = next.splice(from, 1)
    next.splice(to, 0, m)
    persistOrder(next)
  }

  const doDelete = async (recs: ImageRecord[]) => {
    const ok = await confirm({
      title: recs.length > 1 ? `Delete ${recs.length} images?` : 'Delete image?',
      body: 'The image will be removed from the website and your storage. This cannot be undone.',
      action: 'Delete',
      danger: true,
    })
    if (!ok) return
    setBusy(true)
    try {
      await deleteImages(data, recs)
      await reload()
      setSelected(new Set())
      if (editing && recs.some((r) => r.id === editing.id)) setEditing(null)
      toast(recs.length > 1 ? `${recs.length} images deleted.` : 'Image deleted.')
    } catch (e) {
      toast(errMsg(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  const startReplace = (rec: ImageRecord) => {
    replaceTarget.current = rec
    replaceInput.current?.click()
  }
  const onReplaceFile = async (f: File | undefined) => {
    const rec = replaceTarget.current
    if (!f || !rec) return
    setBusy(true)
    try {
      const updated = await replaceImage(data, rec, f, true)
      await reload()
      if (editing?.id === rec.id) setEditing(updated)
      toast('Image replaced on the website.')
    } catch (e) {
      toast(errMsg(e), 'err')
    } finally {
      setBusy(false)
      if (replaceInput.current) replaceInput.current.value = ''
    }
  }

  const pageOf = (cat: string) => {
    const c = CATEGORIES.find((x) => x.id === cat)
    if (c) return c.page === 'home' ? '/' : `/${c.page}`
    return data.projects.some((p) => p.slug === cat) ? `/projects/${cat}` : '/'
  }
  const toggleHidden = async (im: ImageRecord) => {
    try {
      await updateImage({ ...im, hidden: !im.hidden })
      await reload()
      toast(im.hidden ? 'Image is now shown on the website.' : 'Image hidden from the website (kept in your library).')
    } catch (e) {
      toast(errMsg(e), 'err')
    }
  }

  return (
    <div>
      <PageTitle
        title="Media library"
        sub="All your images and videos — on the website and in the archive. Pick a category to drag-and-drop reorder. Hide removes an image from the website without deleting it."
        actions={
          <>
            {selected.size > 0 && (
              <Btn variant="danger" disabled={busy} onClick={() => doDelete(data.images.filter((i) => selected.has(i.id)))}>
                <Trash2 size={15} /> Delete {selected.size}
              </Btn>
            )}
            <Link to={`/admin/upload${category ? `?category=${category}${slot && slot !== '__none' ? `&slot=${slot}` : ''}` : ''}`}>
              <Btn>Upload</Btn>
            </Link>
          </>
        }
      />
      <input ref={replaceInput} type="file" accept={ACCEPT_ATTR} hidden onChange={(e) => onReplaceFile(e.target.files?.[0])} />

      <Card className="mb-5 grid gap-3 !p-4 md:grid-cols-[1.3fr_1fr_0.8fr_1fr]">
        <CategorySelect
          value={category}
          allowAll
          onChange={(v) => {
            setCategory(v)
            setSlot('')
            setParams({})
          }}
        />
        {slots.length > 0 ? (
          <Select value={slot} onChange={(e) => setSlot(e.target.value)} aria-label="Filter by position">
            <option value="">All positions</option>
            <option value="__none">General gallery</option>
            {slots.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </Select>
        ) : (
          <div className="hidden md:block" />
        )}
        <Select value={vis} onChange={(e) => setVis(e.target.value as typeof vis)} aria-label="Visibility">
          <option value="all">Shown &amp; hidden</option>
          <option value="shown">Shown on website</option>
          <option value="hidden">Hidden (archive)</option>
        </Select>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <Input className="!pl-9" placeholder="Search titles…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </Card>

      <div className="mb-3 flex items-center justify-between text-xs text-white/50">
        <span>
          {shown.length} image{shown.length === 1 ? '' : 's'}
          {canReorder ? ' · drag cards to reorder' : category ? '' : ' · choose a category to reorder'}
        </span>
        {category && (
          <a href={siteUrl(pageOf(category))} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white">
            View page <ExternalLink size={12} />
          </a>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {shown.map((im, idx) => (
            <div
              key={im.id}
              id={'img-' + im.id}
              draggable={canReorder}
              onDragStart={() => (dragId.current = im.id)}
              onDragOver={(e) => canReorder && e.preventDefault()}
              onDrop={() => canReorder && onDrop(im.id)}
              className={`group relative overflow-hidden rounded-xl border bg-[#161616] transition ${
                editing?.id === im.id ? 'border-brand' : 'border-white/[0.07] hover:border-white/20'
              }`}
            >
              <div className="relative flex aspect-square items-center justify-center bg-[repeating-conic-gradient(#202020_0_25%,#1a1a1a_0_50%)] bg-[length:16px_16px]">
                <img src={resolveUrl(im.url)} alt={im.title} loading="lazy" className="max-h-full max-w-full object-contain" />
                {im.video_url && (
                  <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-white">
                    <Play size={16} fill="currentColor" />
                  </span>
                )}
                <label className="absolute left-2 top-2 flex items-center rounded bg-black/70 p-1">
                  <input
                    type="checkbox"
                    aria-label="Select"
                    className="accent-[#ED252B]"
                    checked={selected.has(im.id)}
                    onChange={(e) => {
                      const s = new Set(selected)
                      if (e.target.checked) s.add(im.id)
                      else s.delete(im.id)
                      setSelected(s)
                    }}
                  />
                </label>
                {canReorder && (
                  <span className="absolute right-2 top-2 cursor-grab rounded bg-black/70 p-1 text-white/70" title="Drag to reorder">
                    <GripVertical size={14} />
                  </span>
                )}
                <span className="absolute bottom-2 left-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white/70">#{idx + 1}</span>
                {im.hidden && <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-medium text-white/80">Hidden</span>}
              </div>
              <div className="p-2.5">
                <p className="truncate text-sm">{im.title || <span className="text-white/35">Untitled</span>}</p>
                <p className="truncate text-[11px] text-white/45">
                  {categoryLabel(im.category, data.projects)}
                  {im.slot ? ` · ${im.slot}` : ''}
                </p>
                <div className="mt-2 flex items-center gap-1">
                  <IconBtn label={im.hidden ? 'Show on website' : 'Hide from website'} onClick={() => toggleHidden(im)}>
                    {im.hidden ? <EyeOff size={13} className="text-brand" /> : <Eye size={13} />}
                  </IconBtn>
                  <IconBtn label="Edit" onClick={() => setEditing(im)}>
                    <Pencil size={13} />
                  </IconBtn>
                  <IconBtn label="Replace" onClick={() => startReplace(im)}>
                    <Replace size={13} />
                  </IconBtn>
                  {canReorder && (
                    <>
                      <IconBtn label="Move earlier" onClick={() => move(idx, -1)}>
                        <ArrowUp size={13} />
                      </IconBtn>
                      <IconBtn label="Move later" onClick={() => move(idx, 1)}>
                        <ArrowDown size={13} />
                      </IconBtn>
                    </>
                  )}
                  <IconBtn label="Delete" danger onClick={() => doDelete([im])}>
                    <Trash2 size={13} />
                  </IconBtn>
                </div>
              </div>
            </div>
          ))}
          {!shown.length && (
            <Card className="col-span-full text-center text-sm text-white/50">
              No images here yet. <Link className="text-brand" to={`/admin/upload?category=${category}`}>Upload some →</Link>
            </Card>
          )}
        </div>

        {editing && (
          <Editor
            key={editing.id + editing.url}
            rec={editing}
            busy={busy}
            onClose={() => {
              setEditing(null)
              if (focus) setParams({})
            }}
            onReplace={() => startReplace(editing)}
            onDelete={() => doDelete([editing])}
            onSave={async (r) => {
              setBusy(true)
              try {
                await updateImage(r)
                await reload()
                setEditing(r)
                toast('Image details saved.')
              } catch (e) {
                toast(errMsg(e), 'err')
              } finally {
                setBusy(false)
              }
            }}
          />
        )}
      </div>
    </div>
  )
}

function IconBtn({ children, label, onClick, danger }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`rounded-md p-1.5 transition ${danger ? 'text-white/50 hover:bg-brand hover:text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}
    >
      {children}
    </button>
  )
}

function Editor({
  rec,
  onSave,
  onClose,
  onReplace,
  onDelete,
  busy,
}: {
  rec: ImageRecord
  onSave: (r: ImageRecord) => void
  onClose: () => void
  onReplace: () => void
  onDelete: () => void
  busy: boolean
}) {
  const [r, setR] = useState(rec)
  return (
    <Card className="h-fit space-y-4 xl:sticky xl:top-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl uppercase">Edit image</p>
        <button onClick={onClose} aria-label="Close editor" className="text-white/60 hover:text-white">
          <X size={18} />
        </button>
      </div>
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-[repeating-conic-gradient(#222_0_25%,#1a1a1a_0_50%)] bg-[length:16px_16px]">
        {rec.video_url ? (
          <video src={resolveUrl(rec.video_url)} poster={resolveUrl(rec.url)} controls playsInline className="max-h-full max-w-full" />
        ) : (
          <img src={resolveUrl(rec.url)} alt="" className="max-h-full max-w-full object-contain" />
        )}
      </div>
      <p className="text-xs text-white/45">
        {rec.video_url ? 'Video · ' : ''}{rec.width}×{rec.height}px {rec.alpha ? '· transparent' : ''} {rec.storage_path ? '· uploaded' : '· from your portfolio'}{rec.video_url ? ' — Replace with a video to swap the video, or with an image to set a custom thumbnail.' : ''}
      </p>
      <Field label="Title / caption">
        <Input value={r.title} onChange={(e) => setR({ ...r, title: e.target.value })} />
      </Field>
      <Field label="Description">
        <Textarea value={r.description} onChange={(e) => setR({ ...r, description: e.target.value })} />
      </Field>
      <Field label="Category / section">
        <CategorySelect value={r.category} onChange={(v) => setR({ ...r, category: v, slot: null })} />
      </Field>
      <Field label="Position" className="[&:not(:has(select))]:hidden">
        <SlotSelect category={r.category} value={r.slot} onChange={(v) => setR({ ...r, slot: v })} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-white/70">
        <input type="checkbox" className="accent-[#ED252B]" checked={!r.hidden} onChange={(e) => setR({ ...r, hidden: !e.target.checked })} />
        Show on website (unticked = kept in library only)
      </label>
      <label className="flex items-center gap-2 text-sm text-white/70">
        <input type="checkbox" className="accent-[#ED252B]" checked={r.alpha} onChange={(e) => setR({ ...r, alpha: e.target.checked })} />
        Cut-out / transparent (show without photo frame)
      </label>
      <div className="flex flex-wrap gap-2 pt-2">
        <Btn disabled={busy} onClick={() => onSave(r)}>
          Save
        </Btn>
        <Btn variant="ghost" disabled={busy} onClick={onReplace}>
          <Replace size={15} /> Replace file
        </Btn>
        <Btn variant="danger" disabled={busy} onClick={onDelete}>
          <Trash2 size={15} />
        </Btn>
      </div>
    </Card>
  )
}
