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
