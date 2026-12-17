begin;
create table gestoria.employment_contracts (
 id uuid primary key default gen_random_uuid(),
 membership_id uuid not null references gestoria.memberships(id),
 start_date date not null,
 end_date date,
 contract_type text not null check(length(trim(contract_type)) between 1 and 120),
 weekly_hours numeric(5,2) not null check(weekly_hours > 0 and weekly_hours <= 168),
 created_at timestamptz not null default now(),
 check(end_date is null or end_date >= start_date)
);
alter table gestoria.employment_contracts enable row level security;
revoke all on gestoria.employment_contracts from public, anon, authenticated;
grant select on gestoria.employment_contracts to authenticated;
grant select,insert,update on gestoria.employment_contracts to service_role;
create policy contract_read on gestoria.employment_contracts for select to authenticated using (
 exists(select 1 from gestoria.memberships m join gestoria.employers e on e.id=m.employer_id where m.id=membership_id and e.owner_id=auth.uid())
 or exists(select 1 from gestoria.memberships m where m.id=membership_id and m.worker_id=auth.uid() and m.active)
);
create index employment_contract_membership_idx on gestoria.employment_contracts(membership_id);
-- Trusted server must validate employer ownership and applicable legal limits before writes.
-- Weekly hours bound is structural only, not a legal working-time limit.
-- Former-worker access, retention and overlapping contracts require review.
commit;
