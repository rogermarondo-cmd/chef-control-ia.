-- Draft for a dedicated Supabase project. Review and test before applying.
begin;
create table public.gestoria_organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null
);
create table public.gestoria_memberships (
 organization_id uuid not null references public.gestoria_organizations(id),
 user_id uuid not null references auth.users(id),
 role text not null check (role in ('employer','worker')),
 primary key (organization_id,user_id)
);
create table public.gestoria_worker_documents (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 worker_id uuid not null,
 document_type text not null check (document_type in ('payroll','contract','other')),
 period date,
 created_at timestamptz not null default now(),
 foreign key (organization_id,worker_id) references public.gestoria_memberships(organization_id,user_id)
);
alter table public.gestoria_organizations enable row level security;
alter table public.gestoria_memberships enable row level security;
alter table public.gestoria_worker_documents enable row level security;
revoke all on public.gestoria_organizations,public.gestoria_memberships,public.gestoria_worker_documents from anon,authenticated;
grant select on public.gestoria_memberships,public.gestoria_worker_documents to authenticated;
create policy membership_self_read on public.gestoria_memberships for select to authenticated using (user_id = (select auth.uid()));
create policy worker_own_metadata_read on public.gestoria_worker_documents for select to authenticated using (
 worker_id = (select auth.uid()) and exists (
 select 1 from public.gestoria_memberships m where m.organization_id = gestoria_worker_documents.organization_id and m.user_id = (select auth.uid()) and m.role = 'worker'
 )
);
-- No client writes or file storage permissions. Employer operations, invitations,
-- membership revocation and document delivery require separate server implementation.
commit;
