import { useEffect, useRef, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ExternalLink, FileText, Inbox, FolderKanban, Image as ImageIcon, Layers, LayoutDashboard, Lock, LogOut, Menu, Upload, X } from 'lucide-react'
import { backend, CONTENT_VERSION, usePortfolio } from '../lib/store'
import { ensureSeeded } from '../lib/admin'
import { siteUrl } from '../lib/backend'
import { Btn, Card, Field, Input, UIProvider, errMsg, useUI } from './kit'
import Overview from './Overview'
import Library from './Library'
import UploadManager from './Upload'
import Projects from './Projects'
import Sections from './Sections'
import ContentEditor from './Content'
import Messages from './Messages'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/library', label: 'Media library', icon: ImageIcon },
  { to: '/admin/upload', label: 'Upload manager', icon: Upload },
  { to: '/admin/projects', label: 'Project manager', icon: FolderKanban },
  { to: '/admin/sections', label: 'Section manager', icon: Layers },
  { to: '/admin/content', label: 'Content editor', icon: FileText },
  { to: '/admin/messages', label: 'Messages', icon: Inbox },
]

export default function AdminApp() {
  return (
    <UIProvider>
      <Gate />
    </UIProvider>
  )
}


function Gate() {
  const { isAdmin, userEmail, backendKind, loading } = usePortfolio()
  const [checked, setChecked] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setChecked(true), 600)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    document.title = 'Admin — JENJEAV'
    document.body.style.overflow = ''
    return () => {
      document.title = 'JENJEAV — Phorn Noucheav Portfolio'
    }
  }, [])

  if (loading || !checked) return <div className="grid min-h-screen place-items-center bg-[#0e0e0e] text-white/50">Checking access…</div>
  if (!userEmail) return <Login />
  if (!isAdmin) return <NotAuthorized email={userEmail} kind={backendKind} />
  return <Shell />
}

function Login() {
  const { backendKind } = usePortfolio()
  const { toast } = useUI()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await backend.signIn(email, password)
    } catch (err) {
      toast(errMsg(err), 'err')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-[#0e0e0e] p-5 font-body">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand" />
      <Card className="relative w-full max-w-sm !p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white">
            <Lock size={18} />
          </span>
          <div>
            <p className="font-display text-2xl uppercase leading-none">JENJEAV</p>
            <p className="text-xs text-white/50">Private admin dashboard</p>
          </div>
        </div>
        {backendKind === 'supabase' ? (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Email">
              <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Password">
              <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <Btn type="submit" className="w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </Btn>
          </form>
        ) : (
          <div className="space-y-4 text-sm text-white/70">
            <p>
              <b className="text-white">Demo mode.</b> Supabase isn’t connected yet, so changes are saved only in this browser. Add your Supabase keys
              (see README) to enable secure sign-in and publishing for everyone.
            </p>
            <Btn className="w-full" onClick={() => backend.signIn('', '')}>
              Open demo dashboard
            </Btn>
          </div>
        )}
        <a href={siteUrl()} className="mt-6 block text-center text-xs text-white/40 hover:text-white">
          ← Back to website
        </a>
      </Card>
    </div>
  )
}

function NotAuthorized({ email, kind }: { email: string; kind: string }) {
  const [uid, setUid] = useState('')
  useEffect(() => {
    backend.currentUser().then((u) => setUid(u?.id ?? ''))
  }, [])
  return (
    <div className="grid min-h-screen place-items-center bg-[#0e0e0e] p-5">
      <Card className="max-w-lg space-y-4">
        <h1 className="font-display text-3xl uppercase">Not authorized</h1>
        <p className="text-sm text-white/70">
          You’re signed in as <b className="text-white">{email}</b>, but this account isn’t an administrator.
        </p>
        {kind === 'supabase' && (
          <p className="text-sm text-white/60">
            In Supabase → SQL editor, run:
            <code className="mt-2 block rounded-lg bg-black p-3 text-xs text-brand">insert into public.admins (user_id) values ('{uid || 'YOUR-USER-ID'}');</code>
          </p>
        )}
        <Btn variant="ghost" onClick={() => backend.signOut()}>
          <LogOut size={15} /> Sign out
        </Btn>
      </Card>
    </div>
  )
}

function Shell() {
  const { data, reload, backendKind, userEmail } = usePortfolio()
  const { toast } = useUI()
  const [open, setOpen] = useState(false)
  const seeding = useRef(false)
  const needsSetup = !(data.settings.seeded && (data.settings.version ?? 1) >= CONTENT_VERSION && data.settings.videos_seeded)
  const [setupError, setSetupError] = useState('')

  // First visit (or a library from the previous 31-section version): store the curated
  // selection in the database so every image and project can be edited. Nothing is deleted
  // except the old placeholder rows that pointed at bundled files.
  useEffect(() => {
    if (!needsSetup || seeding.current) return
    seeding.current = true
    ensureSeeded(data)
      .then(async (did) => {
        if (did) {
          await reload()
          toast('Your curated portfolio was set up in the library — unused images are kept as hidden archive items.')
        }
      })
      .catch((e) => {
        setSetupError(errMsg(e))
        toast('Setup failed: ' + errMsg(e), 'err')
      })
      .finally(() => (seeding.current = false))
  }, [data, needsSetup, reload, toast])

  if (needsSetup)
    return (
      <div className="grid min-h-screen place-items-center bg-[#0e0e0e] p-6 text-center font-body text-white">
        <div className="max-w-sm">
          <p className="font-display text-3xl uppercase">Setting up your library…</p>
          <p className="mt-3 text-sm text-white/55">
            {setupError ? `Something went wrong: ${setupError}. If you use Supabase, re-run supabase/schema.sql and reload.` : 'Organising your images and projects. This only happens once.'}
          </p>
        </div>
      </div>
    )

  return (
    <div className="min-h-screen bg-[#0e0e0e] font-body text-white">
      {backendKind === 'local' && (
        <div className="bg-brand px-4 py-1.5 text-center text-xs text-white">
          Demo mode — changes are stored only in this browser. Connect Supabase to publish for every visitor.
        </div>
      )}
      <div className="flex">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-white/5 bg-[#111] p-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="font-display text-3xl uppercase leading-none">
                JENJ<span className="text-brand">EAV</span>
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/40">Admin</p>
            </div>
            <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={18} />
            </button>
          </div>
          <nav className="space-y-1">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? 'bg-brand text-white' : 'text-white/65 hover:bg-white/5 hover:text-white'}`
                }
              >
                <n.icon size={17} /> {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="absolute inset-x-5 bottom-5 space-y-2">
            <a href={siteUrl()} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/5">
              <ExternalLink size={15} /> Preview website
            </a>
            <button
              onClick={() => backend.signOut()}
              className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs text-white/50 hover:text-white"
            >
              <LogOut size={14} /> Sign out {backendKind === 'supabase' && <span className="truncate">({userEmail})</span>}
            </button>
          </div>
        </aside>
        {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          <button className="mb-4 flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm lg:hidden" onClick={() => setOpen(true)}>
            <Menu size={16} /> Menu
          </button>
          <Routes>
            <Route index element={<Overview />} />
            <Route path="library" element={<Library />} />
            <Route path="upload" element={<UploadManager />} />
            <Route path="projects" element={<Projects />} />
            <Route path="sections" element={<Sections />} />
            <Route path="content" element={<ContentEditor />} />
            <Route path="messages" element={<Messages />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
