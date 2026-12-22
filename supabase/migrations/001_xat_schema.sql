-- Xat ilovasi — 3-qism: Supabase PostgreSQL sxemasi, RLS va Storage siyosati
-- Barcha ma'lumotlar faqat server (SUPABASE_SERVICE_ROLE_KEY) orqali o'qiladi va yoziladi.
-- Brauzer jadvallarga to'g'ridan-to'g'ri kira olmaydi.

create extension if not exists pgcrypto;

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  tur text not null,
  format text not null check (format in ('xat', 'savol', 'tabrik')),
  shablon text not null,
  kimdan text not null check (char_length(kimdan) between 1 and 80),
  kimga text not null check (char_length(kimga) between 1 and 80),
  matn text not null check (char_length(matn) between 1 and 1000),
  rasmlar jsonb not null default '[]'::jsonb,
  musiqa text not null default 'piano',
  rang text not null default '#FF4D8D',
  manage_token text not null unique,
  deleted_at timestamptz null,
  opened_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists idx_letters_slug on public.letters (slug);
create index if not exists idx_letters_manage_token on public.letters (manage_token);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete cascade,
  turi text not null check (turi in ('variant', 'ha_yoq', 'ochiq')),
  savol text not null check (char_length(savol) between 1 and 300),
  variantlar jsonb not null default '[]'::jsonb,
  togri_javob text null,
  tartib integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_questions_letter_order on public.questions (letter_id, tartib);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete cascade,
  ism text not null check (char_length(ism) between 1 and 80),
  javoblar jsonb not null default '[]'::jsonb,
  ball integer null check (ball is null or (ball between 0 and 100)),
  togri_soni integer not null default 0,
  jami_tekshiriladigan integer not null default 0,
  matnli_javob text null check (matnli_javob is null or char_length(matnli_javob) <= 1000),
  created_at timestamptz not null default now()
);

create index if not exists idx_responses_letter_created on public.responses (letter_id, created_at desc);

-- RLS: Brauzer (anon va authenticated) jadvallarga to'g'ridan-to'g'ri kira olmaydi.
-- Serverdagi service_role kaliti RLS ni xavfsiz chetlab o'tib barcha tekshiruvlarni bajaradi.
alter table public.letters enable row level security;
alter table public.questions enable row level security;
alter table public.responses enable row level security;

revoke all on table public.letters from anon, authenticated;
revoke all on table public.questions from anon, authenticated;
revoke all on table public.responses from anon, authenticated;

-- Supabase Storage: rasmlar uchun 5 MB cheklovli bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'xat-images',
  'xat-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Faqat service_role yuklaydi/o'chiradi; public read rasmni ko'rsatish uchun ishlatiladi
drop policy if exists "xat_images_public_read" on storage.objects;
create policy "xat_images_public_read"
  on storage.objects for select
  using (bucket_id = 'xat-images');
