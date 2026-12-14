import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { usePortfolio } from '../lib/store'
import { Headline, Reveal } from '../components/ui'
import { Placeholder } from '../components/Photo'
import { cols, lines } from '../content/text'
import { scrollToId } from '../lib/motion'
import { NextStep, PageHeader } from './Layout'
import { VideoShowcase } from './Video'
import { CutoutPortrait, Media, SectionTitle, ease, rows } from './shared'

function Timeline() {
  const { t, imagesFor, isAdmin } = usePortfolio()
  const items = rows(t('experience', 'items'))
  return (
    <section className="pb-24 lg:pb-36">
      <div className="wrap">
        <ol className="relative">
          {items.map((it, i) => {
            const imgs = imagesFor('work', it.slot).slice(0, 2)
            const showMedia = imgs.length > 0 || isAdmin
            return (
              <motion.li
                key={it.slot + i}
                id={it.slot}
                className="relative grid scroll-mt-28 gap-8 border-t border-white/10 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.9, ease }}
              >
                <div className="lg:col-span-3">
                  <p className="flex items-center gap-3 text-[14px] font-medium text-white">
                    <span className={`h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-brand' : 'bg-white/30'}`} />
                    {it.date}
                  </p>
                  {i === 0 && <p className="mt-2 pl-[22px] text-[13px] text-brand">Latest</p>}
                </div>
                <div className={showMedia ? 'lg:col-span-5' : 'lg:col-span-9'}>
                  <h2 className="display text-[clamp(2.4rem,4.5vw,4rem)]">{it.name}</h2>
                  <p className="mt-3 text-[17px] font-medium text-white/90">{it.role}</p>
                  {it.items.length > 0 && (
                    <ul className="bullets body mt-6 space-y-2">
                      {it.items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {showMedia && (
                  <div className={`grid gap-3 lg:col-span-4 ${imgs.length > 1 ? 'grid-cols-2' : ''}`}>
                    {imgs.map((im) => (
                      <Media key={im.id} image={im} group={imgs} className={imgs.length > 1 ? 'aspect-[3/4]' : 'aspect-[4/3]'} />
                    ))}
                    {!imgs.length && <Placeholder category="work" slot={it.slot} label={`${it.name} photo`} className="aspect-[4/3]" />}
                  </div>
                )}
              </motion.li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

function Volunteer() {
  const { t, imagesFor } = usePortfolio()
  const items = rows(t('experience', 'volunteer'))
  return (
    <section className="bg-ink-2 py-24 lg:py-36">
      <div className="wrap">
        <SectionTitle label="Giving back" title={t('experience', 'volunteer_title')} />
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {items.map((it, i) => {
            const imgs = imagesFor('volunteer', it.slot)
            const [main, second] = imgs
            return (
              <motion.article
                key={it.slot + i}
                id={it.slot}
                className="scroll-mt-28"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.85, ease, delay: (i % 2) * 0.08 }}
              >
                {main ? (
                  <div className={`grid gap-3 ${second ? 'grid-cols-[2fr_1fr]' : ''}`}>
                    <Media image={main} group={imgs} mode="cover" className="aspect-[16/10]" />
                    {second && <Media image={second} group={imgs} mode="cover" className="aspect-auto h-full" />}
                  </div>
                ) : (
                  <Placeholder category="volunteer" slot={it.slot} label={it.name} className="aspect-[16/10]" />
                )}
                <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="display text-[clamp(1.8rem,2.6vw,2.5rem)]">{it.name}</h3>
                  <span className="text-[14px] text-mute">{it.date}</span>
                </div>
                <p className="mt-1 text-[15px] font-medium text-brand">{it.role}</p>
                {it.items.length > 0 && <p className="body mt-3">{it.items.join('. ')}.</p>}
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Education() {
  const { t } = usePortfolio()
  const items = lines(t('experience', 'education')).map(cols)
  return (
    <section className="py-24 lg:py-36">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="label mb-4">Learning</p>
          <h2 className="display h-md">{t('experience', 'education_title')}</h2>
        </div>
        <ul className="lg:col-span-8">
          {items.map(([school, program, years], i) => (
            <Reveal as="li" key={i} delay={i * 0.06} className="grid gap-1 border-t border-white/10 py-6 sm:grid-cols-[1fr_auto] sm:gap-x-8">
              <span className="text-[17px] font-medium text-white">{school}</span>
              <span className="text-[14px] text-mute sm:row-span-2 sm:text-right">{years}</span>
              <span className="text-[15px] text-white/70">{program}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Workflow() {
  const { t } = usePortfolio()
  const steps = lines(t('experience', 'workflow')).map(cols)
  return (
    <section className="bg-ink-2 py-24 lg:py-32">
      <div className="wrap">
        <SectionTitle label="Process" title={t('experience', 'workflow_title')} />
        <ol className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] bg-white/10 md:grid-cols-4 lg:grid-cols-7">
          {steps.map(([name, desc], i) => (
            <motion.li
              key={name}
              className="group bg-ink-2 p-6 transition-colors hover:bg-ink-3"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <span className="font-display text-2xl text-white/25 transition-colors group-hover:text-brand">{String(i + 1).padStart(2, '0')}</span>
              <p className="mt-6 text-[16px] font-semibold text-white">{name}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-mute">{desc}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default function Experience() {
  const { t, isHidden } = usePortfolio()
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => scrollToId(hash.slice(1)), 600)
  }, [hash])
  return (
    <>
      <PageHeader
        label="Experience"
        title={<Headline text={t('experience', 'headline')} as="h1" size="h-lg" />}
        intro={t('experience', 'intro')}
        aside={<CutoutPortrait slot="experience" label="Experience portrait" />}
      />
      {!isHidden('experience-work') && <Timeline />}
      {!isHidden('experience-video') && <VideoShowcase />}
      {!isHidden('experience-volunteer') && <Volunteer />}
      {!isHidden('experience-education') && <Education />}
      {!isHidden('experience-workflow') && <Workflow />}
      <NextStep label={t('cta', 'experience')} title="Explore my projects" to="/projects" />
    </>
  )
}
