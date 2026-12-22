-- Xat ilovasi — 5-qism: Shikoyatlar, bloklash va admin konfiguratsiyasi (RLS bilan)

alter table public.letters
  add column if not exists blocked_at timestamptz null;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 120),
  details text null check (details is null or char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_letter on public.reports (letter_id);
create index if not exists idx_reports_status on public.reports (status, created_at desc);

create table if not exists public.admin_config (
  id integer primary key check (id = 1),
  password_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
alter table public.admin_config enable row level security;

revoke all on table public.reports from anon, authenticated;
revoke all on table public.admin_config from anon, authenticated;
