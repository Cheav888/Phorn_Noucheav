import { motion, type Variants } from 'framer-motion'
import type { CSSProperties, ReactNode } from 'react'
import { headlineParts } from '../content/text'

const ease = [0.22, 1, 0.36, 1] as const

/** Oversized editorial headline. Each line slides up from behind a mask. */
export function Headline({
  text,
  className = '',
  as: Tag = 'h2',
  size = 'h-lg',
  align = 'left',
  delay = 0,
}: {
  text: string
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  size?: string
  align?: 'left' | 'right' | 'center'
  delay?: number
}) {
  const parts = headlineParts(text)
  const MotionTag = motion[Tag]
  return (
    <MotionTag
      className={`display ${size} ${className}`}
      style={{ textAlign: align }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.35 }}
      aria-label={text.replace(/\*/g, '').replace(/\n/g, ' ')}
    >
      {parts.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.04em]" aria-hidden>
          <motion.span
            className="block"
            variants={{
              hidden: { y: '105%' },
              show: { y: '0%', transition: { duration: 1, ease, delay: delay + i * 0.09 } },
            }}
          >
            {line.map((p, j) => (
              <span key={j} className={p.red ? 'text-brand' : undefined}>
                {p.text}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  )
}

const fade: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (d: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay: d } }),
}

export function Reveal({
  children,
  className,
  delay = 0,
  style,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  style?: CSSProperties
  as?: 'div' | 'p' | 'li' | 'ul'
}) {
  const M = motion[as]
  return (
    <M className={className} style={style} variants={fade} custom={delay} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
      {children}
    </M>
  )
}

/** Large decorative red circle / oval with scroll parallax. */
export function Circle({
  className = '',
  speed = 0.3,
  rotate = 0,
  style,
}: {
  className?: string
  speed?: number
  rotate?: number
  style?: CSSProperties
}) {
  return (
    <div aria-hidden className={`pointer-events-none absolute rounded-full bg-brand ${className}`} data-speed={speed} data-rotate={rotate} style={style} />
  )
}

/** Image-reveal wrapper: clip-path wipe + slight scale. */
export function ImageReveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ clipPath: 'inset(12% 12% 12% 12% round 14px)', opacity: 0, scale: 1.04 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.1, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

export function List({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`bullets space-y-1 ${className}`}>
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  )
}
