-- Optional Supabase schema if deploying the frontend separately on Vercel/Netlify
-- with Supabase Postgres + Supabase Storage instead of the built-in Express server.
-- Run this in Supabase SQL Editor.

create table if not exists public.gift_config (
  id text primary key default 'main',
  draft_data jsonb not null,
  published_data jsonb not null,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.gift_config enable row level security;

-- Everyone (recipients scanning QR) can read the published gift
create policy "Public can read published gift"
  on public.gift_config
  for select
  using (true);

-- Only authenticated admin users can insert/update gift data
create policy "Authenticated admin can modify gift"
  on public.gift_config
  for all
  to authenticated
  using (true)
  with check (true);

-- Storage buckets (create via Dashboard > Storage or SQL):
insert into storage.buckets (id, name, public)
values ('gift-media', 'gift-media', true)
on conflict (id) do nothing;

create policy "Public read gift media"
  on storage.objects for select
  using (bucket_id = 'gift-media');

create policy "Admin upload gift media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gift-media');

create policy "Admin update gift media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gift-media');

create policy "Admin delete gift media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gift-media');
