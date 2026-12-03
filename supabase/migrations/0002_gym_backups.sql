-- One Brain Gym backup per child profile, for the signed-in parent.
-- Apply this once in the Supabase SQL editor for project tefhwaibxjbvlkpkqtfj:
-- https://supabase.com/dashboard/project/tefhwaibxjbvlkpkqtfj/sql/new
-- Do not run it against any other project. This file is not applied by the site.

begin;

create table public.gym_backups (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint gym_backups_data_size check (pg_column_size(data) < 200000)
);

comment on table public.gym_backups is
  'Copy of one child''s Brain Gym progress (stars, levels, words). No answers text, no last name.';

create index gym_backups_parent_id_idx on public.gym_backups (parent_id);

revoke all on table public.gym_backups from public, anon;

grant select, insert, update, delete on table public.gym_backups to authenticated;

alter table public.gym_backups enable row level security;

alter table public.gym_backups force row level security;

create policy gym_backups_select_own
  on public.gym_backups
  for select
  to authenticated
  using ((select auth.uid()) = parent_id);

create policy gym_backups_insert_own
  on public.gym_backups
  for insert
  to authenticated
  with check (
    (select auth.uid()) = parent_id
    and exists (
      select 1 from public.profiles
      where profiles.id = profile_id and profiles.parent_id = (select auth.uid())
    )
  );

create policy gym_backups_update_own
  on public.gym_backups
  for update
  to authenticated
  using ((select auth.uid()) = parent_id)
  with check ((select auth.uid()) = parent_id);

create policy gym_backups_delete_own
  on public.gym_backups
  for delete
  to authenticated
  using ((select auth.uid()) = parent_id);

commit;
