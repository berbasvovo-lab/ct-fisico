-- Site de academia — esquema inicial
-- Execute no SQL Editor do Supabase (ou `supabase db push`).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Administradores
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Conteúdo
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  texts jsonb not null default '{}'::jsonb,
  rating_value numeric(2,1),
  rating_count int,
  rating_checked_at date,
  updated_at timestamptz not null default now()
);

create table if not exists public.modalities (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  summary text not null default '',
  description text not null default '',
  benefits text[] not null default '{}',
  audience text not null default '',
  schedule jsonb not null default '[]'::jsonb,
  schedule_note text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  sort int not null default 0,
  published boolean not null default false
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  price_cents int check (price_cents is null or price_cents >= 0),
  price_suffix text not null default '/mês',
  duration_label text not null default '',
  benefits text[] not null default '{}',
  payment_methods text not null default '',
  conditions text not null default '',
  highlight boolean not null default false,
  sort int not null default 0,
  published boolean not null default false
);

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo_url text not null default '',
  education text not null default '',
  specialties text[] not null default '{}',
  registry text not null default '',
  schedule text not null default '',
  bio text not null default '',
  sort int not null default 0,
  published boolean not null default false
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('fachada','recepcao','musculacao','equipamentos','cardio','vestiarios','estacionamento','ambiente')),
  type text not null default 'image' check (type in ('image','video','tour360')),
  url text not null,
  poster_url text not null default '',
  alt text not null default '',
  illustrative boolean not null default false,
  sort int not null default 0,
  published boolean not null default false
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null default '',
  sort int not null default 0,
  published boolean not null default false
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  rating int not null check (rating between 1 and 5),
  text text not null,
  review_date date,
  source_url text not null default '',
  published boolean not null default false
);

create table if not exists public.opening_hours (
  weekday int primary key check (weekday between 0 and 6),
  opens time not null default '00:00',
  closes time not null default '00:00',
  opens2 time, -- segundo período do dia (opcional)
  closes2 time,
  closed boolean not null default false
);

create table if not exists public.special_hours (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  opens time not null default '00:00',
  closes time not null default '00:00',
  closed boolean not null default true,
  note text not null default '',
  published boolean not null default true
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text not null default '',
  body text not null default '',
  image_url text not null default '',
  cta_label text not null default 'Quero aproveitar',
  coupon_code text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  published boolean not null default false
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text not null default '',
  valid_until date,
  active boolean not null default true
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_url text not null default '',
  published_at timestamptz not null default now(),
  published boolean not null default false
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text not null default '',
  published boolean not null default false
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  link_url text not null default '',
  link_label text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  published boolean not null default false
);

-- ---------------------------------------------------------------------------
-- Captação (dados pessoais — somente administradores leem)
-- ---------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contact' check (kind in ('contact','interest','referral','campaign')),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (phone ~ '^[0-9]{10,13}$'),
  email text check (email is null or char_length(email) <= 160),
  interest text not null default '',
  message text not null default '' check (char_length(message) <= 2000),
  referred_by text not null default '',
  campaign_slug text not null default '',
  coupon_code text not null default '',
  source text not null default '',
  medium text not null default '',
  utm_campaign text not null default '',
  consent boolean not null check (consent = true),
  status text not null default 'novo' check (status in ('novo','em_contato','matriculado','descartado')),
  created_at timestamptz not null default now()
);

create table if not exists public.trial_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (phone ~ '^[0-9]{10,13}$'),
  modality text not null,
  preferred_date date not null,
  preferred_time time not null,
  source text not null default '',
  medium text not null default '',
  utm_campaign text not null default '',
  consent boolean not null check (consent = true),
  status text not null default 'pendente' check (status in ('pendente','confirmada','realizada','cancelada')),
  created_at timestamptz not null default now(),
  unique (phone, preferred_date, preferred_time)
);

-- Bloqueia datas passadas apenas na criação (o status pode mudar depois).
create or replace function public.trial_requests_check_date()
returns trigger
language plpgsql
as $$
begin
  if new.preferred_date < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'preferred_date in the past' using errcode = '22007';
  end if;
  return new;
end;
$$;
drop trigger if exists trial_requests_check_date on public.trial_requests;
create trigger trial_requests_check_date before insert on public.trial_requests
for each row execute function public.trial_requests_check_date();

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  event text not null check (event in ('page_view','whatsapp_click','plan_interest','trial_request','lead','cta_click')),
  path text not null default '' check (char_length(path) <= 300),
  label text not null default '' check (char_length(label) <= 120),
  source text not null default '' check (char_length(source) <= 120),
  medium text not null default '' check (char_length(medium) <= 120),
  campaign text not null default '' check (char_length(campaign) <= 120),
  session_id text not null default '' check (char_length(session_id) <= 64),
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_event_idx on public.analytics_events (event, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['modalities','plans','teachers','gallery_items','faqs','reviews','special_hours','campaigns','posts','events','announcements']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read published" on public.%I', t);
    execute format('create policy "public read published" on public.%I for select using (published = true)', t);
    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format('create policy "admin all" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

alter table public.site_settings enable row level security;
drop policy if exists "public read" on public.site_settings;
create policy "public read" on public.site_settings for select using (true);
drop policy if exists "admin all" on public.site_settings;
create policy "admin all" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

alter table public.opening_hours enable row level security;
drop policy if exists "public read" on public.opening_hours;
create policy "public read" on public.opening_hours for select using (true);
drop policy if exists "admin all" on public.opening_hours;
create policy "admin all" on public.opening_hours for all using (public.is_admin()) with check (public.is_admin());

alter table public.admins enable row level security;
drop policy if exists "self read" on public.admins;
create policy "self read" on public.admins for select using (user_id = auth.uid());

alter table public.coupons enable row level security;
drop policy if exists "admin all" on public.coupons;
create policy "admin all" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- Visitantes só podem INSERIR captação e eventos; nunca ler.
alter table public.leads enable row level security;
drop policy if exists "anon insert" on public.leads;
create policy "anon insert" on public.leads for insert to anon, authenticated with check (status = 'novo');
drop policy if exists "admin all" on public.leads;
create policy "admin all" on public.leads for all using (public.is_admin()) with check (public.is_admin());

alter table public.trial_requests enable row level security;
drop policy if exists "anon insert" on public.trial_requests;
create policy "anon insert" on public.trial_requests for insert to anon, authenticated with check (status = 'pendente');
drop policy if exists "admin all" on public.trial_requests;
create policy "admin all" on public.trial_requests for all using (public.is_admin()) with check (public.is_admin());

alter table public.analytics_events enable row level security;
drop policy if exists "anon insert" on public.analytics_events;
create policy "anon insert" on public.analytics_events for insert to anon, authenticated with check (true);
drop policy if exists "admin read" on public.analytics_events;
create policy "admin read" on public.analytics_events for select using (public.is_admin());

-- Validação de cupom sem expor a tabela.
create or replace function public.check_coupon(p_code text)
returns table (code text, description text, valid_until date)
language sql
stable
security definer
set search_path = public
as $$
  select c.code, c.description, c.valid_until
  from public.coupons c
  where upper(c.code) = upper(trim(p_code))
    and c.active
    and (c.valid_until is null or c.valid_until >= (now() at time zone 'America/Sao_Paulo')::date);
$$;
grant execute on function public.check_coupon(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage para fotos (leitura pública, escrita só admin)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin write" on storage.objects;
create policy "media admin write" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
