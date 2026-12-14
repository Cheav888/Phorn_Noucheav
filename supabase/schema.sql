-- ════════════════════════════════════════════════════════════════════════
--  JENJEAV portfolio — Supabase schema, Row Level Security and Storage
--  Run once in Supabase → SQL Editor → New query → Run.
--  Safe to re-run: every statement is idempotent.
-- ════════════════════════════════════════════════════════════════════════

-- ── Admins ──────────────────────────────────────────────────────────────
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

drop policy if exists "admins: read own row" on public.admins;
create policy "admins: read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete policies: admins can only be added from the SQL editor.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ── Images ──────────────────────────────────────────────────────────────
create table if not exists public.images (
  id           text primary key default gen_random_uuid()::text,
  category     text not null,
  slot         text,
  title        text not null default '',
  description  text not null default '',
  url          text not null,
  storage_path text,
  width        integer not null default 0,
  height       integer not null default 0,
  alpha        boolean not null default false,
  video_url    text,
  video_path   text,
  hidden       boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);
alter table public.images add column if not exists hidden boolean not null default false;
alter table public.images add column if not exists video_url text;
alter table public.images add column if not exists video_path text;
create index if not exists images_category_order on public.images (category, sort_order);
alter table public.images enable row level security;

drop policy if exists "images: public read" on public.images;
create policy "images: public read" on public.images for select using (true);
drop policy if exists "images: admin insert" on public.images;
create policy "images: admin insert" on public.images for insert to authenticated with check (public.is_admin());
drop policy if exists "images: admin update" on public.images;
create policy "images: admin update" on public.images for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "images: admin delete" on public.images;
create policy "images: admin delete" on public.images for delete to authenticated using (public.is_admin());

-- ── Projects ────────────────────────────────────────────────────────────
create table if not exists public.projects (
  id            text primary key default gen_random_uuid()::text,
  slug          text not null unique,
  name          text not null default '',
  kicker        text not null default '',
  category      text not null default '',
  tags          text not null default '',
  summary       text not null default '',
  description   text not null default '',
  role          text not null default '',
  responsibilities text not null default '',
  process       text not null default '',
  features      text not null default '',
  year          text not null default '',
  details_label text not null default '',
  details       text not null default '',
  cover_url     text,
  layout        text not null default 'generic',
  kind          text not null default 'portfolio' check (kind in ('portfolio', 'uiux')),
  sort_order    integer not null default 0,
  published     boolean not null default true,
  created_at    timestamptz not null default now()
);
-- v2 columns (safe on existing installs)
alter table public.projects add column if not exists tags text not null default '';
alter table public.projects add column if not exists summary text not null default '';
alter table public.projects add column if not exists responsibilities text not null default '';
alter table public.projects add column if not exists process text not null default '';
alter table public.projects enable row level security;

drop policy if exists "projects: public read published" on public.projects;
create policy "projects: public read published" on public.projects
  for select using (published or public.is_admin());
drop policy if exists "projects: admin insert" on public.projects;
create policy "projects: admin insert" on public.projects for insert to authenticated with check (public.is_admin());
drop policy if exists "projects: admin update" on public.projects;
create policy "projects: admin update" on public.projects for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "projects: admin delete" on public.projects;
create policy "projects: admin delete" on public.projects for delete to authenticated using (public.is_admin());

-- ── Site content (text overrides + settings) ────────────────────────────
create table if not exists public.site_content (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

drop policy if exists "content: public read" on public.site_content;
create policy "content: public read" on public.site_content for select using (true);
drop policy if exists "content: admin insert" on public.site_content;
create policy "content: admin insert" on public.site_content for insert to authenticated with check (public.is_admin());
drop policy if exists "content: admin update" on public.site_content;
create policy "content: admin update" on public.site_content for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "content: admin delete" on public.site_content;
create policy "content: admin delete" on public.site_content for delete to authenticated using (public.is_admin());

-- ── Contact form messages ───────────────────────────────────────────────
create table if not exists public.messages (
  id         text primary key default gen_random_uuid()::text,
  name       text not null,
  email      text not null,
  subject    text not null default '',
  message    text not null,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;

-- anyone can send a message (with sane limits); only the admin can read or delete them
drop policy if exists "messages: public insert" on public.messages;
create policy "messages: public insert" on public.messages
  for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 120
    and char_length(email) between 3 and 254
    and email like '%_@_%'
    and char_length(subject) <= 200
    and char_length(message) between 1 and 5000
  );
drop policy if exists "messages: admin read" on public.messages;
create policy "messages: admin read" on public.messages for select to authenticated using (public.is_admin());
drop policy if exists "messages: admin delete" on public.messages;
create policy "messages: admin delete" on public.messages for delete to authenticated using (public.is_admin());

-- ── Storage bucket for uploaded images ──────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio: public read" on storage.objects;
create policy "portfolio: public read" on storage.objects
  for select using (bucket_id = 'portfolio');
drop policy if exists "portfolio: admin upload" on storage.objects;
create policy "portfolio: admin upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "portfolio: admin update" on storage.objects;
create policy "portfolio: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "portfolio: admin delete" on storage.objects;
create policy "portfolio: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and public.is_admin());

-- ── Make yourself the administrator ─────────────────────────────────────
-- 1. Authentication → Users → "Add user" (email + password, auto-confirm).
-- 2. Authentication → Providers → Email: turn OFF "Allow new users to sign up".
-- 3. Run (replace the email):
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'phornnoucheav@gmail.com'
-- on conflict do nothing;
