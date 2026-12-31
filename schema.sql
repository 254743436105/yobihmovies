-- Yobih Movies — database schema (Supabase / Postgres)
-- Run this ONCE in Supabase > SQL Editor > New query > paste > Run.
-- Yobih Developer

create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,
  name text not null default '',
  password_hash text not null,
  premium_until timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text unique not null,
  user_id uuid references users(id) on delete cascade,
  is_admin boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_token_idx on sessions (token_hash);
create index if not exists sessions_expiry_idx on sessions (expires_at);

create table if not exists settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists payment_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  mpesa_code text not null,
  amount_kes numeric,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists claims_status_idx on payment_claims (status, created_at desc);

create table if not exists creator_movies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  creator text not null,
  genre text not null default 'Drama',
  description text not null default '',
  video_url text not null,
  poster_url text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists creators_status_idx on creator_movies (status, created_at desc);

-- M-Pesa STK Push (Daraja) Premium payments. The backend also creates this
-- table automatically on first use, so re-running this file is optional.
create table if not exists stk_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  phone text not null,
  amount_kes numeric not null,
  premium_days int not null default 30,
  merchant_request_id text not null default '',
  checkout_request_id text unique not null,
  mpesa_receipt text not null default '',
  status text not null default 'pending'
    check (status in ('pending','paid','failed','cancelled')),
  result_code int,
  result_desc text not null default '',
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists stk_user_idx on stk_payments (user_id, created_at desc);

create table if not exists login_attempts (
  id bigint generated always as identity primary key,
  identifier text not null,
  ip text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists attempts_idx on login_attempts (identifier, ip, created_at desc);

-- Default settings (edit the till later in the admin panel — no code change needed)
insert into settings (key, value) values
  ('till_number', ''),
  ('till_name', ''),
  ('premium_price_kes', ''),
  ('premium_days', '30'),
  ('whatsapp_number', '')
on conflict (key) do nothing;
