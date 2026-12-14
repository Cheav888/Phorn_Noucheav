import { motion } from 'framer-motion'
import { usePortfolio } from '../lib/store'
import { Headline } from '../components/ui'
import type { ImageRecord } from '../lib/types'
import { Media, ease } from './shared'

/* ═══════════════════════ Video editing showcase ═══════════════════════ */
function VideoRow({ items, all }: { items: ImageRecord[]; all: ImageRecord[] }) {
  return (
    <div className="flex gap-4 sm:gap-6">
      {items.map((v, i) => {
        const ratio = v.width / v.height
        return (
          <motion.figure
            key={v.id}
            className="min-w-0"
            style={{ flex: `${ratio} 1 0%` }}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.9, ease, delay: i * 0.08 }}
          >
            <div style={{ aspectRatio: `${v.width} / ${v.height}` }}>
              <Media image={v} group={all} mode="cover" className="h-full w-full" />
            </div>
            <figcaption className="mt-3">
              <p className="truncate text-[15px] font-medium text-white">{v.title}</p>
              {v.description && <p className="truncate text-[13px] text-mute">{v.description}</p>}
            </figcaption>
          </motion.figure>
        )
      })}
    </div>
  )
}

export function VideoShowcase() {
  const { t, imagesFor } = usePortfolio()
  const all = imagesFor('videos')
  if (!all.length) return null
  const [first, ...rest] = all
  const chunk = (n: number) => Array.from({ length: Math.ceil(rest.length / n) }, (_, i) => rest.slice(i * n, i * n + n))
  return (
    <section id="video" className="scroll-mt-24 border-t border-white/[0.06] bg-ink py-24 lg:py-36">
      <div className="wrap">
        <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label mb-4">{t('experience', 'video_label')}</p>
            <Headline text={t('experience', 'video_headline')} size="h-lg" />
          </div>
          <p className="body lg:col-span-5">{t('experience', 'video_intro')}</p>
        </div>
        <motion.figure initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 1, ease }}>
          <Media image={first} group={all} mode={first.width >= first.height ? 'cover' : 'contain'} className="aspect-[16/9] w-full" />
          <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-[clamp(1.6rem,2.6vw,2.4rem)] uppercase leading-none text-white">{first.title}</p>
            {first.description && <p className="text-[14px] text-mute">{first.description}</p>}
          </figcaption>
        </motion.figure>
        {/* rows keep every video at its own shape with equal heights */}
        <div className="mt-10 hidden space-y-10 md:block">
          {chunk(3).map((row, i) => (
            <VideoRow key={i} items={row} all={all} />
          ))}
        </div>
        <div className="mt-8 space-y-8 md:hidden">
          {chunk(2).map((row, i) => (
            <VideoRow key={i} items={row} all={all} />
          ))}
        </div>
      </div>
    </section>
  )
}

