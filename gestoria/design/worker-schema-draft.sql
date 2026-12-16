-- PROPOSAL ONLY: run in isolated test project after review; no production data.
begin;
create schema gestoria;
revoke all on schema gestoria from public, anon, authenticated;
create table gestoria.organizations (
 id uuid primary key default gen_random_uuid(),
 legal_type text not null check (legal_type in ('autonom','company')),
 created_at timestamptz not null default now()
);
create table gestoria.memberships (
 organization_id uuid references gestoria.organizations not null,
 user_id uuid references auth.users not null,
 role text not null check (role in ('owner','payroll_manager')),
 active boolean not null default false,
 primary key (organization_id,user_id)
);
create table gestoria.employment (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid references gestoria.organizations not null,
 worker_user_id uuid references auth.users,
 start_date date not null,
 end_date date,
 check(end_date is null or end_date >= start_date),
 unique(organization_id,id)
);
create table gestoria.documents (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 employment_id uuid not null,
 kind text not null check(kind in ('payroll','contract','certificate')),
 period date,
 private_object_key text not null unique,
 published_at timestamptz,
 foreign key(organization_id,employment_id) references gestoria.employment(organization_id,id)
);
create table gestoria.leave_requests (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 employment_id uuid not null,
 start_date date not null,
 end_date date not null check(end_date >= start_date),
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 foreign key(organization_id,employment_id) references gestoria.employment(organization_id,id)
);
alter table gestoria.organizations enable row level security;
alter table gestoria.memberships enable row level security;
alter table gestoria.employment enable row level security;
alter table gestoria.documents enable row level security;
alter table gestoria.leave_requests enable row level security;
alter table gestoria.organizations force row level security;
alter table gestoria.memberships force row level security;
alter table gestoria.employment force row level security;
alter table gestoria.documents force row level security;
alter table gestoria.leave_requests force row level security;
revoke all on all tables in schema gestoria from public, anon, authenticated;
-- Intentionally no client grants or allow policies yet. Add reviewed policies,
-- invitation workflow, private storage authorization and isolation tests separately.
commit;
