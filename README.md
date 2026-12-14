# JENJEAV — Phorn Noucheav Portfolio

Clean, editorial portfolio website for Phorn Noucheav — four connected pages (Home, Experience,
Projects with a detail page per project, Contact) — with a private `/admin` dashboard for images,
projects, page blocks, text and contact-form messages.

**Pages:** `/` · `/experience` · `/projects` · `/projects/:id` (e.g. `/projects/movia`) · `/contact` · `/admin`

**Stack:** React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion · GSAP (ScrollTrigger) ·
Lenis smooth scroll · Supabase (Auth, Postgres, Storage) · Lucide icons.

---

## 1. Run it locally

```bash
npm install
npm run dev          # http://localhost:5173  ·  admin: http://localhost:5173/admin
```

Without Supabase keys the site runs in **demo mode**: the public site shows the images from
the PDF, and `/admin` works fully but saves changes only in your own browser (IndexedDB).
That's handy for trying the dashboard before connecting Supabase.

## 2. Connect Supabase (so uploads go live for every visitor)

1. Create a project at <https://supabase.com>.
2. **SQL Editor → New query** → paste `supabase/schema.sql` → **Run**.
   This creates the `images`, `projects`, `site_content` and `admins` tables, the
   Row Level Security policies, and the public `portfolio` storage bucket.
3. **Authentication → Users → Add user**: your email + a strong password (tick *auto confirm*).
4. **Authentication → Sign In / Providers → Email**: turn **off** “Allow new users to sign up”.
5. Make yourself admin (SQL Editor):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'phornnoucheav@gmail.com'
   on conflict do nothing;
   ```
6. Copy `.env.example` to `.env` and fill in **Project URL** and the **anon public** key
   (Project Settings → API). Never put the `service_role` key in this project — it must stay secret.
7. `npm run dev`, open `/admin`, sign in. On your first visit the dashboard imports all
   PDF images and projects into Supabase so every one of them can be replaced, reordered,
   retitled or deleted.

### Security model
- Visitors (anon key) can only **read** images, published projects and site text.
- Every insert/update/delete — on tables and on the storage bucket — requires `public.is_admin()`,
  i.e. your user id in `public.admins`. Admin rows can only be added from the SQL editor.
- Only the public anon key is used in the browser.

## 3. Deploy

```bash
npm run build        # outputs dist/
```
- **Vercel:** import the repo, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment
  variables. `vercel.json` already rewrites `/admin` to the app.
- **Netlify:** build command `npm run build`, publish dir `dist`. `public/_redirects` handles `/admin`.

## 4. Using the admin dashboard (`/admin`)

| Page | What it does |
|---|---|
| **Dashboard** | Stats, quick actions, blocks/projects still missing images, recent uploads. |
| **Image library** | Every image — on the website and in the archive. Filter by category, position or visibility, search, edit title/description, **show/hide on website** (hidden images stay in your library), **replace** a file (keeps its place), delete, bulk delete, **drag-and-drop reorder**. |
| **Upload manager** | Drag & drop JPG/JPEG/PNG/WebP images or MP4/MOV/WebM videos, preview, add titles & descriptions, choose category + position, publish. “Optimize for web” resizes to max 2400px and converts to WebP — transparent PNG backgrounds are preserved. |
| **Project manager** | Add / edit / delete / hide / reorder projects: name, category, year, gallery filters, card description, overview, role, responsibilities, design process, deliverables, cover image and gallery. The first three projects are featured on Home. Each project gets its own page with breadcrumbs and previous/next links. |
| **Section manager** | The blocks of the four pages — show/hide each, jump to its text or images. |
| **Content editor** | Every headline and paragraph. In headlines, one line per row and `*word*` turns a word red. Experience rows use `key | Name | Role | Date | responsibility; responsibility` — keep the key, photos are linked to it. |
| **Messages** | Messages sent through the contact form (reply by email or delete). |
| **Preview website** | Opens the live site in a new tab. |

### Image categories
- **Personal Portraits** — positions *Home hero* and *Contact*.
- **Selected Achievements** — shown on Home (title = award, description = year).
- **Work Experience** — position = job (QlinicOS, Moringa, Happy Farm Mart).
- **Volunteer & Community** — position = event.
- **Project galleries** (one per project) — position *Cover image*, *Design process strip*, or the general gallery.
- **Video Editing** — the video showcase on the Projects page (first video is shown large). Upload MP4, MOV or WebM up to 50 MB; a thumbnail is taken automatically. Videos can also go into a project gallery.
- **Archive · …** — images from the original PDF that are not used on the new site. They are hidden, not deleted; switch any of them back on, or move them to another category, from the Image library.

### Upgrading from the first (31-section) version
The first time you open `/admin` after updating, the dashboard re-organises your library once:
the old placeholder rows that pointed at bundled PDF images are replaced by the curated selection,
your own uploads are kept (moved to the archive if their category no longer exists), and your custom
projects are kept. If you use Supabase, **re-run `supabase/schema.sql` first** — it adds the new
columns (`images.hidden`, project `summary/tags/responsibilities/process`) and the `messages` table.

## 5. Project structure

```
public/portfolio/        113 images from your folders + cut-outs extracted from the PDF (WebP)
supabase/schema.sql      tables, RLS, storage bucket
src/content/             site text (text.ts), pages & blocks (sections.ts), categories, curated images & projects (defaults.ts)
src/site/                Layout (nav, transitions, footer, back-to-top), Home, Experience, Projects + ProjectDetail, Contact
src/components/          Photo + lightbox + placeholders, loader, animation helpers
src/admin/               dashboard pages
src/lib/                 data store, Supabase + demo backends, admin actions, motion (Lenis/GSAP)
```

## 6. Notes on content
- All text comes from the PDF. Obvious spelling slips in headings were corrected
  (ACHIVEMENTS → ACHIEVEMENTS, DESING → DESIGN, APPP ICON → APP ICON, “Eevent” → “Event”), and the
  duplicated “Brand Communication” in GreenLink was listed once. Change any of it in the Content editor.
- Projects have no years in the PDF, so the Year field is empty — fill it in from Project manager if you like.
- Images: 63 curated images are on the site; the rest of your PDF images are kept in the
  library as hidden archive items. Nothing was deleted.
- The contact form saves messages to Supabase (`messages` table, readable only by you) and shows them
  in /admin → Messages. In demo mode they're stored in the browser.
- The LinkedIn icon shows your name; add your profile URL in Content editor → Brand & contact
  details → `linkedin_url` to make it clickable.
