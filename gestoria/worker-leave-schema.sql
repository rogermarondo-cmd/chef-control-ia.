begin;
create table gestoria.leave_requests (
 id uuid primary key default gen_random_uuid(),
 membership_id uuid not null references gestoria.memberships(id),
 start_date date not null,
 end_date date not null,
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 created_at timestamptz not null default now(),
 decided_at timestamptz,
 check(end_date >= start_date),
 check((status='pending' and decided_at is null) or (status<>'pending' and decided_at is not null))
);
alter table gestoria.leave_requests enable row level security;
revoke all on gestoria.leave_requests from public, anon, authenticated;
grant select on gestoria.leave_requests to authenticated;
grant select,insert,update on gestoria.leave_requests to service_role;
create policy leave_read on gestoria.leave_requests for select to authenticated using (
 exists(select 1 from gestoria.memberships m join gestoria.employers e on e.id=m.employer_id where m.id=membership_id and e.owner_id=auth.uid())
 or exists(select 1 from gestoria.memberships m where m.id=membership_id and m.worker_id=auth.uid() and m.active)
);
create index leave_membership_dates_idx on gestoria.leave_requests(membership_id,start_date,end_date);
-- Server must authorize all writes, enforce transitions, prevent overlapping approved leave
-- and calculate entitlement from applicable agreement, calendar and employment history.
-- No automatic statutory entitlement assumed.
commit;
