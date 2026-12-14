import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCcw, Save } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { saveText } from '../lib/admin'
import { siteUrl } from '../lib/backend'
import { DEFAULT_TEXT } from '../content/text'
import { SECTIONS } from '../content/sections'
import type { TextContent } from '../lib/types'
import { Btn, Card, Field, Input, PageTitle, Textarea, errMsg, useUI } from './kit'

const LABELS: Record<string, string> = {
  global: 'Brand & contact details',
  home: 'Home page',
  experience: 'Experience page',
  projects: 'Projects page',
  contact: 'Contact page',
  cta: 'Next-page prompts',
}

const ROW_HINT = 'One per line: key | Name | Role | Date | responsibility; responsibility. Keep the key — photos are linked to it.'
const FIELD_HINTS: Record<string, string> = {
  headline: 'One line per row. Wrap words in *asterisks* to make them red.',
  items: ROW_HINT,
  volunteer: ROW_HINT,
  education: 'One per line: School | Programme | Years',
  workflow: 'One step per line: Name | Description',
  stats: 'One per line: Number | label',
  skills: 'One skill per line',
  soft_skills: 'One per line',
  achievements_more: 'Other achievements, one per line (shown as text)',
  titles: 'One row per line; separate titles in a row with |',
  intro: 'One paragraph per line',
}

const pretty = (k: string) => k.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

export default function ContentEditor() {
  const { data, reload } = usePortfolio()
  const { toast } = useUI()
  const [params, setParams] = useSearchParams()
  const groups = useMemo(() => ['global', ...SECTIONS.filter((s) => s.textKey).map((s) => s.textKey!), 'cta'].filter((k, i, a) => a.indexOf(k) === i), [])
  const [active, setActive] = useState(params.get('section') && groups.includes(params.get('section')!) ? params.get('section')! : 'global')
  const [draft, setDraft] = useState<TextContent>(data.text)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!dirty) setDraft(data.text)
  }, [data.text, dirty])

  const label = (k: string) => LABELS[k] ?? k
  const fields = Object.keys(DEFAULT_TEXT[active] ?? {})

  const setField = (f: string, v: string) => {
    setDraft((d) => ({ ...d, [active]: { ...d[active], [f]: v } }))
    setDirty(true)
  }

  const save = async () => {
    setBusy(true)
    try {
      // only store what differs from the PDF defaults
      const diff: TextContent = {}
      for (const [g, obj] of Object.entries(draft)) {
        for (const [f, v] of Object.entries(obj)) {
          if (DEFAULT_TEXT[g]?.[f] !== v) (diff[g] ??= {})[f] = v
        }
      }
      await saveText(diff)
      await reload()
      setDirty(false)
      toast('Text saved and published.')
    } catch (e) {
      toast(errMsg(e), 'err')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageTitle
        title="Content editor"
        sub="Edit every headline and paragraph on the website. Defaults come from your PDF portfolio."
        actions={
          <Btn onClick={save} disabled={!dirty || busy}>
            <Save size={15} /> {busy ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}
          </Btn>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Card className="thin-scroll h-fit max-h-[75vh] overflow-y-auto !p-2 lg:sticky lg:top-6">
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => {
                setActive(g)
                setParams({ section: g })
              }}
              className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition ${active === g ? 'bg-brand text-white' : 'text-white/70 hover:bg-white/5'}`}
            >
              {label(g)}
            </button>
          ))}
        </Card>
        <Card className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="font-display text-2xl uppercase">{label(active)}</p>
            {active !== 'global' && (
              <a className="text-xs text-white/50 hover:text-white" href={siteUrl(SECTIONS.find((s) => s.textKey === active)?.path)} target="_blank" rel="noreferrer">
                View page ↗
              </a>
            )}
          </div>
          {fields.map((f) => {
            const def = DEFAULT_TEXT[active][f]
            const val = draft[active]?.[f] ?? def
            const multi = def.includes('\n') || def.length > 70 || f === 'headline'
            const changed = val !== def
            return (
              <Field key={f} label={pretty(f)} hint={FIELD_HINTS[f]}>
                <div className="relative">
                  {multi ? (
                    <Textarea value={val} rows={Math.min(12, Math.max(3, val.split('\n').length + 1))} onChange={(e) => setField(f, e.target.value)} />
                  ) : (
                    <Input value={val} onChange={(e) => setField(f, e.target.value)} />
                  )}
                  {changed && (
                    <button
                      type="button"
                      title="Reset to PDF text"
                      onClick={() => setField(f, def)}
                      className="absolute right-2 top-2 rounded p-1 text-white/40 hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw size={13} />
                    </button>
                  )}
                </div>
              </Field>
            )
          })}
        </Card>
      </div>
    </div>
  )
}
