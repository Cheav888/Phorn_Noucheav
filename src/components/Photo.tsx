import { createContext, useCallback, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ImagePlus, Replace, X } from 'lucide-react'
import type { ImageRecord } from '../lib/types'
import { resolveUrl } from '../lib/backend'
import { usePortfolio } from '../lib/store'
import { categoryLabel } from '../content/categories'

/* ───────────────────────── Lightbox ───────────────────────── */
interface LB {
  open: (list: ImageRecord[], index: number) => void
}
const LightboxCtx = createContext<LB>({ open: () => {} })
export const useLightbox = () => useContext(LightboxCtx)

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ list: ImageRecord[]; index: number } | null>(null)
  const close = useCallback(() => setState(null), [])
  const step = useCallback((d: number) => setState((s) => (s ? { ...s, index: (s.index + d + s.list.length) % s.list.length } : s)), [])

  useEffect(() => {
    if (!state) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [state, close, step])

  const cur = state?.list[state.index]
  return (
    <LightboxCtx.Provider value={{ open: (list, index) => setState({ list, index }) }}>
      {children}
      <AnimatePresence>
        {state && cur && (
          <motion.div
            className="fixed inset-0 z-[90] flex flex-col bg-black/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={cur.title || 'Image viewer'}
            onClick={close}
          >
            <div className="flex items-center justify-between px-5 py-4 text-sm text-mute">
              <span className="font-display text-lg tracking-wide text-white">JENJEAV</span>
              <span>
                {state.index + 1} / {state.list.length}
              </span>
              <button aria-label="Close" className="rounded-full p-2 text-white hover:bg-white/10" onClick={close}>
                <X size={22} />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-16" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait">
                {cur.video_url ? (
                  <motion.video
                    key={cur.id}
                    src={resolveUrl(cur.video_url)}
                    poster={resolveUrl(cur.url)}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-full max-w-full bg-black"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.35 }}
                  />
                ) : (
                  <motion.img
                    key={cur.id}
                    src={resolveUrl(cur.url)}
                    alt={cur.title || ''}
                    className="max-h-full max-w-full select-none object-contain"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.35 }}
                  />
                )}
              </AnimatePresence>
              {state.list.length > 1 && (
                <>
                  <button aria-label="Previous image" onClick={() => step(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-brand p-3 text-white shadow-lg transition hover:scale-110 sm:left-5">
                    <ChevronLeft size={22} />
                  </button>
                  <button aria-label="Next image" onClick={() => step(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-brand p-3 text-white shadow-lg transition hover:scale-110 sm:right-5">
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>
            {(cur.title || cur.description) && (
              <div className="px-6 pb-6 text-center" onClick={(e) => e.stopPropagation()}>
                {cur.title && <p className="font-display text-xl uppercase tracking-wide text-white">{cur.title}</p>}
                {cur.description && <p className="mx-auto mt-1 max-w-2xl text-sm text-mute">{cur.description}</p>}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </LightboxCtx.Provider>
  )
}

/* ───────────────────────── Photo ───────────────────────── */
export interface PhotoProps {
  image?: ImageRecord
  /** group used for lightbox navigation */
  group?: ImageRecord[]
  className?: string
  imgClassName?: string
  /** 'cover' fills the box (box needs a size/aspect), 'natural' keeps the image's own aspect ratio */
  fit?: 'cover' | 'natural' | 'contain'
  framed?: boolean
  style?: CSSProperties
  caption?: boolean
  /** placeholder info when image missing */
  category?: string
  slot?: string | null
  label?: string
  eager?: boolean
  zoom?: boolean
  sizes?: string
}

export function Photo({
  image,
  group,
  className = '',
  imgClassName = '',
  fit = 'natural',
  framed,
  style,
  caption,
  category,
  slot,
  label,
  eager,
  zoom = true,
}: PhotoProps) {
  const { open } = useLightbox()
  const { isAdmin } = usePortfolio()
  if (!image) return <Placeholder category={category} slot={slot} label={label} className={className} style={style} />
  const isFramed = framed ?? !image.alpha
  const list = group && group.length ? group : [image]
  const idx = Math.max(0, list.findIndex((x) => x.id === image.id))
  const ratio = `${image.width} / ${image.height}`

  return (
    <figure className={`group relative ${className}`} style={style}>
      <button
        type="button"
        onClick={() => zoom && open(list, idx)}
        className={`relative block h-full w-full text-left ${zoom ? 'cursor-zoom-in' : 'cursor-default'} ${isFramed ? 'frame' : ''}`}
        style={fit === 'natural' ? { aspectRatio: ratio } : undefined}
        aria-label={image.title ? `View ${image.title}` : 'View image'}
      >
        <img
          src={resolveUrl(image.url)}
          alt={image.title || label || ''}
          width={image.width}
          height={image.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] ${
            fit === 'contain' || image.alpha ? 'object-contain' : 'object-cover'
          } ${zoom ? 'group-hover:scale-[1.045]' : ''} ${imgClassName}`}
        />
        {isFramed && <span className="pointer-events-none absolute inset-0 bg-brand/0 transition-colors duration-500 group-hover:bg-brand/10" />}
      </button>
      {isAdmin && (
        <Link
          to={`/admin/library?focus=${encodeURIComponent(image.id)}`}
          className="absolute right-2 top-2 z-20 hidden items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[11px] text-white opacity-0 ring-1 ring-white/20 transition group-hover:opacity-100 sm:flex"
        >
          <Replace size={12} /> Replace
        </Link>
      )}
      {caption && image.title && <figcaption className="mt-3 text-center text-[13px] leading-snug text-[#e6e6e6] sm:text-sm">{image.title}</figcaption>}
    </figure>
  )
}

/* ───────────────────────── Placeholder ───────────────────────── */
export function Placeholder({
  category,
  slot,
  label,
  className = '',
  style,
}: {
  category?: string
  slot?: string | null
  label?: string
  className?: string
  style?: CSSProperties
}) {
  const { isAdmin, data } = usePortfolio()
  const name = label || (category ? categoryLabel(category, data.projects) : 'Image')
  const q = new URLSearchParams()
  if (category) q.set('category', category)
  if (slot) q.set('slot', slot)
  return (
    <div
      className={`relative flex min-h-[160px] flex-col items-center justify-center gap-3 rounded-[12px] border border-dashed border-white/20 bg-white/[0.03] p-6 text-center ${className}`}
      style={style}
    >
      <ImagePlus className="text-brand" size={28} />
      <p className="font-display text-lg uppercase tracking-wide text-white/80">{name}</p>
      {isAdmin ? (
        <div className="flex flex-wrap justify-center gap-2">
          <Link to={`/admin/upload?${q}`} className="rounded-full bg-brand px-4 py-1.5 text-xs font-medium text-white hover:bg-brand-dark">
            Upload image
          </Link>
          <Link to={`/admin/library?${q}`} className="rounded-full border border-white/25 px-4 py-1.5 text-xs text-white hover:bg-white/10">
            Replace image
          </Link>
        </div>
      ) : (
        <p className="text-xs text-mute">Image coming soon</p>
      )}
    </div>
  )
}
