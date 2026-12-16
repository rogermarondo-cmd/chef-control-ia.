-- Supabase/PostgreSQL migration draft. Not deployed. Run in isolated test project first.
begin;
create schema if not exists gestoria;
revoke all on schema gestoria from public;
grant usage on schema gestoria to authenticated;
create table gestoria.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 kind text not null check (kind in ('autonom','empresa'))
);
create table gestoria.memberships (
 organization_id uuid references gestoria.organizations(id) not null,
 user_id uuid references auth.users(id) not null,
 role text not null check (role in ('owner','payroll')),
 primary key (organization_id,user_id)
);
create table gestoria.employment_relationships (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid references gestoria.organizations(id) not null,
 worker_user_id uuid references auth.users(id) not null,
 status text not null check (status in ('active','ended')),
 unique (organization_id,worker_user_id)
);
create table gestoria.payroll_documents (
 id uuid primary key default gen_random_uuid(),
 relationship_id uuid references gestoria.employment_relationships(id) not null,
 period date not null check (extract(day from period)=1),
 version integer not null default 1 check (version>0),
 status text not null default 'draft' check (status in ('draft','published','withdrawn')),
 private_object_key text not null unique,
 unique(relationship_id,period,version)
);
alter table gestoria.organizations enable row level security;
alter table gestoria.memberships enable row level security;
alter table gestoria.employment_relationships enable row level security;
alter table gestoria.payroll_documents enable row level security;
revoke all on all tables in schema gestoria from public, anon, authenticated;
grant select on all tables in schema gestoria to authenticated;
create policy own_memberships on gestoria.memberships for select to authenticated using (user_id=(select auth.uid()));
create policy own_relationships on gestoria.employment_relationships for select to authenticated using (
 worker_user_id=(select auth.uid()) or exists (select 1 from gestoria.memberships m where m.organization_id=employment_relationships.organization_id and m.user_id=(select auth.uid()))
);
create policy own_organizations on gestoria.organizations for select to authenticated using (
 exists (select 1 from gestoria.memberships m where m.organization_id=organizations.id and m.user_id=(select auth.uid()))
 or exists (select 1 from gestoria.employment_relationships e where e.organization_id=organizations.id and e.worker_user_id=(select auth.uid()))
);
create policy permitted_payroll on gestoria.payroll_documents for select to authenticated using (
 exists (select 1 from gestoria.employment_relationships e where e.id=payroll_documents.relationship_id and (
 (e.worker_user_id=(select auth.uid()) and payroll_documents.status='published')
 or exists (select 1 from gestoria.memberships m where m.organization_id=e.organization_id and m.user_id=(select auth.uid()))
 ))
);
-- No client write grants. Provisioning, invitations, publication and signed URLs
-- require separately authenticated and authorized server endpoints.
-- Object keys are identifiers, not credentials. Storage must remain private.
-- Do not expose this schema via API until integration and isolation tests pass.
commit;
