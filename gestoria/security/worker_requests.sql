-- Staging migration; requires worker_portal.sql.
begin;
create table gestoria.worker_requests (
 id uuid primary key default gen_random_uuid(),
 employment_id uuid not null references gestoria.employments(id),
 kind text not null check(kind in ('holiday','overtime','public_holiday_work','absence')),
 start_date date not null,
 end_date date not null,
 minutes integer check(minutes>0),
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 created_at timestamptz not null default now(),
 decided_at timestamptz,
 check(end_date>=start_date),
 check(kind<>'overtime' or minutes is not null)
);
alter table gestoria.worker_requests enable row level security;
revoke all on gestoria.worker_requests from public,anon,authenticated;
grant select on gestoria.worker_requests to authenticated;
grant select,insert,update on gestoria.worker_requests to service_role;
create policy worker_request_read on gestoria.worker_requests for select to authenticated using(exists(select 1 from gestoria.employments e where e.id=employment_id and (e.worker_id=auth.uid() or e.employer_id=auth.uid())));
-- Trusted backend must derive worker identity from verified session and validate active employment.
-- Employer decisions require ownership checks and atomic pending-state transitions.
-- No medical diagnoses or certificates in this table; medical documents require separate controls.
-- Approval does not determine statutory entitlement or payroll compensation.
commit;
