-- Supabase migration draft; apply only in a dedicated Gestoria project after testing.
begin;
create table public.gestoria_employers (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id),
 display_name text not null
);
create table public.gestoria_workers (
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null references public.gestoria_employers(id),
 user_id uuid references auth.users(id),
 display_name text not null,
 unique(employer_id,user_id)
);
create table public.gestoria_documents (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 title text not null,
 kind text not null check(kind in ('payroll','contract','other')),
 created_at timestamptz not null default now()
);
alter table public.gestoria_employers enable row level security;
alter table public.gestoria_workers enable row level security;
alter table public.gestoria_documents enable row level security;
create policy employer_owner on public.gestoria_employers for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy worker_owner on public.gestoria_workers for all to authenticated using(exists(select 1 from public.gestoria_employers e where e.id=employer_id and e.owner_id=auth.uid())) with check(exists(select 1 from public.gestoria_employers e where e.id=employer_id and e.owner_id=auth.uid()));
create policy worker_self on public.gestoria_workers for select to authenticated using(user_id=auth.uid());
create policy document_owner on public.gestoria_documents for all to authenticated using(exists(select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id where w.id=worker_id and e.owner_id=auth.uid())) with check(exists(select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id where w.id=worker_id and e.owner_id=auth.uid()));
create policy document_worker on public.gestoria_documents for select to authenticated using(exists(select 1 from public.gestoria_workers w where w.id=worker_id and w.user_id=auth.uid()));
-- No document bytes or invitation secrets in this schema. Private storage and verified server-side invitation flow are separate pending tasks.
commit;
