import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react'
import { backend, usePortfolio } from '../lib/store'
import { resolveUrl, siteUrl, slugify } from '../lib/backend'
import { ACCEPT_ATTR, deleteProject, isDefaultProject, newProject, prepareImage, saveProject, uploadImages } from '../lib/admin'
import type { Project } from '../lib/types'
import { PROJECT_FILTERS } from '../content/defaults'
import { lines } from '../content/text'
import { Btn, Card, Field, Input, PageTitle, Textarea, errMsg, useUI } from './kit'


export default function Projects() {
  const { data, reload, imagesFor } = usePortfolio()
  const { toast, confirm } = useUI()
  const [editing, setEditing] = useState<Project | null>(null)
  const [isNew, setIsNew] = useState(false)
  const projects = data.projects

  const persist = async (p: Project, msg = 'Project saved.') => {
    try {
      await saveProject(p)
      await reload()
      toast(msg)
      return true
    } catch (e) {
      toast(errMsg(e), 'err')
      return false
    }
  }

  const move = async (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= projects.length) return
    const a = projects[i]
    const b = projects[j]
    try {
      await saveProject({ ...a, sort_order: b.sort_order })
      await saveProject({ ...b, sort_order: a.sort_order === b.sort_order ? a.sort_order + d : a.sort_order })
      await reload()
    } catch (e) {
      toast(errMsg(e), 'err')
    }
  }

  const remove = async (p: Project) => {
    const n = imagesFor(p.slug).length
    const ok = await confirm({
      title: `Delete ${p.name || 'project'}?`,
      body: `The project section is removed from the website${n ? ` together with its ${n} gallery image(s)` : ''}. This cannot be undone.`,
      action: 'Delete project',
      danger: true,
    })
    if (!ok) return
    try {
      await deleteProject(data, p, true)
      await reload()
      setEditing(null)
      toast('Project deleted.')
    } catch (e) {
      toast(errMsg(e), 'err')
    }
  }

  return (
    <div>
      <PageTitle
        title="Project manager"
        sub="Projects appear on the Projects page in this order — the first three are featured on Home. Each has its own detail page; gallery images are managed per project."
        actions={
          <Btn
            onClick={() => {
              setIsNew(true)
              setEditing(newProject(projects.reduce((m, p) => Math.max(m, p.sort_order), 0) + 1))
            }}
          >
            <Plus size={15} /> New project
          </Btn>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_520px]">
        <div className="space-y-3">
          {projects.map((p, i) => {
            const imgs = imagesFor(p.slug)
            const cover = p.cover_url || imgs[0]?.url
            return (
              <Card key={p.id} className={`flex items-center gap-4 !p-3 ${editing?.id === p.id ? '!border-brand' : ''}`}>
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-black">
                  {cover && <img src={resolveUrl(cover)} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xl uppercase">{p.name || 'Untitled'}</p>
                  <p className="truncate text-xs text-white/50">
                    {p.category || 'Project'} · {imgs.length} images on site {p.year ? `· ${p.year}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button title="Move up" aria-label="Move up" className="rounded p-1.5 text-white/60 hover:bg-white/10" onClick={() => move(i, -1)}>
                    <ArrowUp size={15} />
                  </button>
                  <button title="Move down" aria-label="Move down" className="rounded p-1.5 text-white/60 hover:bg-white/10" onClick={() => move(i, 1)}>
                    <ArrowDown size={15} />
                  </button>
                  <button
                    title={p.published ? 'Hide from website' : 'Show on website'}
                    aria-label="Toggle visibility"
                    className="rounded p-1.5 text-white/60 hover:bg-white/10"
                    onClick={() => persist({ ...p, published: !p.published }, p.published ? 'Project hidden.' : 'Project published.')}
                  >
                    {p.published ? <Eye size={15} /> : <EyeOff size={15} className="text-brand" />}
                  </button>
                  <button
                    title="Edit"
                    aria-label="Edit"
                    className="rounded p-1.5 text-white/60 hover:bg-white/10"
                    onClick={() => {
                      setIsNew(false)
                      setEditing(p)
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                  <button title="Delete" aria-label="Delete" className="rounded p-1.5 text-white/50 hover:bg-brand hover:text-white" onClick={() => remove(p)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
        {editing && (
          <ProjectForm
            key={editing.id}
            initial={editing}
            isNew={isNew}
            onClose={() => setEditing(null)}
            onSave={async (p) => {
              if (await persist(p, isNew ? 'Project created.' : 'Project saved.')) {
                setIsNew(false)
                setEditing(p)
              }
            }}
          />
        )}
      </div>
    </div>
  )
}

function ProjectForm({ initial, isNew, onSave, onClose }: { initial: Project; isNew: boolean; onSave: (p: Project) => void; onClose: () => void }) {
  const { data, reload, imagesFor } = usePortfolio()
  const { toast } = useUI()
  const [p, setP] = useState(initial)
  const [busy, setBusy] = useState(false)
  const coverInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<Project>) => setP((x) => ({ ...x, ...patch }))
  const slugLocked = !isNew
  const gallery = imagesFor(p.slug, undefined, true)
  const tags = lines(p.tags)

  const validate = () => {
    if (!p.name.trim()) return 'Project name is required.'
    const slug = p.slug || slugify(p.name)
    if (!slug) return 'Please use letters or numbers in the name.'
    if (data.projects.some((x) => x.slug === slug && x.id !== p.id)) return 'Another project already uses this URL id.'
    if (['hero', 'about', 'vision', 'education', 'connect', 'thankyou', 'admin'].includes(slug)) return 'Please choose a different URL id.'
    return null
  }

  const uploadCover = async (f?: File) => {
    if (!f) return
    setBusy(true)
    try {
      const prep = await prepareImage(f, true)
      const { url } = await backend.uploadFile(prep.blob, prep.name, 'covers')
      set({ cover_url: url })
      toast('Cover uploaded — click Save to publish it.')
    } catch (e) {
      toast(errMsg(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  const uploadGallery = async (files?: FileList | null) => {
    if (!files?.length) return
    if (isNew) return toast('Save the project first, then add gallery images.', 'err')
    setBusy(true)
    try {
      await uploadImages(
        data,
        Array.from(files).map((file) => ({ file, title: '', description: '' })),
        p.slug,
        null,
        true,
      )
      await reload()
      toast(`${files.length} gallery image(s) added.`)
    } catch (e) {
      toast(errMsg(e), 'err')
    } finally {
      setBusy(false)
      if (galleryInput.current) galleryInput.current.value = ''
    }
  }

  return (
    <Card className="h-fit space-y-4 xl:sticky xl:top-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-2xl uppercase">{isNew ? 'New project' : 'Edit project'}</p>
        <button onClick={onClose} aria-label="Close" className="text-white/60 hover:text-white">
          <X size={18} />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Project name" className="sm:col-span-2">
          <Input value={p.name} onChange={(e) => set({ name: e.target.value, ...(slugLocked ? {} : { slug: slugify(e.target.value) }) })} placeholder="e.g. MOVIA" />
        </Field>
        <Field label="Category" hint="Shown on the card, e.g. EV Charging Platform">
          <Input value={p.category} onChange={(e) => set({ category: e.target.value })} />
        </Field>
        <Field label="Year">
          <Input value={p.year} onChange={(e) => set({ year: e.target.value })} placeholder="e.g. 2025" />
        </Field>
        <Field label="Kicker" hint="Optional, e.g. Start up / Workshop">
          <Input value={p.kicker} onChange={(e) => set({ kicker: e.target.value })} />
        </Field>
        <Field label="URL id" hint={slugLocked ? 'Fixed — gallery images are linked to it' : 'Generated from the name'}>
          <Input value={p.slug} disabled={slugLocked} onChange={(e) => set({ slug: slugify(e.target.value) })} />
        </Field>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/60">Gallery filters</span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_FILTERS.map((f) => {
              const on = tags.includes(f)
              return (
                <button
                  type="button"
                  key={f}
                  onClick={() => set({ tags: (on ? tags.filter((x) => x !== f) : [...tags, f]).join('\n') })}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${on ? 'border-brand bg-brand text-white' : 'border-white/15 text-white/70 hover:border-white/40'}`}
                  aria-pressed={on}
                >
                  {f}
                </button>
              )
            })}
          </div>
        </div>
        <Field label="Short description (card)" className="sm:col-span-2">
          <Textarea className="!min-h-[60px]" value={p.summary} onChange={(e) => set({ summary: e.target.value })} />
        </Field>
        <Field label="Project overview" className="sm:col-span-2">
          <Textarea value={p.description} onChange={(e) => set({ description: e.target.value })} />
        </Field>
        <Field label="My role" className="sm:col-span-2">
          <Input value={p.role} onChange={(e) => set({ role: e.target.value })} />
        </Field>
        <Field label="Responsibilities" hint="One per line" className="sm:col-span-2">
          <Textarea value={p.responsibilities} onChange={(e) => set({ responsibilities: e.target.value })} />
        </Field>
        <Field label="Design process / contribution" hint="One per line. Images with position “Design process strip” appear above it." className="sm:col-span-2">
          <Textarea value={p.process} onChange={(e) => set({ process: e.target.value })} />
        </Field>
        <Field label="Main features (optional)" className="sm:col-span-2">
          <Input value={p.features} onChange={(e) => set({ features: e.target.value })} />
        </Field>
        <Field label="Deliverables heading">
          <Input value={p.details_label} onChange={(e) => set({ details_label: e.target.value })} placeholder="Key deliverables" />
        </Field>
        <div className="hidden sm:block" />
        <Field label="Key deliverables" hint="One per line" className="sm:col-span-2">
          <Textarea value={p.details} onChange={(e) => set({ details: e.target.value })} />
        </Field>
      </div>

      <div>
        <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-white/60">Cover image</p>
        <div className="flex items-center gap-3">
          <div className="h-20 w-28 overflow-hidden rounded-lg bg-black">
            {(p.cover_url || gallery[0]) && <img src={resolveUrl(p.cover_url || gallery[0]?.url)} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="flex flex-col gap-1.5">
            <Btn variant="ghost" disabled={busy} onClick={() => coverInput.current?.click()}>
              <ImagePlus size={15} /> {p.cover_url ? 'Replace cover' : 'Upload cover'}
            </Btn>
            {p.cover_url && (
              <button className="text-left text-xs text-white/50 hover:text-white" onClick={() => set({ cover_url: null })}>
                Remove cover (use first gallery image)
              </button>
            )}
          </div>
          <input ref={coverInput} type="file" hidden accept={ACCEPT_ATTR} onChange={(e) => uploadCover(e.target.files?.[0])} />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-white/60">Gallery ({gallery.length})</p>
          {!isNew && (
            <Link to={`/admin/library?category=${p.slug}`} className="text-xs text-brand hover:underline">
              Reorder / edit in library →
            </Link>
          )}
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {gallery.slice(0, 9).map((im) => (
            <img key={im.id} src={resolveUrl(im.url)} alt="" className="aspect-square w-full rounded-md object-cover" />
          ))}
          <button
            onClick={() => galleryInput.current?.click()}
            disabled={busy}
            className="grid aspect-square place-items-center rounded-md border border-dashed border-white/20 text-white/50 hover:border-brand hover:text-brand"
            aria-label="Add gallery images"
          >
            <Plus size={18} />
          </button>
        </div>
        <input ref={galleryInput} type="file" hidden multiple accept={ACCEPT_ATTR} onChange={(e) => uploadGallery(e.target.files)} />
      </div>

      <label className="flex items-center gap-2 text-sm text-white/70">
        <input type="checkbox" className="accent-[#ED252B]" checked={p.published} onChange={(e) => set({ published: e.target.checked })} />
        Published on the website
      </label>

      <div className="flex flex-wrap gap-2">
        <Btn
          disabled={busy}
          onClick={() => {
            const err = validate()
            if (err) return toast(err, 'err')
            onSave({ ...p, slug: p.slug || slugify(p.name) })
          }}
        >
          {isNew ? 'Create project' : 'Save changes'}
        </Btn>
        {!isNew && (
          <a href={siteUrl(p.slug)} target="_blank" rel="noreferrer">
            <Btn variant="ghost">View on site</Btn>
          </a>
        )}
      </div>
      {!isNew && isDefaultProject(p.slug) && <p className="text-xs text-white/40">This project comes from your PDF portfolio.</p>}
    </Card>
  )
}
