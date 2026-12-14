import { Link } from 'react-router-dom'
import { FileText, FolderKanban, Image as ImageIcon, Layers, Upload } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { resolveUrl } from '../lib/backend'
import { SECTIONS } from '../content/sections'
import { Card, PageTitle } from './kit'

export default function Overview() {
  const { data, backendKind, imagesFor } = usePortfolio()
  const hidden = data.settings.hidden_sections.length
  const empty = [
    ...SECTIONS.filter((s) => s.categories[0] && imagesFor(s.categories[0], s.slot).length === 0).map((s) => ({ id: s.id, label: `${s.page} · ${s.label}`, cat: s.categories[0] })),
    ...data.projects.filter((p) => p.published && imagesFor(p.slug).length === 0).map((p) => ({ id: p.slug, label: `Project · ${p.name}`, cat: p.slug })),
  ]
  const recent = [...data.images].filter((i) => i.storage_path).sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? '')).slice(0, 8)

  const stats = [
    { label: 'Images on site', value: `${data.images.filter((i) => !i.hidden).length}/${data.images.length}`, to: '/admin/library', icon: ImageIcon },
    { label: 'Projects', value: data.projects.length, to: '/admin/projects', icon: FolderKanban },
    { label: 'Blocks live', value: `${SECTIONS.length - hidden}/${SECTIONS.length}`, to: '/admin/sections', icon: Layers },
    { label: 'Your uploads', value: data.images.filter((i) => i.storage_path).length, to: '/admin/library', icon: Upload },
  ]
  const actions = [
    { to: '/admin/upload', title: 'Upload images', body: 'Drag & drop JPG, PNG or WebP into any section.', icon: Upload },
    { to: '/admin/library', title: 'Manage library', body: 'Replace, reorder, retitle or delete images.', icon: ImageIcon },
    { to: '/admin/projects', title: 'Projects', body: 'Add, edit or remove portfolio projects.', icon: FolderKanban },
    { to: '/admin/content', title: 'Edit text', body: 'Headlines, bios, education, contact details.', icon: FileText },
  ]

  return (
    <div>
      <PageTitle title="Dashboard" sub="Everything on your portfolio website — images, projects, sections and text — is managed here." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to}>
            <Card className="transition hover:border-brand/50">
              <s.icon size={18} className="text-brand" />
              <p className="mt-3 font-display text-4xl">{s.value}</p>
              <p className="text-xs uppercase tracking-wider text-white/50">{s.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {actions.map((a) => (
          <Link key={a.to} to={a.to} className="group rounded-2xl bg-brand p-5 transition hover:-translate-y-1">
            <a.icon size={20} />
            <p className="mt-6 font-display text-2xl uppercase">{a.title}</p>
            <p className="text-sm text-white/85">{a.body}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="mb-3 font-display text-xl uppercase">Blocks without images</p>
          {empty.length ? (
            <ul className="space-y-2 text-sm">
              {empty.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3">
                  <span>{s.label}</span>
                  <Link className="text-brand hover:underline" to={`/admin/upload?category=${s.cat}`}>
                    Upload →
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/55">Every block and project has images.</p>
          )}
        </Card>
        <Card>
          <p className="mb-3 font-display text-xl uppercase">Recent uploads</p>
          {recent.length ? (
            <div className="grid grid-cols-4 gap-2">
              {recent.map((im) => (
                <Link key={im.id} to={`/admin/library?focus=${im.id}`} className="aspect-square overflow-hidden rounded-lg bg-black">
                  <img src={resolveUrl(im.url)} alt={im.title} className="h-full w-full object-cover" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-white/55">No uploads yet — the site shows the curated images from your portfolio.</p>
          )}
        </Card>
      </div>

      <Card className="mt-6 text-sm text-white/60">
        <p>
          Storage: <b className="text-white">{backendKind === 'supabase' ? 'Supabase (live for all visitors)' : 'Demo — this browser only'}</b>
        </p>
      </Card>
    </div>
  )
}
