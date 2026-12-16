-- Dedicated Gestoria Supabase project; after 001.
begin;
create table public.gestoria_time_entries (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 started_at timestamptz not null default now(),
 ended_at timestamptz check(ended_at>=started_at),
 created_at timestamptz not null default now()
);
create unique index gestoria_one_open_shift on public.gestoria_time_entries(worker_id) where ended_at is null;
create table public.gestoria_time_corrections (
 id uuid primary key default gen_random_uuid(),
 entry_id uuid not null references public.gestoria_time_entries(id),
 actor_id uuid not null references auth.users(id),
 previous_start timestamptz not null,
 previous_end timestamptz,
 new_start timestamptz not null,
 new_end timestamptz check(new_end>=new_start),
 reason text not null check(length(reason) between 1 and 500),
 created_at timestamptz not null default now()
);
alter table public.gestoria_time_entries enable row level security;
alter table public.gestoria_time_corrections enable row level security;
revoke all on public.gestoria_time_entries,public.gestoria_time_corrections from anon,authenticated;
grant select on public.gestoria_time_entries,public.gestoria_time_corrections to authenticated;
create policy time_worker_read on public.gestoria_time_entries for select to authenticated using (exists(select 1 from public.gestoria_workers w where w.id=worker_id and w.user_id=auth.uid()));
create policy time_owner_read on public.gestoria_time_entries for select to authenticated using (exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=worker_id and o.owner_id=auth.uid()));
create policy correction_read on public.gestoria_time_corrections for select to authenticated using (exists(select 1 from public.gestoria_time_entries t where t.id=entry_id));
-- Trusted server must validate active employment and session identity, use server timestamps,
-- reject overlapping shifts and atomically audit corrections. No client writes.
-- Retention, exports, breaks and statutory compliance require separate implementation.
commit;
