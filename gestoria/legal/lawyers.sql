begin;
create table public.gestoria_legal_professionals (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 professional_name text not null check (char_length(professional_name) between 2 and 200),
 firm_name text,
 bar_association text not null,
 registration_number text not null,
 province text not null,
 specialties text[] not null check (cardinality(specialties)>0 and specialties <@ array['labor','inheritance','family','housing','commercial','consumer','administrative','social_security']::text[]),
 verified boolean not null default false,
 created_at timestamptz not null default now(),
 unique(bar_association,registration_number)
);
alter table public.gestoria_legal_professionals enable row level security;
alter table public.gestoria_legal_professionals force row level security;
revoke all on public.gestoria_legal_professionals from anon, authenticated;
grant select on public.gestoria_legal_professionals to authenticated;
grant insert (professional_name,firm_name,bar_association,registration_number,province,specialties) on public.gestoria_legal_professionals to authenticated;
create policy professional_own_read on public.gestoria_legal_professionals for select to authenticated using (user_id = (select auth.uid()));
create policy professional_register on public.gestoria_legal_professionals for insert to authenticated with check (user_id = (select auth.uid()) and verified = false);
-- Verification must be performed by an authorized backend after checking the bar register.
-- No public directory or access to client cases is granted by this migration.
commit;
