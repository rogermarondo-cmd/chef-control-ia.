-- Draft Supabase migration. Review and test before applying; no production data.
begin;
create schema if not exists gestoria;
create table gestoria.employers (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id)
);
create table gestoria.memberships (
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null references gestoria.employers(id),
 worker_id uuid not null references auth.users(id),
 active boolean not null default true,
 unique(employer_id,worker_id)
);
create table gestoria.documents (
 id uuid primary key default gen_random_uuid(),
 membership_id uuid not null references gestoria.memberships(id),
 title text not null,
 period date not null,
 created_at timestamptz not null default now()
);
alter table gestoria.employers enable row level security;
alter table gestoria.memberships enable row level security;
alter table gestoria.documents enable row level security;
create policy employer_read on gestoria.employers for select to authenticated using (owner_id=auth.uid());
create policy membership_read on gestoria.memberships for select to authenticated using (worker_id=auth.uid() or exists(select 1 from gestoria.employers e where e.id=employer_id and e.owner_id=auth.uid()));
create policy document_read on gestoria.documents for select to authenticated using (exists(select 1 from gestoria.memberships m where m.id=membership_id and ((m.worker_id=auth.uid() and m.active) or exists(select 1 from gestoria.employers e where e.id=m.employer_id and e.owner_id=auth.uid()))));
revoke all on schema gestoria from public;
grant usage on schema gestoria to authenticated;
grant select on all tables in schema gestoria to authenticated;
-- No client writes. Invitation acceptance and document uploads require trusted server endpoints.
-- PDF storage policies, former-worker access/retention, audit logs and integration tests remain pending.
commit;
