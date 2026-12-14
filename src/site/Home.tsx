import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { Headline, Reveal } from '../components/ui'
import { Photo } from '../components/Photo'
import { ICONS } from '../content/defaults'
import { cols, lines } from '../content/text'
import { NextStep } from './Layout'
import { ScrollBadge, ScrollMarquee } from '../components/Motion'
import { Media, ProjectCard, SectionTitle, ease, rows } from './shared'
import { resolveUrl } from '../lib/backend'

function Hero() {
  const { t, single } = usePortfolio()
  const root = useRef<HTMLElement>(null)
  const hero = single('portraits', 'hero')
  const titles = lines(t('global', 'titles'))
  const stats = lines(t('home', 'stats')).map(cols)

  // subtle portrait parallax on scroll
  useEffect(() => {
    if (!root.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.to('.hero-glow', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden">
      {/* slow ambient light */}
      <div aria-hidden className="glow pointer-events-none absolute -right-[10%] top-[10%] h-[70vh] w-[70vh] rounded-full bg-brand/[0.13] blur-[120px]" />
      <div className="wrap grid min-h-[100svh] items-center gap-10 pb-16 pt-32 lg:grid-cols-12 lg:gap-8 lg:pt-28">
        <div className="lg:col-span-6">
          <Headline text={t('home', 'headline')} as="h1" size="h-xl" />
          <motion.div
            className="mt-7 space-y-2 text-[12.5px] font-medium uppercase tracking-[0.08em] text-white min-[400px]:tracking-[0.12em] sm:text-sm sm:tracking-[0.18em]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.8, ease }}
          >
            {/* one row per line; "|" separates titles within a row */}
            {titles.map((row, r) => (
              <p key={r} className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
                {row.split('|').map((x, i) => (
                  <span key={i} className="flex items-center gap-2 whitespace-nowrap sm:gap-3">
                    {i > 0 && <span className="text-brand">|</span>}
                    {x.trim()}
                  </span>
                ))}
              </p>
            ))}
          </motion.div>
          {/* the hero keeps only the key line; the longer intro continues in the Skills section */}
          <motion.p
            className="mt-8 max-w-[30rem] text-[clamp(1.1rem,1.6vw,1.3rem)] leading-[1.55] text-white/90"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.9, ease }}
          >
            {lines(t('home', 'intro'))[0]}
          </motion.p>
          <motion.div className="mt-10 flex flex-wrap gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.9, ease }}>
            <Link to="/projects" className="btn-primary">
              {t('home', 'cta_work')} <ArrowRight size={17} />
            </Link>
            <Link to="/contact" className="btn-ghost">
              {t('home', 'cta_contact')}
            </Link>
          </motion.div>
        </div>

        <div className="relative lg:col-span-6">
          {/* free-standing cut-out: shown whole at its own proportions — nothing is cropped */}
          <motion.div
            className="relative mx-auto w-full"
            style={{ aspectRatio: hero ? `${hero.width} / ${hero.height}` : '4 / 3' }}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease, delay: 0.3 }}
          >
            <motion.div
              aria-hidden
              className="hero-glow absolute bottom-[4%] left-[59%] aspect-square w-[52%] rounded-full bg-brand"
              style={{ x: '-50%' }}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.3, ease, delay: 0.5 }}
            />
            {hero ? (
              <img src={resolveUrl(hero.url)} alt={hero.title || t('global', 'name')} width={hero.width} height={hero.height} className="relative h-full w-full object-contain" />
            ) : (
              <Photo category="portraits" slot="hero" label="Hero portrait" className="absolute inset-0" />
            )}
            <ScrollBadge className="absolute -top-6 right-0 sm:-top-10" />
          </motion.div>
        </div>
      </div>

      {stats.length > 0 && (
        <div className="wrap pb-16">
          <dl className="grid grid-cols-1 gap-8 border-t border-white/10 pt-10 sm:grid-cols-3">
            {stats.map(([n, label], i) => (
              <Reveal key={i} delay={0.1 * i} className="flex items-baseline gap-4">
                <dt className="font-display text-6xl text-white">{n}</dt>
                <dd className="max-w-[14rem] text-[15px] leading-snug text-mute">{label}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}

function Skills() {
  const { t } = usePortfolio()
  const skills = lines(t('home', 'skills'))
  return (
    <section className="bg-ink-2 py-24 lg:py-36">
      <div className="wrap grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="label mb-4">Skills</p>
          <h2 className="display h-md">{t('home', 'skills_title')}</h2>
          {lines(t('home', 'intro')).slice(1).map((p) => (
            <p key={p} className="lead mt-6 max-w-sm">
              {p}
            </p>
          ))}
          <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-mute">{lines(t('home', 'soft_skills')).join(' · ')}</p>
        </div>
        <div className="lg:col-span-8">
          <ul className="grid sm:grid-cols-2">
            {skills.map((s, i) => (
              <motion.li
                key={s}
                className="group flex items-center justify-between border-b border-white/10 py-5 sm:odd:mr-8"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 4) * 0.06, duration: 0.6, ease }}
              >
                <span className="font-display text-[clamp(1.5rem,2.2vw,2rem)] uppercase leading-none text-white transition-colors group-hover:text-brand">{s}</span>
                <span className="h-2 w-2 rounded-full bg-white/15 transition-colors group-hover:bg-brand" />
              </motion.li>
            ))}
          </ul>
          <div className="mt-12">
            <p className="label mb-5">{t('home', 'tools_title')}</p>
            <ul className="flex flex-wrap gap-3">
              {ICONS.tools.map((ic) => (
                <li key={ic.key} className="flex items-center gap-3 rounded-full border border-white/10 py-2 pl-2 pr-5 transition-colors hover:border-white/30">
                  <img src={ic.url} alt="" className="h-9 w-9 rounded-[10px] object-contain" loading="lazy" />
                  <span className="text-[15px]">{ic.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Achievements() {
  const { t, imagesFor } = usePortfolio()
  const imgs = imagesFor('achievements')
  const more = lines(t('home', 'achievements_more'))
  return (
    <section className="py-24 lg:py-36">
      <div className="wrap">
        <SectionTitle label="Recognition" title={t('home', 'achievements_title')} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {imgs.map((im, i) => (
            <motion.figure
              key={im.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: (i % 4) * 0.08, ease }}
            >
              <Media image={im} group={imgs} mode="cover" className="aspect-[4/3]" />
              <figcaption className="mt-4">
                <p className="text-[14px] font-medium leading-snug text-white sm:text-[16px]">{im.title}</p>
                {im.description && <p className="mt-1 text-[14px] text-mute">{im.description}</p>}
              </figcaption>
            </motion.figure>
          ))}
          {!imgs.length && <Photo category="achievements" className="aspect-[4/3]" />}
        </div>
        {more.length > 0 && (
          <Reveal className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/10 pt-6 text-[15px] text-mute">
            <span className="text-white">Also</span>
            {more.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  )
}

function FeaturedProjects() {
  const { t, data } = usePortfolio()
  const featured = data.projects.filter((p) => p.published).slice(0, 3)
  if (!featured.length) return null
  const [first, ...rest] = featured
  return (
    <section className="bg-ink-2 py-24 lg:py-36">
      <div className="wrap">
        <SectionTitle
          label="Selected work"
          title={t('home', 'projects_title')}
          aside={
            <Link to="/projects" className="btn-ghost">
              All projects <ArrowRight size={17} />
            </Link>
          }
        />
        <div className="grid gap-x-8 gap-y-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProjectCard p={first} large />
          </div>
          <div className="grid gap-16 lg:col-span-5">
            {rest.map((p, i) => (
              <ProjectCard key={p.id} p={p} index={i + 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ExperiencePreview() {
  const { t } = usePortfolio()
  const items = rows(t('experience', 'items'))
  return (
    <section className="py-24 lg:py-36">
      <div className="wrap">
        <SectionTitle
          label="Career"
          title={t('home', 'experience_title')}
          aside={
            <Link to="/experience" className="btn-ghost">
              Full experience <ArrowRight size={17} />
            </Link>
          }
        />
        <ul>
          {items.map((it, i) => (
            <motion.li key={it.slot + i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.7, ease }}>
              <Link to={`/experience#${it.slot}`} className="group grid items-baseline gap-2 border-t border-white/10 py-7 transition-colors hover:bg-white/[0.02] sm:grid-cols-12">
                <span className="font-display text-[clamp(1.8rem,3vw,2.75rem)] uppercase leading-none text-white transition-colors group-hover:text-brand sm:col-span-5">{it.name}</span>
                <span className="text-[15px] text-white/80 sm:col-span-4">{it.role}</span>
                <span className="flex items-center justify-between text-[14px] text-mute sm:col-span-3 sm:justify-end sm:gap-6">
                  {it.date}
                  <ArrowUpRight size={18} className="text-white/30 transition-colors group-hover:text-brand" />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Home() {
  const { isHidden, t } = usePortfolio()
  return (
    <>
      {!isHidden('home-hero') && <Hero />}
      <ScrollMarquee words={lines(t('home', 'skills'))} />
      {!isHidden('home-skills') && <Skills />}
      {!isHidden('home-achievements') && <Achievements />}
      {!isHidden('home-projects') && <FeaturedProjects />}
      {!isHidden('home-experience') && <ExperiencePreview />}
      <NextStep label={t('cta', 'home')} title="View experience" to="/experience" />
    </>
  )
}
