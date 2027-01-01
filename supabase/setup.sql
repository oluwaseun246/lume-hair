-- Lumé Hair: database setup for the store admin (/admin).
-- Run once in Supabase → SQL Editor → New query → paste everything → Run.
-- Safe to run again: it only creates what's missing.
--
-- AFTER RUNNING: add the store owner as an admin (use the email they sign in with):
--   insert into public.admins (email) values ('owner@example.com');

-- ---------- Admins ----------

create table if not exists public.admins (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Signed-in users can only see whether they themselves are an admin.
drop policy if exists "See own admin row" on public.admins;
create policy "See own admin row" on public.admins
  for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));

-- True when the signed-in user is an admin with a confirmed email.
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins a
    join auth.users u on lower(u.email) = a.email
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;

-- ---------- Products ----------

create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 1 and 120),
  price numeric(10, 2) not null check (price >= 0),
  compare_at numeric(10, 2) check (compare_at is null or compare_at >= 0),
  category text not null check (category in ('wigs', 'bundles', 'closures', 'hair-care')),
  texture text check (texture in ('straight', 'body-wave', 'water-wave', 'curly', 'kinky-curly')),
  care_type text,
  options jsonb,
  specs jsonb,
  badge text check (badge in ('New', 'Bestseller', 'Sale')),
  description text not null default '',
  images text[] not null default '{}',
  in_stock boolean not null default true,
  published boolean not null default true,
  featured boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Databases set up before hair care types existed get the column here.
alter table public.products add column if not exists care_type text;
alter table public.products add column if not exists options jsonb;
alter table public.products add column if not exists specs jsonb;

alter table public.products enable row level security;

drop policy if exists "Anyone can view published products" on public.products;
create policy "Anyone can view published products" on public.products
  for select using (published or public.is_admin());

drop policy if exists "Admins can add products" on public.products;
create policy "Admins can add products" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins can edit products" on public.products;
create policy "Admins can edit products" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products" on public.products
  for delete to authenticated using (public.is_admin());

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------- Store settings (one row) ----------

create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

alter table public.settings enable row level security;

drop policy if exists "Anyone can read settings" on public.settings;
create policy "Anyone can read settings" on public.settings
  for select using (true);

drop policy if exists "Admins can update settings" on public.settings;
create policy "Admins can update settings" on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- ---------- Product photos (public bucket, admins upload) ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

drop policy if exists "Admins can upload product photos" on storage.objects;
create policy "Admins can upload product photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can replace product photos" on storage.objects;
create policy "Admins can replace product photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can delete product photos" on storage.objects;
create policy "Admins can delete product photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- ---------- API access ----------
-- Newer Supabase projects don't expose new tables to the website automatically.
-- These grants let the site reach the tables; the row-level security policies above
-- still decide who can see or change each row.
grant usage on schema public to anon, authenticated;
grant select on public.products, public.settings to anon, authenticated;
grant insert, update, delete on public.products, public.settings to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
