-- Top for a day — Production PostgreSQL Schema & Row Level Security (Supabase)

create extension if not exists "pgcrypto";

-- 1. Submitted products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  url text not null,
  pitch text not null check (char_length(pitch) between 4 and 140),
  email text not null,
  category text not null default 'Other',
  created_at timestamptz not null default now()
);

create index if not exists products_created_at_idx on public.products (created_at desc);

-- 2. Daily auctions (1 row per UTC date)
create table if not exists public.auctions (
  id uuid primary key default gen_random_uuid(),
  date_utc date not null unique default (now() at time zone 'utc')::date,
  winner_bid_id uuid,
  status text not null default 'open' check (status in ('open', 'closed')),
  total_bids integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Bids (funds held via Stripe PaymentIntent until midnight UTC settlement)
create table if not exists public.bids (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid references public.auctions(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  bidder_email text not null,
  amount_usd integer not null check (amount_usd >= 1 and amount_usd <= 10000),
  status text not null default 'held' check (status in ('held', 'won', 'refunded', 'lost')),
  otp_verified boolean not null default false,
  stripe_payment_intent_id text unique,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists bids_auction_amount_idx on public.bids (auction_id, amount_usd desc, created_at desc);
create index if not exists bids_email_created_idx on public.bids (bidder_email, created_at desc);
create index if not exists bids_ip_created_idx on public.bids (ip_hash, created_at desc);

-- 4. Real clicks (counted once per IP hash per product per UTC day)
create table if not exists public.clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  clicked_at timestamptz not null default now(),
  click_date_utc date not null default (now() at time zone 'utc')::date,
  ip_hash text not null,
  referrer text,
  unique (product_id, ip_hash, click_date_utc)
);

create index if not exists clicks_product_idx on public.clicks (product_id);

-- 5. Daily winners archive
create table if not exists public.winners (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  winning_amount integer not null,
  date_utc date not null unique,
  clicks integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists winners_date_idx on public.winners (date_utc desc);

-- 6. Hashed Email OTPs (server-only)
create table if not exists public.email_otps (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  locked_until timestamptz,
  verified_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists email_otps_email_created_idx on public.email_otps (email, created_at desc);

-- 7. Midnight cron audit log (server-only)
create table if not exists public.cron_runs (
  id uuid primary key default gen_random_uuid(),
  date_utc date not null,
  winner_product_id uuid references public.products(id),
  winning_amount integer not null default 0,
  refund_count integer not null default 0,
  status text not null check (status in ('success', 'no_bids', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

-- 8. Daily unique visitors (hashed IP + UA per UTC day)
create table if not exists public.daily_visitors (
  id uuid primary key default gen_random_uuid(),
  visit_date date not null default (now() at time zone 'utc')::date,
  visitor_hash text not null,
  created_at timestamptz not null default now(),
  unique (visit_date, visitor_hash)
);

-- Row Level Security: only server (service key) can write; browser can only read public ranking, feed, and winners
alter table public.products enable row level security;
alter table public.auctions enable row level security;
alter table public.bids enable row level security;
alter table public.clicks enable row level security;
alter table public.winners enable row level security;
alter table public.email_otps enable row level security;
alter table public.cron_runs enable row level security;
alter table public.daily_visitors enable row level security;

create policy "Public can read auctions"
  on public.auctions for select
  using (true);

create policy "Public can read winners"
  on public.winners for select
  using (true);

create policy "Public can read products"
  on public.products for select
  using (true);

create policy "Public can read held/won bids"
  on public.bids for select
  using (status in ('held', 'won'));
