begin;
create table public.gestoria_planned_shifts (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 status text not null default 'draft' check(status in ('draft','published','cancelled')),
 created_at timestamptz not null default now(),
 check(ends_at>starts_at)
);
create index gestoria_planned_shifts_worker_start on public.gestoria_planned_shifts(worker_id,starts_at);
alter table public.gestoria_planned_shifts enable row level security;
revoke all on public.gestoria_planned_shifts from anon,authenticated;
grant select on public.gestoria_planned_shifts to authenticated;
grant select,insert,update,delete on public.gestoria_planned_shifts to service_role;
create policy gestoria_shift_read on public.gestoria_planned_shifts for select to authenticated using (
 exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id
 where w.id=worker_id and (o.owner_id=auth.uid() or (w.user_id=auth.uid() and status='published')))
);
-- Separate rows support split shifts and overnight work.
-- Server-only writes must validate ownership, active employment, overlap,
-- approved leave, rest periods, applicable agreements and publication audit.
-- Planned shifts are not actual clock records.
commit;
