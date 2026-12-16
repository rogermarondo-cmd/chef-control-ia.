-- Dedicated Gestoria Supabase project; after 001.
begin;
create table public.gestoria_leave_requests (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 start_date date not null,
 end_date date not null check(end_date>=start_date),
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 created_at timestamptz not null default now()
);
alter table public.gestoria_leave_requests enable row level security;
revoke all on public.gestoria_leave_requests from anon, authenticated;
grant select on public.gestoria_leave_requests to authenticated;
create policy leave_worker_read on public.gestoria_leave_requests for select to authenticated using (
 exists(select 1 from public.gestoria_workers w where w.id=worker_id and w.user_id=auth.uid())
);
create policy leave_owner_read on public.gestoria_leave_requests for select to authenticated using (
 exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=worker_id and o.owner_id=auth.uid())
);
-- Server validates identity, ownership, active employment, overlapping requests,
-- leave entitlement and permitted status transitions before writes.
-- No direct client writes; no medical or other sensitive reasons collected.
commit;
