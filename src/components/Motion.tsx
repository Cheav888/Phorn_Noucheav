import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform, useVelocity, useAnimationFrame, useMotionValueEvent } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { prefersReducedMotion } from '../lib/motion'

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * Cursor follower (desktop only): a small red dot plus a ring that trails the pointer.
 * Over links/buttons the ring grows; over media it shows a short label ("View", "Play").
 * Decorative — the normal cursor stays visible.
 */
export function CursorFollower() {
  const [enabled] = useState(() => canHover() && !prefersReducedMotion())
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 })
  const ry = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 })
  const [state, setState] = useState<{ kind: 'none' | 'link' | 'media'; label: string }>({ kind: 'none', label: '' })
  const [visible, setVisible] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setState({ kind: 'none', label: '' }), [pathname])

  useEffect(() => {
    if (!enabled) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const el = e.target as HTMLElement | null
      const media = el?.closest('.group\\/m') as HTMLElement | null
      if (media) {
        const isVideo = media.getAttribute('aria-label')?.startsWith('Play')
        setState({ kind: 'media', label: isVideo ? 'Play' : media.tagName === 'BUTTON' ? 'View' : '' })
      } else if (el?.closest('a,button,[role=tab],input,textarea,select,label')) setState({ kind: 'link', label: '' })
      else setState({ kind: 'none', label: '' })
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled, x, y])

  if (!enabled) return null
  const size = state.kind === 'media' ? 84 : state.kind === 'link' ? 56 : 34
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[95]" style={{ opacity: visible ? 1 : 0, transition: 'opacity .3s' }}>
      <motion.div className="absolute left-0 top-0" style={{ x: rx, y: ry }}>
        <motion.div
          className={`grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border ${
            state.kind === 'media' ? 'border-transparent bg-brand text-white' : state.kind === 'link' ? 'border-brand bg-brand/10' : 'border-white/40'
          }`}
          animate={{ width: size, height: size }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        >
          {state.label && <span className="text-[12px] font-semibold uppercase tracking-[0.12em]">{state.label}</span>}
        </motion.div>
      </motion.div>
      <motion.div className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" style={{ x, y, opacity: state.kind === 'media' ? 0 : 1 }} />
    </div>
  )
}

/** Thin red reading-progress line under the navigation */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-brand" style={{ scaleX }} />
}

/** Circular "JENJEAV" badge that spins with scrolling (faster when you scroll faster). */
export function ScrollBadge({ className = '' }: { className?: string }) {
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 40 })
  const rotate = useMotionValue(0)
  const reduced = prefersReducedMotion()
  useAnimationFrame((_, delta) => {
    if (reduced) return
    const v = velocity.get()
    rotate.set(rotate.get() + (delta / 1000) * (12 + Math.min(Math.abs(v) * 0.12, 260)) * (v < 0 ? -1 : 1))
  })
  const text = 'JENJEAV ✦ CREATIVE PORTFOLIO ✦ '
  return (
    <div className={`h-24 w-24 sm:h-32 sm:w-32 ${className}`} aria-hidden>
      <motion.svg viewBox="0 0 120 120" className="h-full w-full" style={{ rotate }}>
        <defs>
          <path id="badge-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <circle cx="60" cy="60" r="58" fill="#111" stroke="rgba(255,255,255,.15)" />
        <text fill="#fff" fontSize="11" fontWeight="600" letterSpacing="2.6" style={{ fontFamily: 'Inter, sans-serif' }}>
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </motion.svg>
      <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" />
    </div>
  )
}

/**
 * Two bands of words that slide in opposite directions as you scroll,
 * with a gentle drift of their own.
 */
export function ScrollMarquee({ words }: { words: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const a = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const b = useTransform(scrollYProgress, [0, 1], ['-30%', '0%'])
  const skew = useSpring(useTransform(useVelocity(useScroll().scrollY), [-2500, 2500], [-6, 6]), { stiffness: 200, damping: 40 })
  const [s, setS] = useState(0)
  useMotionValueEvent(skew, 'change', (v) => setS(Math.round(v * 10) / 10))
  if (!words.length) return null
  const row = [...words, ...words, ...words]
  const Item = ({ w, i }: { w: string; i: number }) => (
    <span className="flex items-center gap-8 pr-8">
      <span className={i % 2 ? 'text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.55)]' : 'text-white'}>{w}</span>
      <span className="text-brand">✦</span>
    </span>
  )
  return (
    <div ref={ref} aria-hidden className="relative overflow-hidden border-y border-white/[0.06] bg-ink py-6 sm:py-8">
      <motion.div className="flex whitespace-nowrap font-display text-[clamp(2.2rem,5vw,4.5rem)] uppercase leading-none" style={{ x: a, skewX: s }}>
        {row.map((w, i) => (
          <Item key={i} w={w} i={i} />
        ))}
      </motion.div>
      <motion.div className="mt-3 flex whitespace-nowrap font-display text-[clamp(2.2rem,5vw,4.5rem)] uppercase leading-none" style={{ x: b, skewX: -s }}>
        {[...row].reverse().map((w, i) => (
          <Item key={i} w={w} i={i + 1} />
        ))}
      </motion.div>
    </div>
  )
}
