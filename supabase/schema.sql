-- IndieSpot PostgreSQL Schema & Row Level Security (Supabase)

create extension if not exists "pgcrypto";

-- 1. User profiles synced from Google OAuth
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  google_id text,
  full_name text,
  avatar_url text,
  is_verified_founder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Products submitted by founders
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique,
  name text not null,
  website_url text not null,
  tagline text not null,
  description text not null,
  category text not null,
  logo_url text,
  screenshot_url text,
  founder_name text not null,
  founder_profile_url text,
  verification_token text not null,
  verification_method text check (verification_method in ('dns_txt', 'meta_tag', 'manual')),
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'pending_review', 'verified', 'rejected')),
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending', 'approved', 'rejected')),
  moderation_notes text,
  featured_date date,
  clicks_count integer not null default 0,
  impressions_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_moderation_idx on public.products (moderation_status, created_at desc);
create index if not exists products_featured_date_idx on public.products (featured_date desc);
create index if not exists products_owner_idx on public.products (owner_id);

-- 3. Daily unique visitors (hashed IP + UA per UTC day)
create table if not exists public.daily_visitors (
  id uuid primary key default gen_random_uuid(),
  visit_date date not null default (now() at time zone 'utc')::date,
  visitor_hash text not null,
  created_at timestamptz not null default now(),
  unique (visit_date, visitor_hash)
);

-- 4. Platform configuration / auction unlock gate
create table if not exists public.platform_settings (
  id integer primary key default 1 check (id = 1),
  founder_target integer not null default 30,
  daily_visitors_target integer not null default 5000,
  auctions_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (id, founder_target, daily_visitors_target, auctions_enabled)
values (1, 30, 5000, false)
on conflict (id) do nothing;

-- 5. Email updates subscribers
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.daily_visitors enable row level security;
alter table public.platform_settings enable row level security;
alter table public.subscribers enable row level security;

-- Profiles: users can read and update only their own profile
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Products: public can read approved products; owners can read/insert/update their own
create policy "Public can view approved products"
  on public.products for select
  using (moderation_status = 'approved' or auth.uid() = owner_id);

create policy "Authenticated users can submit products"
  on public.products for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their own products"
  on public.products for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can delete their own products"
  on public.products for delete
  using (auth.uid() = owner_id);

-- Platform settings: public read-only
create policy "Public can read platform settings"
  on public.platform_settings for select
  using (true);

-- Subscribers: anyone can subscribe
create policy "Anyone can subscribe"
  on public.subscribers for insert
  with check (true);

-- Storage bucket for logos and screenshots
insert into storage.buckets (id, name, public)
values ('product-assets', 'product-assets', true)
on conflict (id) do nothing;

create policy "Public can read product assets"
  on storage.objects for select
  using (bucket_id = 'product-assets');

create policy "Authenticated users can upload product assets"
  on storage.objects for insert
  with check (bucket_id = 'product-assets' and auth.role() = 'authenticated');
