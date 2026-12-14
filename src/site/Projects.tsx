import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { Headline, Reveal } from '../components/ui'
import { PROJECT_FILTERS } from '../content/defaults'
import { lines } from '../content/text'
import type { ImageRecord, Project } from '../lib/types'
import { NextStep, PageHeader } from './Layout'
import { resolveUrl } from '../lib/backend'
import { Media, ProjectCard, ease, isPhotoLike, tagsOf, useProjectMedia } from './shared'

/* ═══════════════════════ /projects ═══════════════════════ */
/** Short pointer to the video editing work on the Experience page */
function VideoLinkBand() {
  const { imagesFor } = usePortfolio()
  const vids = imagesFor('videos')
  if (!vids.length) return null
  return (
    <section className="border-t border-white/[0.06]">
      <Link to="/experience#video" className="group wrap flex flex-wrap items-center justify-between gap-6 py-12">
        <div className="flex items-center gap-5">
          <div className="flex -space-x-4">
            {vids.slice(0, 3).map((v) => (
              <img key={v.id} src={resolveUrl(v.url)} alt="" className="h-14 w-14 rounded-full border-2 border-ink object-cover" loading="lazy" />
            ))}
          </div>
          <div>
            <p className="label !text-[12px]">Video editing</p>
            <p className="font-display text-[clamp(1.6rem,2.6vw,2.4rem)] uppercase leading-none text-white transition-colors group-hover:text-brand">Watch my video work</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 text-[15px] font-medium text-white group-hover:text-brand">
          {vids.length} videos on the Experience page <ArrowRight size={17} />
        </span>
      </Link>
    </section>
  )
}

export default function Projects() {
  const { t, data, isHidden } = usePortfolio()
  const [filter, setFilter] = useState<string>('All')
  const projects = data.projects.filter((p) => p.published)
  const filters = useMemo(() => {
    const used = new Set(projects.flatMap(tagsOf))
    const extra = [...used].filter((x) => !PROJECT_FILTERS.includes(x))
    return ['All', ...PROJECT_FILTERS.filter((f) => used.has(f)), ...extra]
  }, [projects])
  const shown = filter === 'All' ? projects : projects.filter((p) => tagsOf(p).includes(filter))

  return (
    <>
      <PageHeader label="Projects" title={<Headline text={t('projects', 'headline')} as="h1" size="h-xl" />} intro={t('projects', 'intro')} />
      {!isHidden('projects-grid') && (
        <section className="pb-24 lg:pb-36">
          <div className="wrap">
            <LayoutGroup>
              <div className="sticky top-[68px] z-30 -mx-5 mb-12 overflow-x-auto bg-ink/90 px-5 py-4 backdrop-blur-md sm:mx-0 sm:px-0" role="tablist" aria-label="Filter projects">
                <div className="flex w-max gap-2">
                  {filters.map((f) => {
                    const active = f === filter
                    const count = f === 'All' ? projects.length : projects.filter((p) => tagsOf(p).includes(f)).length
                    return (
                      <button
                        key={f}
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFilter(f)}
                        className={`relative min-h-[44px] whitespace-nowrap rounded-full border px-5 text-[14px] font-medium transition-colors ${
                          active ? 'border-transparent text-white' : 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {active && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                        <span className="relative">
                          {f} <span className={active ? 'text-white/80' : 'text-white/35'}>{count}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <motion.div layout className="grid gap-x-8 gap-y-20 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {shown.map((p, i) => (
                    <ProjectCard key={p.id} p={p} index={i} />
                  ))}
                </AnimatePresence>
              </motion.div>
            </LayoutGroup>
            {!shown.length && <p className="body">No projects in this category yet.</p>}
          </div>
        </section>
      )}
      <VideoLinkBand />
      <NextStep label={t('cta', 'projects')} title="Contact me" to="/contact" />
    </>
  )
}

/* ═══════════════════════ /projects/:slug ═══════════════════════ */

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Reveal className="grid gap-4 border-t border-white/10 py-10 lg:grid-cols-12 lg:gap-10 lg:py-14">
      <h2 className="label lg:col-span-4 lg:pt-1">{label}</h2>
      <div className="lg:col-span-8">{children}</div>
    </Reveal>
  )
}

function List({ text }: { text: string }) {
  const items = lines(text)
  if (items.length === 1) return <p className="lead">{items[0]}</p>
  return (
    <ul className="bullets lead space-y-2">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  )
}

/** Balanced gallery: a full-width feature, then pairs. Design work is shown whole, photos fill. */
function Gallery({ imgs }: { imgs: ImageRecord[] }) {
  const rowsOf: ImageRecord[][] = []
  let i = 0
  while (i < imgs.length) {
    if (rowsOf.length % 2 === 0 || imgs.length - i === 1) rowsOf.push([imgs[i++]])
    else rowsOf.push(imgs.slice(i, (i += 2)))
  }
  return (
    <div className="space-y-4 sm:space-y-6">
      {rowsOf.map((row, r) => (
        <div key={r} className={`grid gap-4 sm:gap-6 ${row.length === 2 ? 'sm:grid-cols-2' : ''}`}>
          {row.map((im) => (
            <motion.figure
              key={im.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 1, ease }}
            >
              <Media image={im} group={imgs} className={row.length === 2 ? 'aspect-[4/3]' : isPhotoLike(im) ? 'aspect-[16/9]' : 'aspect-[16/10]'} />
              {im.title && <figcaption className="mt-3 text-[14px] text-mute">{im.title}</figcaption>}
            </motion.figure>
          ))}
        </div>
      ))}
    </div>
  )
}

export function ProjectDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { data, t } = usePortfolio()
  const projects = data.projects.filter((p) => p.published)
  const idx = projects.findIndex((p) => p.slug === slug)
  const p = projects[idx]
  if (!p) {
    return (
      <section className="wrap flex min-h-[70vh] flex-col items-start justify-center gap-6 pt-32">
        <p className="label">Project not found</p>
        <h1 className="display h-lg">This project isn’t available</h1>
        <button onClick={() => navigate('/projects')} className="btn-primary">
          <ArrowLeft size={17} /> All projects
        </button>
      </section>
    )
  }
  const prev = projects[(idx - 1 + projects.length) % projects.length]
  const next = projects[(idx + 1) % projects.length]
  return <DetailBody key={p.id} p={p} prev={prev} next={next} ctaLabel={t('cta', 'project')} />
}

function DetailBody({ p, prev, next, ctaLabel }: { p: Project; prev: Project; next: Project; ctaLabel: string }) {
  const { cover, coverUrl, process, gallery, all } = useProjectMedia(p)
  const tags = tagsOf(p)
  return (
    <article>
      <header className="wrap pt-32 sm:pt-36">
        <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-1.5 text-[14px] text-mute">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <ChevronRight size={14} />
          <Link to="/projects" className="hover:text-white">
            Projects
          </Link>
          <ChevronRight size={14} />
          <span className="text-white" aria-current="page">
            {p.name}
          </span>
        </nav>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="label mb-5 !text-brand">{[p.kicker, p.category].filter(Boolean).join(' · ')}</p>
            <Headline text={p.name.toUpperCase()} as="h1" size="h-xl" />
          </div>
          <dl className="grid grid-cols-2 gap-6 lg:col-span-4 lg:grid-cols-1">
            {p.role && (
              <div>
                <dt className="label mb-1.5">My role</dt>
                <dd className="text-[16px] text-white">{p.role}</dd>
              </div>
            )}
            {p.year && (
              <div>
                <dt className="label mb-1.5">Year</dt>
                <dd className="text-[16px] text-white">{p.year}</dd>
              </div>
            )}
            {tags.length > 0 && (
              <div className="col-span-2 lg:col-span-1">
                <dt className="label mb-2">Disciplines</dt>
                <dd className="flex flex-wrap gap-2">
                  {tags.map((x) => (
                    <span key={x} className="rounded-full border border-white/15 px-3 py-1 text-[13px] text-white/80">
                      {x}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      <motion.div className="wrap mt-14" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease, delay: 0.2 }}>
        <Media image={cover} url={coverUrl} group={all} eager alt={p.name} className="aspect-[16/10] max-h-[82vh] w-full sm:aspect-[16/9]" />
      </motion.div>

      <div className="wrap mt-16 lg:mt-24">
        {p.description && (
          <Block label="Project overview">
            <p className="text-[clamp(1.25rem,2vw,1.6rem)] font-light leading-[1.5] text-white">{p.description}</p>
            {p.features && (
              <p className="body mt-6">
                <span className="text-white">Main features — </span>
                {p.features}
              </p>
            )}
          </Block>
        )}
        {(p.role || p.responsibilities) && (
          <Block label="My role & responsibilities">
            {p.role && <p className="mb-5 text-[17px] font-medium text-white">{p.role}</p>}
            {p.responsibilities && <List text={p.responsibilities} />}
          </Block>
        )}
        {(p.process || process.length > 0) && (
          <Block label="Design process & contribution">
            {process.length > 0 && (
              <div className={`mb-8 grid gap-3 ${process.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {process.map((im) => (
                  <Media key={im.id} image={im} group={process} mode="contain" className="aspect-square" />
                ))}
              </div>
            )}
            {p.process && <List text={p.process} />}
          </Block>
        )}
      </div>

      {gallery.length > 0 && (
        <section className="wrap mt-8 lg:mt-12" aria-label="Selected visuals">
          <p className="label mb-8">Selected visuals</p>
          <Gallery imgs={gallery} />
        </section>
      )}

      <div className="wrap mt-8 lg:mt-12">
        {p.details && (
          <Block label={p.details_label || 'Key deliverables'}>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {lines(p.details).map((d) => (
                <li key={d} className="flex items-center gap-3 border-b border-white/10 py-4 text-[16px] text-white">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {d}
                </li>
              ))}
            </ul>
          </Block>
        )}
      </div>

      {/* previous / next */}
      <nav className="wrap mt-20 grid gap-4 border-t border-white/10 pt-10 sm:grid-cols-[1fr_auto_1fr] sm:items-center" aria-label="More projects">
        <Link to={`/projects/${prev.slug}`} className="group flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/20 transition group-hover:border-brand group-hover:bg-brand">
            <ArrowLeft size={18} />
          </span>
          <span>
            <span className="label block !text-[12px]">Previous project</span>
            <span className="font-display text-2xl uppercase text-white group-hover:text-brand">{prev.name}</span>
          </span>
        </Link>
        <Link to="/projects" className="btn-ghost order-last sm:order-none">
          All projects
        </Link>
        <Link to={`/projects/${next.slug}`} className="group flex items-center justify-end gap-4 text-right">
          <span>
            <span className="label block !text-[12px]">Next project</span>
            <span className="font-display text-2xl uppercase text-white group-hover:text-brand">{next.name}</span>
          </span>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/20 transition group-hover:border-brand group-hover:bg-brand">
            <ArrowRight size={18} />
          </span>
        </Link>
      </nav>
      <div className="h-20" />
      <NextStep label={ctaLabel} title="Let’s work together" to="/contact" />
    </article>
  )
}
