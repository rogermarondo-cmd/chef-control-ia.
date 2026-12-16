begin;
create table public.gestoria_shifts (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 starts_at timestamptz not null,
 ends_at timestamptz not null check(ends_at>starts_at),
 unpaid_break_minutes integer not null default 0 check(unpaid_break_minutes>=0),
 published boolean not null default false,
 check(unpaid_break_minutes*60 < extract(epoch from ends_at-starts_at))
);
create index on public.gestoria_shifts(worker_id,starts_at);
alter table public.gestoria_shifts enable row level security;
create policy shift_employer on public.gestoria_shifts for all to authenticated using (
 exists(select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id where w.id=worker_id and e.owner_id=auth.uid())
) with check (
 exists(select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id where w.id=worker_id and e.owner_id=auth.uid())
);
create policy shift_worker on public.gestoria_shifts for select to authenticated using (
 published and exists(select 1 from public.gestoria_workers w where w.id=worker_id and w.user_id=auth.uid())
);
commit;
-- Separate rows support split shifts; timestamps support overnight shifts.
-- Pending: overlap prevention, publication audit, rest and break validation,
-- contractual hours, collective agreements, overtime classification, notifications,
-- timezone-aware weekly totals, UI and integration tests.
