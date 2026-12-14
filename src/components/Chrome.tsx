import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, Send } from 'lucide-react'
import { usePortfolio } from '../lib/store'

export function LinkedinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.46h-4v-4.84c0-1.16-.02-2.64-1.61-2.64-1.61 0-1.86 1.26-1.86 2.56v4.92h-4v-11z" />
    </svg>
  )
}

/** Contact information with red round icons, as in the PDF. */
export function ContactList({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  const { t } = usePortfolio()
  const items = [
    { icon: <Mail size={15} />, label: t('global', 'email'), href: `mailto:${t('global', 'email')}` },
    { icon: <Phone size={15} />, label: t('global', 'phone'), href: `tel:${t('global', 'phone').replace(/\s/g, '')}` },
    { icon: <Send size={14} />, label: t('global', 'social'), href: t('global', 'telegram_url') || undefined },
    { icon: <LinkedinIcon size={14} />, label: t('global', 'linkedin'), href: t('global', 'linkedin_url') || undefined },
  ].filter((i) => i.label)
  return (
    <ul className={`space-y-3 ${className}`}>
      {items.map((it, i) => (
        <motion.li
          key={i}
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: delay + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {(() => {
            const inner = (
              <>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-8deg]">
                  {it.icon}
                </span>
                <span className="text-[15px] font-light text-white/90 transition-colors group-hover:text-white">{it.label}</span>
              </>
            )
            return it.href ? (
              <a href={it.href} target={it.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="group flex items-center gap-3">
                {inner}
              </a>
            ) : (
              <span className="group flex items-center gap-3">{inner}</span>
            )
          })()}
        </motion.li>
      ))}
    </ul>
  )
}

/* ───────────────────────── Loader ───────────────────────── */
export function Loader({ done }: { done: boolean }) {
  const [gone, setGone] = useState(false)
  const [min, setMin] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setMin(true), 1100)
    return () => clearTimeout(t)
  }, [])
  const exit = done && min
  useEffect(() => {
    if (exit) {
      const t = setTimeout(() => setGone(true), 1100)
      return () => clearTimeout(t)
    }
  }, [exit])
  if (gone) return null
  const letters = 'JENJEAV'.split('')
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-ink"
      animate={exit ? { clipPath: 'inset(0 0 100% 0)' } : { clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
      aria-hidden
    >
      <motion.div
        className="absolute h-[70vmin] w-[70vmin] rounded-full bg-brand"
        initial={{ scale: 0 }}
        animate={{ scale: exit ? 3 : 1 }}
        transition={{ duration: exit ? 0.9 : 1.2, ease: [0.76, 0, 0.24, 1] }}
      />
      <div className="relative flex overflow-hidden font-display text-[clamp(3.5rem,14vw,11rem)] leading-none text-white">
        {letters.map((l, i) => (
          <motion.span
            key={i}
            initial={{ y: '110%' }}
            animate={{ y: exit ? '-110%' : '0%' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: exit ? i * 0.03 : 0.25 + i * 0.06 }}
          >
            {l}
          </motion.span>
        ))}
      </div>
      <motion.p
        className="absolute bottom-10 text-[11px] uppercase tracking-[0.4em] text-white/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: exit ? 0 : 1 }}
        transition={{ delay: 0.8 }}
      >
        Phorn Noucheav · Portfolio
      </motion.p>
    </motion.div>
  )
}

