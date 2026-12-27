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
