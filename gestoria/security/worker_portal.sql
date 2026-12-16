-- Proposed Supabase migration; review before applying.
begin;
create schema if not exists gestoria;
create table gestoria.employments (
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null references auth.users(id),
 worker_id uuid not null references auth.users(id),
 active boolean not null default true,
 unique(employer_id,worker_id)
);
alter table gestoria.employments enable row level security;
create policy employment_read on gestoria.employments for select to authenticated using (auth.uid() = employer_id or auth.uid() = worker_id);
create table gestoria.worker_documents (
 id uuid primary key default gen_random_uuid(),
 employment_id uuid not null references gestoria.employments(id),
 title text not null,
 storage_path text not null unique,
 created_at timestamptz not null default now()
);
alter table gestoria.worker_documents enable row level security;
create policy document_read on gestoria.worker_documents for select to authenticated using (exists (select 1 from gestoria.employments e where e.id = employment_id and (e.employer_id = auth.uid() or e.worker_id = auth.uid())));
revoke all on schema gestoria from public, anon;
grant usage on schema gestoria to authenticated;
revoke all on all tables in schema gestoria from public, anon, authenticated;
grant select on gestoria.employments, gestoria.worker_documents to authenticated;
-- Writes require a trusted server validating employer membership and invitations.
-- Private storage bucket and object authorization must be configured separately.
commit;
