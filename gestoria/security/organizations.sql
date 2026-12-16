-- Apply only to an isolated Supabase test project after migration review.
begin;
create schema if not exists gestoria;
create table gestoria.organizations (
 id uuid primary key default gen_random_uuid(),
 legal_name text not null check(length(trim(legal_name)) between 1 and 250),
 kind text not null check(kind in ('autonomo','empresa')),
 created_at timestamptz not null default now()
);
create table gestoria.organization_memberships (
 organization_id uuid not null references gestoria.organizations(id),
 user_id uuid not null references auth.users(id),
 role text not null check(role in ('owner','accountant','payroll_manager','worker')),
 active boolean not null default true,
 primary key(organization_id,user_id,role)
);
alter table gestoria.organizations enable row level security;
alter table gestoria.organization_memberships enable row level security;
revoke all on gestoria.organizations,gestoria.organization_memberships from public,anon,authenticated;
grant usage on schema gestoria to authenticated;
grant select on gestoria.organizations,gestoria.organization_memberships to authenticated;
create policy membership_self_read on gestoria.organization_memberships for select to authenticated using(user_id=auth.uid() and active);
create policy organization_member_read on gestoria.organizations for select to authenticated using(exists(select 1 from gestoria.organization_memberships m where m.organization_id=organizations.id and m.user_id=auth.uid() and m.active));
-- No client writes. Trusted server must validate organization creation and role changes.
-- Existing employment records are user-scoped; organization migration requires explicit mapping.
commit;
