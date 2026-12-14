import { createContext, useCallback, useContext, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Check, X } from 'lucide-react'
import { CATEGORIES, PROJECT_SLOTS, categoryLabel } from '../content/categories'
import { usePortfolio } from '../lib/store'

export function Btn({
  variant = 'primary',
  className = '',
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' | 'subtle' }) {
  const v = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    ghost: 'border border-white/15 text-white hover:bg-white/5',
    danger: 'border border-brand/40 text-brand hover:bg-brand hover:text-white',
    subtle: 'text-white/70 hover:text-white hover:bg-white/5',
  }[variant]
  return (
    <button
      {...p}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${v} ${className}`}
    />
  )
}

export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/60">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-white/40">{hint}</span>}
    </label>
  )
}

const inputCls =
  'w-full rounded-lg border border-white/10 bg-[#0c0c0c] px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-brand focus:ring-1 focus:ring-brand'

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`${inputCls} ${p.className ?? ''}`} />
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...p} className={`${inputCls} min-h-[90px] resize-y leading-relaxed ${p.className ?? ''}`} />
)
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`${inputCls} ${p.className ?? ''}`} />

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-white/[0.07] bg-[#161616] p-5 ${className}`}>{children}</div>
}

export function PageTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl uppercase tracking-wide text-white">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-sm text-white/55">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** All upload categories incl. project galleries. */
export function useCategoryOptions() {
  const { data } = usePortfolio()
  const base = CATEGORIES.map((c) => ({ id: c.id, label: c.label, slots: c.slots ?? [] }))
  const projects = data.projects.map((p) => ({
    id: p.slug,
    label: `Project · ${p.name || p.slug}`,
    slots: PROJECT_SLOTS,
  }))
  return [...base, ...projects.filter((p) => !base.some((b) => b.id === p.id))]
}

export function CategorySelect({ value, onChange, allowAll, className }: { value: string; onChange: (v: string) => void; allowAll?: boolean; className?: string }) {
  const { data } = usePortfolio()
  const known = new Set([...CATEGORIES.map((c) => c.id), ...data.projects.map((p) => p.slug)])
  const other = [...new Set(data.images.map((i) => i.category))].filter((c) => !known.has(c)).sort()
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} className={className} aria-label="Category">
      {allowAll && <option value="">All categories</option>}
      <optgroup label="Website">
        {CATEGORIES.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Project galleries">
        {data.projects.map((p) => (
          <option key={p.slug} value={p.slug}>
            {categoryLabel(p.slug, data.projects)}
          </option>
        ))}
      </optgroup>
      {other.length > 0 && (
        <optgroup label="Archive (not shown on the website)">
          {other.map((c) => (
            <option key={c} value={c}>
              {categoryLabel(c, data.projects)}
            </option>
          ))}
        </optgroup>
      )}
    </Select>
  )
}

export function SlotSelect({ category, value, onChange }: { category: string; value: string | null; onChange: (v: string | null) => void }) {
  const opts = useCategoryOptions()
  const slots = opts.find((o) => o.id === category)?.slots ?? []
  if (!slots.length) return null
  return (
    <Select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} aria-label="Position in section">
      <option value="">— General gallery —</option>
      {slots.map((s) => (
        <option key={s.key} value={s.key}>
          {s.label}
        </option>
      ))}
    </Select>
  )
}

/* ─────────── toasts & confirm ─────────── */
interface Toast {
  id: number
  text: string
  kind: 'ok' | 'err'
}
interface UI {
  toast: (text: string, kind?: 'ok' | 'err') => void
  confirm: (opts: { title: string; body: string; action: string; danger?: boolean }) => Promise<boolean>
}
const UICtx = createContext<UI>({ toast: () => {}, confirm: async () => false })
export const useUI = () => useContext(UICtx)

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [dlg, setDlg] = useState<null | { title: string; body: string; action: string; danger?: boolean; resolve: (v: boolean) => void }>(null)
  const toast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 7000 : 3200)
  }, [])
  const confirm = useCallback((o: { title: string; body: string; action: string; danger?: boolean }) => new Promise<boolean>((resolve) => setDlg({ ...o, resolve })), [])
  const close = (v: boolean) => {
    dlg?.resolve(v)
    setDlg(null)
  }
  return (
    <UICtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[200] flex w-[min(380px,calc(100vw-40px))] flex-col gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm shadow-2xl ${t.kind === 'ok' ? 'bg-white text-ink' : 'bg-brand text-white'}`}
            >
              {t.kind === 'ok' ? <Check size={16} className="mt-0.5 shrink-0 text-brand" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {dlg && (
          <motion.div className="fixed inset-0 z-[150] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              role="alertdialog"
              aria-modal="true"
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#161616] p-6"
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-display text-2xl uppercase">{dlg.title}</h2>
                <button onClick={() => close(false)} aria-label="Cancel" className="text-white/60 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <p className="mt-3 text-sm text-white/70">{dlg.body}</p>
              <div className="mt-6 flex justify-end gap-2">
                <Btn variant="ghost" onClick={() => close(false)}>
                  Cancel
                </Btn>
                <Btn variant={dlg.danger ? 'primary' : 'primary'} onClick={() => close(true)} autoFocus>
                  {dlg.action}
                </Btn>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </UICtx.Provider>
  )
}

export function errMsg(e: unknown) {
  return e instanceof Error ? e.message : String(e)
}
