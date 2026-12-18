-- Supabase migration; apply only after staging review.
begin;
create table public.gestoria_legal_cases (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 audience text not null check (audience in ('individual','self_employed','company')),
 area text not null check (area in ('labor','inheritance','family','housing','commercial','consumer','administrative','social_security')),
 summary text not null check (char_length(summary) between 1 and 10000),
 created_at timestamptz not null default now()
);
alter table public.gestoria_legal_cases enable row level security;
alter table public.gestoria_legal_cases force row level security;
revoke all on public.gestoria_legal_cases from anon, authenticated;
grant select, insert, delete on public.gestoria_legal_cases to authenticated;
create policy legal_owner_read on public.gestoria_legal_cases for select to authenticated using (owner_id = (select auth.uid()));
create policy legal_owner_create on public.gestoria_legal_cases for insert to authenticated with check (owner_id = (select auth.uid()));
create policy legal_owner_delete on public.gestoria_legal_cases for delete to authenticated using (owner_id = (select auth.uid()));
-- No employer, organization membership or lawyer access is granted.
-- Referral and document sharing require a separate reviewed authorization flow.
commit;
