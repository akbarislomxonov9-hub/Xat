-- Xat ilovasi — 4-qism qo'shimcha: Oddiy Email+Parol hisoblar, tarix va admin sozlamalari (RLS bilan)

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 5 and 160),
  name text not null check (char_length(name) between 2 and 80),
  password_hash text not null,
  blocked_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (lower(email));

create table if not exists public.user_sessions (
  token_hash text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_sessions_user on public.user_sessions (user_id);
create index if not exists idx_user_sessions_exp on public.user_sessions (expires_at);

alter table public.letters
  add column if not exists owner_user_id uuid null references public.users(id) on delete set null;

create index if not exists idx_letters_owner on public.letters (owner_user_id, created_at desc);

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  registration_enabled boolean not null default true,
  announcement text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.user_sessions enable row level security;
alter table public.site_settings enable row level security;

revoke all on table public.users from anon, authenticated;
revoke all on table public.user_sessions from anon, authenticated;
revoke all on table public.site_settings from anon, authenticated;
