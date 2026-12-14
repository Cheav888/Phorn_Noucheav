import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom'
import { ArrowRight, ArrowUp, Menu, X } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { scrollToTop, setScrollLocked, useParallax, useSmoothScroll } from '../lib/motion'
import { PAGES } from '../content/sections'
import { Loader, LinkedinIcon } from '../components/Chrome'
import { LightboxProvider } from '../components/Photo'
import { CursorFollower, ScrollProgress } from '../components/Motion'
import { Mail, Send } from 'lucide-react'

const ease = [0.22, 1, 0.36, 1] as const

/** Is a nav item active for the current path (Projects stays active on /projects/:slug) */
const isActive = (path: string, current: string) => (path === '/' ? current === '/' : current.startsWith(path))

export function Logo({ className = '' }: { className?: string }) {
  const { t } = usePortfolio()
  return (
    <span className={`font-display text-[26px] uppercase leading-none tracking-[0.02em] ${className}`}>
      {t('global', 'brand')}
      <span className="text-brand">.</span>
    </span>
  )
}

function Nav() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { t } = usePortfolio()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    setScrollLocked(open)
    return () => setScrollLocked(false)
  }, [open])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background,border-color,padding] duration-500 ${
          scrolled ? 'border-b border-white/[0.06] bg-ink/85 py-3 backdrop-blur-xl' : 'border-b border-transparent py-5'
        }`}
      >
        <nav className="wrap flex items-center justify-between" aria-label="Main">
          <Link to="/" aria-label="JENJEAV — home">
            <Logo />
          </Link>
          <ul className="hidden items-center gap-1 md:flex">
            {PAGES.map((p) => {
              const active = isActive(p.path, pathname)
              return (
                <li key={p.path}>
                  <NavLink
                    to={p.path}
                    end={p.path === '/'}
                    className={`relative block rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${active ? 'text-white' : 'text-white/60 hover:text-white'}`}
                  >
                    {active && (
                      <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-white/[0.08]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                    )}
                    <span className="relative">{p.label}</span>
                    {active && <motion.span layoutId="nav-dot" className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand" />}
                  </NavLink>
                </li>
              )
            })}
            <li className="ml-3">
              <Link to="/contact" className="btn-primary !min-h-[40px] !px-5 !text-[14px]">
                Let’s talk
              </Link>
            </li>
          </ul>
          <button className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 md:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <Menu size={20} />
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex flex-col bg-ink md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="wrap flex items-center justify-between py-5">
              <Logo />
              <button className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink" onClick={() => setOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <ul className="wrap mt-6 flex-1 space-y-1">
              {PAGES.map((p, i) => (
                <motion.li key={p.path} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.06, ease, duration: 0.6 }}>
                  <Link to={p.path} className={`flex items-center justify-between border-b border-white/10 py-5 font-display text-5xl uppercase ${isActive(p.path, pathname) ? 'text-brand' : 'text-white'}`}>
                    {p.label}
                    <ArrowRight size={26} className="opacity-50" />
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="wrap pb-10 text-[15px] text-white/70">
              <p>{t('global', 'email')}</p>
              <p>{t('global', 'phone')}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/** "Where to next" band at the bottom of each page */
export function NextStep({ label, title, to }: { label: string; title: string; to: string }) {
  return (
    <section className="border-t border-white/[0.06] bg-ink">
      <Link to={to} className="group wrap flex flex-col gap-6 py-20 sm:py-28 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label mb-5">{label}</p>
          <p className="display h-lg transition-colors duration-500 group-hover:text-brand">{title}</p>
        </div>
        <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full border border-white/20 transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-brand group-hover:bg-brand sm:h-28 sm:w-28">
          <ArrowRight size={34} />
        </span>
      </Link>
    </section>
  )
}

function Footer() {
  const { t } = usePortfolio()
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-white/[0.06] bg-ink-2">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="!text-5xl" />
          <p className="mt-4 max-w-xs text-[15px] text-mute">
            {t('global', 'name')} — Media Specialist, Digital Marketer &amp; Graphic Designer. Phnom Penh, Cambodia.
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="label mb-4">Pages</p>
          <ul className="space-y-2 text-[15px]">
            {PAGES.map((p) => (
              <li key={p.path}>
                <Link to={p.path} className="text-white/80 hover:text-brand">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="label mb-4">Get in touch</p>
          <ul className="space-y-2 text-[15px]">
            <li>
              <a className="inline-flex items-center gap-2 text-white/80 hover:text-brand" href={`mailto:${t('global', 'email')}`}>
                <Mail size={15} /> {t('global', 'email')}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 text-white/80 hover:text-brand" href={t('global', 'telegram_url') || undefined} target="_blank" rel="noreferrer">
                <Send size={15} /> {t('global', 'social')}
              </a>
            </li>
            {t('global', 'linkedin_url') && (
              <li>
                <a className="inline-flex items-center gap-2 text-white/80 hover:text-brand" href={t('global', 'linkedin_url')} target="_blank" rel="noreferrer">
                  <LinkedinIcon size={15} /> LinkedIn
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] py-6 text-[13px] text-white/45">
        <span>
          © {year} {t('global', 'brand')} · {t('global', 'name')}
        </span>
        <Link to="/admin" className="hover:text-white">
          Admin
        </Link>
      </div>
    </footer>
  )
}

function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 700)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          onClick={() => scrollToTop()}
          className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-white text-ink shadow-xl transition hover:bg-brand hover:text-white"
          aria-label="Back to top"
        >
          <ArrowUp size={20} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

/** Public website shell: nav, animated page transitions, footer. */
export default function Layout() {
  const { loading, data } = usePortfolio()
  const location = useLocation()
  const outlet = useOutlet()
  useSmoothScroll(true)
  useParallax([data, location.pathname])

  // new page → start at the top
  useEffect(() => {
    scrollToTop(true)
  }, [location.pathname])

  return (
    <LightboxProvider>
      <Loader done={!loading} />
      <ScrollProgress />
      <CursorFollower />
      <Nav />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease } }}
          exit={{ opacity: 0, y: -12, transition: { duration: 0.25 } }}
        >
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <BackToTop />
    </LightboxProvider>
  )
}

export function PageHeader({ label, title, intro, children, aside }: { label: string; title: ReactNode; intro?: string; children?: ReactNode; aside?: ReactNode }) {
  const text = (
    <>
      <motion.p className="label mb-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
        {label}
      </motion.p>
      {title}
      {intro && (
        <motion.p className="lead mt-8 max-w-2xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.35, ease }}>
          {intro}
        </motion.p>
      )}
      {children}
    </>
  )
  if (!aside) return <header className="wrap pb-14 pt-36 sm:pt-44 lg:pb-20">{text}</header>
  return (
    <header className="wrap grid grid-cols-1 items-center gap-10 pb-12 pt-28 sm:pt-32 lg:min-h-[100svh] lg:grid-cols-12 lg:gap-8 lg:pb-10 lg:pt-24">
      <div className="min-w-0 lg:col-span-7">{text}</div>
      <div className="min-w-0 lg:col-span-5">{aside}</div>
    </header>
  )
}
