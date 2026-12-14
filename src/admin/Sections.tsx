import { Link } from 'react-router-dom'
import { ExternalLink, Eye, EyeOff, FileText, FolderKanban, Image as ImageIcon } from 'lucide-react'
import { usePortfolio } from '../lib/store'
import { saveSettings } from '../lib/admin'
import { siteUrl } from '../lib/backend'
import { PAGES, SECTIONS } from '../content/sections'
import { Card, PageTitle, errMsg, useUI } from './kit'

export default function Sections() {
  const { data, reload, imagesFor } = usePortfolio()
  const { toast } = useUI()
  const hidden = new Set(data.settings.hidden_sections)

  const toggle = async (id: string) => {
    const next = new Set(hidden)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    try {
      await saveSettings(data.settings, { hidden_sections: [...next] })
      await reload()
      toast(next.has(id) ? 'Block hidden from the website.' : 'Block visible on the website.')
    } catch (e) {
      toast(errMsg(e), 'err')
    }
  }

  return (
    <div>
      <PageTitle title="Section manager" sub="The website has four pages. Show or hide each block, and jump straight to its text or images." />
      <div className="space-y-8">
        {PAGES.map((page) => (
          <div key={page.path}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-2xl uppercase">{page.label}</h2>
              <a href={siteUrl(page.path)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-white/50 hover:text-white">
                Open page <ExternalLink size={12} />
              </a>
            </div>
            <div className="space-y-2">
              {SECTIONS.filter((s) => s.page === page.label).map((s) => {
                const cat = s.categories[0]
                const count = cat ? imagesFor(cat, s.slot).length : 0
                const isHidden = hidden.has(s.id)
                const libQ = cat ? `category=${cat}${s.slot ? `&slot=${s.slot}` : ''}` : ''
                return (
                  <Card key={s.id} className={`flex flex-wrap items-center gap-4 !py-3 ${isHidden ? 'opacity-55' : ''}`}>
                    <div className="min-w-[180px] flex-1">
                      <p className="font-medium">{s.label}</p>
                      <p className="text-xs text-white/45">{cat ? `${count} image${count === 1 ? '' : 's'} on the website` : s.id === 'projects-grid' || s.id === 'home-projects' ? `${data.projects.filter((p) => p.published).length} published projects` : 'text only'}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1 text-xs">
                      {s.textKey && (
                        <Link to={`/admin/content?section=${s.textKey}`} className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-white/70 hover:bg-white/10 hover:text-white">
                          <FileText size={14} /> Text
                        </Link>
                      )}
                      {(s.id === 'projects-grid' || s.id === 'home-projects') && (
                        <Link to="/admin/projects" className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-white/70 hover:bg-white/10 hover:text-white">
                          <FolderKanban size={14} /> Projects
                        </Link>
                      )}
                      {cat && (
                        <Link to={`/admin/library?${libQ}`} className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-white/70 hover:bg-white/10 hover:text-white">
                          <ImageIcon size={14} /> Images
                        </Link>
                      )}
                      <button
                        onClick={() => toggle(s.id)}
                        className={`ml-1 flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium ${isHidden ? 'bg-white/10 text-white/70' : 'bg-brand text-white'}`}
                        aria-pressed={!isHidden}
                      >
                        {isHidden ? <EyeOff size={14} /> : <Eye size={14} />} {isHidden ? 'Hidden' : 'Visible'}
                      </button>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
