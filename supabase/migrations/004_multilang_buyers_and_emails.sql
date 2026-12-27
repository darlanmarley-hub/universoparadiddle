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
