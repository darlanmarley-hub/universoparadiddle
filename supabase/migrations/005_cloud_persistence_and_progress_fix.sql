-- =========================================================================
-- 005_cloud_persistence_and_progress_fix.sql
-- Garante persistência completa do progresso do aluno e preferências na nuvem
-- =========================================================================

-- 1. Corrigir permissão de UPDATE em user_progress para que upsert() nunca falhe
drop policy if exists "progress_update_own" on public.user_progress;
create policy "progress_update_own"
  on public.user_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant update on public.user_progress to authenticated;

-- 2. Adicionar coluna JSONB preferences em profiles para salvar estado completo do app
--    (manulação, último módulo/seção/exercício aberto, kit de bateria, aviso de instalação)
alter table public.profiles
  add column if not exists preferences jsonb not null default '{}'::jsonb;
