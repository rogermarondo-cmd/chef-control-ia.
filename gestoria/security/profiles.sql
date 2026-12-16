-- Draft Supabase migration, not applied.
begin;
create schema if not exists gestoria;
create table gestoria.client_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check(length(trim(display_name)) between 1 and 120),
 preferred_language text not null default 'ca' check(preferred_language in ('ca','es','eu','gl')),
 created_at timestamptz not null default now()
);
alter table gestoria.client_profiles enable row level security;
revoke all on gestoria.client_profiles from public,anon,authenticated;
grant usage on schema gestoria to authenticated;
grant select on gestoria.client_profiles to authenticated;
grant insert(user_id,display_name,preferred_language) on gestoria.client_profiles to authenticated;
grant update(display_name,preferred_language) on gestoria.client_profiles to authenticated;
create policy profile_read on gestoria.client_profiles for select to authenticated using(user_id=auth.uid());
create policy profile_create on gestoria.client_profiles for insert to authenticated with check(user_id=auth.uid());
create policy profile_update on gestoria.client_profiles for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
-- Authentication provider must enforce email confirmation before granting sessions.
-- Roles and subscription status are deliberately excluded from client-writable profiles.
commit;
