import { useCallback, useEffect, useState } from 'react'
import { Mail, RefreshCw, Trash2 } from 'lucide-react'
import { backend } from '../lib/store'
import type { ContactMessage } from '../lib/backend'
import { Btn, Card, PageTitle, errMsg, useUI } from './kit'

export default function Messages() {
  const { toast, confirm } = useUI()
  const [list, setList] = useState<ContactMessage[] | null>(null)
  const load = useCallback(async () => {
    try {
      setList(await backend.listMessages())
    } catch (e) {
      toast(errMsg(e), 'err')
      setList([])
    }
  }, [toast])
  useEffect(() => {
    load()
  }, [load])

  const remove = async (m: ContactMessage) => {
    if (!(await confirm({ title: 'Delete message?', body: `The message from ${m.name} will be removed permanently.`, action: 'Delete', danger: true }))) return
    try {
      await backend.deleteMessage(m.id)
      await load()
      toast('Message deleted.')
    } catch (e) {
      toast(errMsg(e), 'err')
    }
  }

  return (
    <div>
      <PageTitle
        title="Messages"
        sub="Messages sent through the contact form on your website."
        actions={
          <Btn variant="ghost" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </Btn>
        }
      />
      {list === null && <p className="text-sm text-white/50">Loading…</p>}
      {list?.length === 0 && <Card className="text-sm text-white/55">No messages yet.</Card>}
      <div className="space-y-3">
        {list?.map((m) => (
          <Card key={m.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">
                  {m.name} <span className="text-white/45">· {m.email}</span>
                </p>
                <p className="text-xs text-white/40">{new Date(m.created_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'your message'))}`}>
                  <Btn variant="ghost">
                    <Mail size={15} /> Reply
                  </Btn>
                </a>
                <Btn variant="danger" onClick={() => remove(m)} aria-label="Delete message">
                  <Trash2 size={15} />
                </Btn>
              </div>
            </div>
            {m.subject && <p className="mt-3 font-medium text-white">{m.subject}</p>}
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white/75">{m.message}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
