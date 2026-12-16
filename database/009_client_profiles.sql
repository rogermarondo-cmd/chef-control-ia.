-- Draft migration; review and test before applying to Supabase.
begin;
create table public.gestoria_client_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 1 and 120),
 language text not null default 'ca' check (language in ('ca','es','eu','gl')),
 created_at timestamptz not null default now()
);
create table public.gestoria_onboarding_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 requested_kind text not null check (requested_kind in ('particular','autonom','empresa')),
 created_at timestamptz not null default now(),
 unique(user_id, requested_kind)
);
alter table public.gestoria_client_profiles enable row level security;
alter table public.gestoria_onboarding_requests enable row level security;
revoke all on public.gestoria_client_profiles, public.gestoria_onboarding_requests from anon, authenticated;
grant select, insert on public.gestoria_client_profiles, public.gestoria_onboarding_requests to authenticated;
grant update(display_name,language) on public.gestoria_client_profiles to authenticated;
create policy profile_read on public.gestoria_client_profiles for select to authenticated using (auth.uid()=user_id);
create policy profile_insert on public.gestoria_client_profiles for insert to authenticated with check (auth.uid()=user_id);
create policy profile_update on public.gestoria_client_profiles for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy request_read on public.gestoria_onboarding_requests for select to authenticated using (auth.uid()=user_id);
create policy request_insert on public.gestoria_onboarding_requests for insert to authenticated with check (auth.uid()=user_id);
-- Requests are preferences only, never authorization or paid entitlements.
-- Worker access must come from verified employer invitation and membership.
-- No client may assign employer, administrator or premium privileges through these tables.
commit;
