import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Play } from 'lucide-react'
import type { ImageRecord, Project } from '../lib/types'
import { resolveUrl } from '../lib/backend'
import { usePortfolio } from '../lib/store'
import { Placeholder, useLightbox } from '../components/Photo'
import { lines } from '../content/text'

export const ease = [0.22, 1, 0.36, 1] as const

/** "slot | Name | Role | Date | a; b; c" rows used for experience lists */
export function rows(src: string) {
  return lines(src).map((l) => {
    const [slot, name, role, date, desc] = l.split('|').map((x) => x.trim())
    return { slot, name, role: role ?? '', date: date ?? '', items: (desc ?? '').split(';').map((x) => x.trim()).filter(Boolean) }
  })
}

export const tagsOf = (p: Project) => lines(p.tags)

/** Photos fill their frame; design work, mockups and portrait images are shown whole on a panel. */
export const isPhotoLike = (im: ImageRecord) => !im.alpha && im.width / im.height >= 1.15

export function useProjectMedia(p: Project) {
  const { imagesFor } = usePortfolio()
  const all = imagesFor(p.slug)
  // an uploaded project cover (Project manager) wins over the library's "cover" image
  const cover = p.cover_url ? undefined : all.find((i) => i.slot === 'cover') ?? all.find((i) => i.slot !== 'process')
  const process = all.filter((i) => i.slot === 'process')
  const gallery = all.filter((i) => i !== cover && i.slot !== 'process')
  return { all, cover, process, gallery, coverUrl: cover ? resolveUrl(cover.url) : resolveUrl(p.cover_url) }
}

/**
 * Image in a fixed-ratio box. Photos crop to fill; artwork/mockups/tall images are shown complete,
 * centred over a soft blurred copy of themselves so the box never looks empty.
 */
export function Media({
  image,
  url,
  className = '',
  group,
  zoom = true,
  eager,
  alt,
  mode,
}: {
  image?: ImageRecord
  url?: string
  className?: string
  group?: ImageRecord[]
  zoom?: boolean
  eager?: boolean
  alt?: string
  mode?: 'cover' | 'contain'
}) {
  const { open } = useLightbox()
  const preview = useRef<HTMLVideoElement>(null)
  const src = image ? resolveUrl(image.url) : url
  if (!src) return <Placeholder className={className} category={image?.category} label={alt} />
  const fill = mode ? mode === 'cover' : image ? isPhotoLike(image) : true
  const list = group?.length ? group : image ? [image] : []
  const clickable = zoom && image
  const Tag = clickable ? 'button' : 'div'
  const video = image?.video_url ? resolveUrl(image.video_url) : ''
  const hoverPlay = video && typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches
  return (
    <Tag
      onMouseEnter={hoverPlay ? () => preview.current?.play().catch(() => {}) : undefined}
      onMouseLeave={hoverPlay ? () => preview.current?.pause() : undefined}
      type={clickable ? 'button' : undefined}
      onClick={clickable ? () => open(list, Math.max(0, list.findIndex((x) => x.id === image!.id))) : undefined}
      className={`group/m relative block overflow-hidden rounded-[6px] bg-ink-2 ${clickable ? 'cursor-zoom-in' : ''} ${className}`}
      aria-label={clickable ? `${video ? 'Play' : 'View'} ${image!.title || alt || 'image'}${video ? '' : ' larger'}` : undefined}
    >
      {!fill && !image?.alpha && (
        <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl" loading="lazy" />
      )}
      <img
        src={src}
        alt={image?.title || alt || ''}
        width={image?.width}
        height={image?.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={`relative h-full w-full transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover/m:scale-[1.035] ${
          fill ? 'object-cover' : 'object-contain p-[6%]'
        }`}
      />
      {video && (
        <>
          {hoverPlay && (
            <video
              ref={preview}
              src={video}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden
              className={`absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-hover/m:opacity-100 ${fill ? 'object-cover' : 'object-contain'}`}
            />
          )}
          <span className="pointer-events-none absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-brand text-white shadow-lg transition-transform duration-500 group-hover/m:scale-110">
            <Play size={18} fill="currentColor" className="ml-0.5" />
          </span>
        </>
      )}
    </Tag>
  )
}

/** Project card used on Home (featured) and the Projects gallery */
export function ProjectCard({ p, index = 0, large = false }: { p: Project; index?: number; large?: boolean }) {
  const { cover, coverUrl } = useProjectMedia(p)
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease, delay: (index % 2) * 0.08 }}
      className="group"
    >
      <Link to={`/projects/${p.slug}`} className="block" aria-label={`View project: ${p.name}`}>
        <div className="relative">
          <Media image={cover} url={coverUrl} zoom={false} alt={p.name} className={`${large ? 'aspect-[16/10]' : 'aspect-[4/3]'} !rounded-[8px] [&>img]:group-hover:scale-[1.04]`} />
          <span className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white text-ink opacity-0 shadow-lg transition-all duration-500 group-hover:rotate-45 group-hover:bg-brand group-hover:text-white group-hover:opacity-100 max-md:opacity-100">
            <ArrowUpRight size={20} />
          </span>
        </div>
        <div className="mt-5 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="label !text-[12px] !text-brand">{p.category}</p>
            <h3 className={`display mt-2 transition-colors duration-300 group-hover:text-white ${large ? 'text-[clamp(2.2rem,4vw,3.6rem)]' : 'text-[clamp(2rem,3vw,2.75rem)]'}`}>{p.name}</h3>
          </div>
          {p.year && <span className="mt-1 shrink-0 text-[13px] text-mute">{p.year}</span>}
        </div>
        {p.summary && <p className="body mt-3 max-w-xl">{p.summary}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          {p.role && (
            <p className="min-w-0 text-[14px] text-white/70">
              <span className="text-mute">Role — </span>
              {p.role}
            </p>
          )}
          <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white transition-colors group-hover:text-brand">
            View project <ArrowUpRight size={16} />
          </span>
        </div>
      </Link>
    </motion.article>
  )
}

export function SectionTitle({ label, title, aside }: { label: string; title: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
      <div>
        <p className="label mb-4">{label}</p>
        <motion.h2
          className="display h-md"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, ease }}
        >
          {title}
        </motion.h2>
      </div>
      {aside}
    </div>
  )
}

/**
 * Free-standing cut-out portrait on a red circle. Shown whole at its own proportions (never
 * cropped); its height follows the screen so text and portrait fit in one view.
 */
export function CutoutPortrait({ slot, label }: { slot: string; label: string }) {
  const { single, t } = usePortfolio()
  const im = single('portraits', slot)
  if (!im) return <Placeholder category="portraits" slot={slot} label={label} className="aspect-[4/5]" />
  return (
    <motion.div
      className="relative mx-auto max-w-full"
      style={{ aspectRatio: `${im.width} / ${im.height}`, height: 'min(calc(100svh - 150px), 640px, 130vw)' }}
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.3, ease, delay: 0.25 }}
    >
      <motion.div
        aria-hidden
        className="absolute bottom-[6%] left-1/2 aspect-square w-[92%] rounded-full bg-brand"
        style={{ x: '-50%' }}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease, delay: 0.45 }}
      />
      <img src={resolveUrl(im.url)} alt={im.title || t('global', 'name')} width={im.width} height={im.height} className="relative h-full w-full object-contain" />
    </motion.div>
  )
}
