import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Mail, Phone, Send } from 'lucide-react'
import { backend, usePortfolio } from '../lib/store'
import { Headline } from '../components/ui'
import { LinkedinIcon } from '../components/Chrome'
import { CutoutPortrait, ease } from './shared'

function ContactRows() {
  const { t } = usePortfolio()
  const [copied, setCopied] = useState(false)
  const email = t('global', 'email')
  const rowsList = [
    { icon: <Mail size={18} />, label: 'Email', value: email, href: `mailto:${email}` },
    { icon: <Phone size={18} />, label: 'Phone', value: t('global', 'phone'), href: `tel:${t('global', 'phone').replace(/\s/g, '')}` },
    { icon: <Send size={17} />, label: 'Social media', value: t('global', 'social'), href: t('global', 'telegram_url') },
    ...(t('global', 'linkedin_url') ? [{ icon: <LinkedinIcon size={17} />, label: 'LinkedIn', value: t('global', 'linkedin'), href: t('global', 'linkedin_url') }] : []),
  ]
  return (
    <ul className="mt-12">
      {rowsList.map((r, i) => (
        <motion.li key={r.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.08, duration: 0.7, ease }} className="border-t border-white/10 last:border-b">
          <a href={r.href || undefined} target={r.href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="group flex items-center gap-5 py-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white transition-colors group-hover:bg-brand">{r.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="label block !text-[12px]">{r.label}</span>
              <span className="block truncate text-[clamp(1.05rem,1.8vw,1.35rem)] text-white transition-colors group-hover:text-brand">{r.value}</span>
            </span>
            <ArrowUpRight size={20} className="shrink-0 text-white/30 transition-colors group-hover:text-brand" />
          </a>
        </motion.li>
      ))}
      <li className="pt-6">
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${email}`} className="btn-primary">
            <Mail size={17} /> Email me
          </a>
          <button
            type="button"
            className="btn-ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              } catch {
                /* clipboard not available */
              }
            }}
          >
            {copied ? <Check size={17} /> : <Copy size={17} />} {copied ? 'Copied' : 'Copy email'}
          </button>
        </div>
      </li>
    </ul>
  )
}

const field =
  'w-full rounded-[6px] border border-white/12 bg-ink px-4 py-3.5 text-base text-white placeholder:text-white/35 outline-none transition focus:border-brand focus:ring-1 focus:ring-brand'

function ContactForm() {
  const { t } = usePortfolio()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.message.trim()) return setError('Please add your name and a message.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Please enter a valid email address.')
    setError('')
    setState('sending')
    try {
      await backend.sendMessage({
        name: form.name.trim().slice(0, 120),
        email: form.email.trim().slice(0, 254),
        subject: form.subject.trim().slice(0, 200),
        message: form.message.trim().slice(0, 5000),
      })
      setState('sent')
    } catch {
      setState('error')
    }
  }

  const mailto = `mailto:${t('global', 'email')}?subject=${encodeURIComponent(form.subject || 'Hello from your portfolio')}&body=${encodeURIComponent(form.message)}`

  return (
    <div className="panel p-6 sm:p-10">
      <AnimatePresence mode="wait">
        {state === 'sent' ? (
          <motion.div key="ok" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-[380px] flex-col items-start justify-center gap-5" role="status">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-brand">
              <Check size={26} />
            </span>
            <p className="display h-sm">Message sent</p>
            <p className="body max-w-md">{t('contact', 'success')}</p>
            <button
              className="btn-ghost"
              onClick={() => {
                setForm({ name: '', email: '', subject: '', message: '' })
                setState('idle')
              }}
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate className="space-y-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="display h-sm">{t('contact', 'form_title')}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="label mb-2 block !text-[12px]">Name</span>
                <input className={field} value={form.name} onChange={set('name')} autoComplete="name" required maxLength={120} />
              </label>
              <label className="block">
                <span className="label mb-2 block !text-[12px]">Email</span>
                <input className={field} type="email" value={form.email} onChange={set('email')} autoComplete="email" required maxLength={254} />
              </label>
            </div>
            <label className="block">
              <span className="label mb-2 block !text-[12px]">Subject</span>
              <input className={field} value={form.subject} onChange={set('subject')} maxLength={200} />
            </label>
            <label className="block">
              <span className="label mb-2 block !text-[12px]">Message</span>
              <textarea className={`${field} min-h-[160px] resize-y`} value={form.message} onChange={set('message')} required maxLength={5000} />
            </label>
            {error && (
              <p className="text-[14px] text-brand" role="alert">
                {error}
              </p>
            )}
            {state === 'error' && (
              <p className="text-[14px] text-brand" role="alert">
                The message couldn’t be sent right now.{' '}
                <a href={mailto} className="underline">
                  Send it by email instead
                </a>
                .
              </p>
            )}
            <button type="submit" disabled={state === 'sending'} className="btn-primary w-full sm:w-auto disabled:opacity-60">
              <Send size={17} /> {state === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Contact() {
  const { t, isHidden } = usePortfolio()
  return (
    <>
      {!isHidden('contact-main') && (
        <section className="relative overflow-hidden">
          <div aria-hidden className="glow pointer-events-none absolute -left-[15%] bottom-0 h-[60vh] w-[60vh] rounded-full bg-brand/[0.1] blur-[120px]" />
          <div className="wrap grid grid-cols-1 items-center gap-14 pb-20 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-28">
            <div className="min-w-0 lg:col-span-7">
              <p className="label mb-6">Contact</p>
              <Headline text={t('contact', 'headline')} as="h1" size="h-xl" />
              <motion.p className="lead mt-8 max-w-xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8, ease }}>
                {t('contact', 'body')}
              </motion.p>
              <ContactRows />
            </div>
            {/* stays in view beside the contact details, so the whole portrait is always visible */}
            <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
              <CutoutPortrait slot="contact" label="Contact portrait" />
            </div>
          </div>
        </section>
      )}
      {!isHidden('contact-form') && (
        <section className="pb-24 lg:pb-36">
          <div className="wrap grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="label mb-4">Write to me</p>
              <p className="body max-w-sm">Prefer a form? Send your message here and I’ll reply by email.</p>
            </div>
            <div className="lg:col-span-8">
              <ContactForm />
            </div>
          </div>
        </section>
      )}
    </>
  )
}
