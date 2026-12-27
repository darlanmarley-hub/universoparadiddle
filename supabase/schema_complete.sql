-- === supabase/migrations/001_initial_schema.sql ===
-- Universo Paradiddle initial schema (copied from Sonare):
-- profiles, user_progress, user_favorites

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Estudante',
  avatar_url text,
  instrument_id text not null default 'drums',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_key text not null,
  completed_at timestamptz not null default now(),
  constraint user_progress_user_item_unique unique (user_id, item_key)
);

alter table public.user_progress enable row level security;

drop policy if exists "progress_select_own" on public.user_progress;
create policy "progress_select_own"
  on public.user_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "progress_insert_own" on public.user_progress;
create policy "progress_insert_own"
  on public.user_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "progress_delete_own" on public.user_progress;
create policy "progress_delete_own"
  on public.user_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.user_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_key text not null,
  created_at timestamptz not null default now(),
  constraint user_favorites_user_item_unique unique (user_id, item_key)
);

alter table public.user_favorites enable row level security;

drop policy if exists "favorites_select_own" on public.user_favorites;
create policy "favorites_select_own"
  on public.user_favorites
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "favorites_insert_own" on public.user_favorites;
create policy "favorites_insert_own"
  on public.user_favorites
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "favorites_delete_own" on public.user_favorites;
create policy "favorites_delete_own"
  on public.user_favorites
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.user_progress to authenticated;
grant select, insert, delete on public.user_favorites to authenticated;


-- === supabase/migrations/002_subscriptions.sql ===
-- Subscriptions & automatic refund support (annual & lifetime plans)

create table if not exists public.user_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_type text not null check (plan_type in ('annual', 'lifetime')),
  status text not null check (status in ('active', 'refunded', 'canceled', 'expired')),
  provider text not null default 'webhook',
  external_order_id text,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  refunded_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists user_subscriptions_external_order_idx
  on public.user_subscriptions (external_order_id)
  where external_order_id is not null;

alter table public.user_subscriptions enable row level security;

drop policy if exists "subscriptions_select_own" on public.user_subscriptions;
create policy "subscriptions_select_own"
  on public.user_subscriptions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.user_subscriptions to authenticated;


-- === supabase/migrations/003_plans_and_webhooks.sql ===
-- Plans, user_plans (tipo_plano enum), user_sessions, webhook_raw_events

do $$
begin
  if not exists (select 1 from pg_type where typname = 'tipo_plano') then
    create type public.tipo_plano as enum ('anual', 'vitalicio');
  end if;
end $$;

create table if not exists public.planos (
  id public.tipo_plano primary key,
  nome text not null,
  duracao_dias integer,
  ativo boolean not null default true,
  created_at timestamptz not null default timezone('utc'::text, now())
);

insert into public.planos (id, nome, duracao_dias, ativo)
values
  ('anual', 'Assinatura Anual', 365, true),
  ('vitalicio', 'Acesso Vitalício', null, true)
on conflict (id) do nothing;

alter table public.planos enable row level security;

drop policy if exists "planos_select_all" on public.planos;
create policy "planos_select_all"
  on public.planos
  for select
  to anon, authenticated
  using (true);

grant select on public.planos to anon, authenticated;

create table if not exists public.user_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plano_id public.tipo_plano not null default 'anual',
  data_inicio timestamptz not null default timezone('utc'::text, now()),
  data_final timestamptz,
  status text not null default 'ativo' check (status in ('ativo', 'reembolsado', 'cancelado', 'expirado')),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  greenn_transaction_id text,
  constraint user_plans_user_unique unique (user_id)
);

create index if not exists user_plans_greenn_tx_idx
  on public.user_plans (greenn_transaction_id)
  where greenn_transaction_id is not null;

alter table public.user_plans enable row level security;

drop policy if exists "user_plans_select_own" on public.user_plans;
create policy "user_plans_select_own"
  on public.user_plans
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.user_plans to authenticated;

create table if not exists public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_label text not null default 'Navegador',
  last_seen_at timestamptz not null default timezone('utc'::text, now()),
  created_at timestamptz not null default timezone('utc'::text, now()),
  constraint user_sessions_user_device_unique unique (user_id, device_label)
);

alter table public.user_sessions enable row level security;

drop policy if exists "user_sessions_select_own" on public.user_sessions;
create policy "user_sessions_select_own"
  on public.user_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_sessions_insert_own" on public.user_sessions;
create policy "user_sessions_insert_own"
  on public.user_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_sessions_update_own" on public.user_sessions;
create policy "user_sessions_update_own"
  on public.user_sessions
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_sessions_delete_own" on public.user_sessions;
create policy "user_sessions_delete_own"
  on public.user_sessions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.user_sessions to authenticated;

create table if not exists public.webhook_raw_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'greenn',
  event_type text,
  payload jsonb not null,
  processed boolean not null default false,
  error_message text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.webhook_raw_events enable row level security;


-- === supabase/migrations/004_multilang_buyers_and_emails.sql ===
-- Multi-language buyers tables (buyers_pt, buyers_en, buyers_es, buyers_it)
-- and language column on profiles and user_plans.

alter table public.profiles
  add column if not exists language text not null default 'pt'
  check (language in ('pt', 'en', 'es', 'it'));

alter table public.user_plans
  add column if not exists language text not null default 'pt'
  check (language in ('pt', 'en', 'es', 'it'));

create table if not exists public.buyers_pt (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Estudante',
  plano_id text not null check (plano_id in ('anual', 'vitalicio')),
  status text not null default 'ativo' check (status in ('ativo', 'reembolsado', 'cancelado', 'expirado')),
  data_inicio timestamptz not null default timezone('utc'::text, now()),
  data_final timestamptz,
  greenn_transaction_id text,
  provider text not null default 'greenn',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.buyers_en (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Student',
  plano_id text not null check (plano_id in ('anual', 'vitalicio')),
  status text not null default 'ativo' check (status in ('ativo', 'reembolsado', 'cancelado', 'expirado')),
  data_inicio timestamptz not null default timezone('utc'::text, now()),
  data_final timestamptz,
  greenn_transaction_id text,
  provider text not null default 'greenn',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.buyers_es (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Estudiante',
  plano_id text not null check (plano_id in ('anual', 'vitalicio')),
  status text not null default 'ativo' check (status in ('ativo', 'reembolsado', 'cancelado', 'expirado')),
  data_inicio timestamptz not null default timezone('utc'::text, now()),
  data_final timestamptz,
  greenn_transaction_id text,
  provider text not null default 'greenn',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.buyers_it (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Studente',
  plano_id text not null check (plano_id in ('anual', 'vitalicio')),
  status text not null default 'ativo' check (status in ('ativo', 'reembolsado', 'cancelado', 'expirado')),
  data_inicio timestamptz not null default timezone('utc'::text, now()),
  data_final timestamptz,
  greenn_transaction_id text,
  provider text not null default 'greenn',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.buyers_pt enable row level security;
alter table public.buyers_en enable row level security;
alter table public.buyers_es enable row level security;
alter table public.buyers_it enable row level security;

drop policy if exists "Users can view own buyers_pt row" on public.buyers_pt;
create policy "Users can view own buyers_pt row"
  on public.buyers_pt for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view own buyers_en row" on public.buyers_en;
create policy "Users can view own buyers_en row"
  on public.buyers_en for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view own buyers_es row" on public.buyers_es;
create policy "Users can view own buyers_es row"
  on public.buyers_es for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view own buyers_it row" on public.buyers_it;
create policy "Users can view own buyers_it row"
  on public.buyers_it for select
  to authenticated
  using ((select auth.uid()) = user_id);

grant all on table public.buyers_pt, public.buyers_en, public.buyers_es, public.buyers_it to service_role;
grant select on table public.buyers_pt, public.buyers_en, public.buyers_es, public.buyers_it to authenticated;
