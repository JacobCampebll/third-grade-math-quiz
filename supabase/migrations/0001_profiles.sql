-- Child profiles for the signed-in parent. First name only.
-- Apply this once in the Supabase SQL editor for project tefhwaibxjbvlkpkqtfj:
-- https://supabase.com/dashboard/project/tefhwaibxjbvlkpkqtfj/sql/new
-- Do not run it against any other project. This file is not applied by the site.

begin;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  first_name text not null,
  created_at timestamptz not null default now(),
  constraint profiles_first_name_len check (
    char_length(first_name) between 1 and 40
    and first_name = trim(first_name)
    and first_name !~ '[[:space:]]'
    and first_name !~ '[[:cntrl:]]'
    and position('@' in first_name) = 0
    and first_name !~ '[0-9]'
  )
);

comment on table public.profiles is
  'Child practice profile for the signed-in parent. First name only.';

create index profiles_parent_id_idx on public.profiles (parent_id);

create unique index profiles_parent_name_key
  on public.profiles (parent_id, lower(first_name));

revoke all on table public.profiles from public, anon;

grant select, insert, update, delete on table public.profiles to authenticated;

alter table public.profiles enable row level security;

alter table public.profiles force row level security;

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = parent_id);

create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = parent_id);

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = parent_id)
  with check ((select auth.uid()) = parent_id);

create policy profiles_delete_own
  on public.profiles
  for delete
  to authenticated
  using ((select auth.uid()) = parent_id);

commit;
