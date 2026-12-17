begin;
create table gestoria.worker_absences (
 id uuid primary key default gen_random_uuid(),
 membership_id uuid not null references gestoria.memberships(id),
 category text not null check(category in ('paid_leave','unpaid_leave','temporary_incapacity','other')),
 start_date date not null,
 end_date date,
 status text not null default 'recorded' check(status in ('recorded','confirmed','cancelled')),
 created_at timestamptz not null default now(),
 check(end_date is null or end_date>=start_date)
);
alter table gestoria.worker_absences enable row level security;
revoke all on gestoria.worker_absences from public,anon,authenticated;
grant select on gestoria.worker_absences to authenticated;
grant select,insert,update on gestoria.worker_absences to service_role;
create policy absence_read on gestoria.worker_absences for select to authenticated using (
 exists(select 1 from gestoria.memberships m join gestoria.employers e on e.id=m.employer_id where m.id=membership_id and e.owner_id=auth.uid())
 or exists(select 1 from gestoria.memberships m where m.id=membership_id and m.worker_id=auth.uid() and m.active)
);
create index worker_absence_membership_idx on gestoria.worker_absences(membership_id,start_date);
-- No diagnoses, medical reports or free-text health details stored.
-- Before activation: privacy/legal review, least-privilege employer roles, retention,
-- trusted write authorization, audit and statutory payroll treatment.
commit;
