begin;
create table public.gestoria_time_events (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 event_type text not null check(event_type in ('in','out')),
 recorded_at timestamptz not null default clock_timestamp()
);
create index on public.gestoria_time_events(worker_id,recorded_at);
alter table public.gestoria_time_events enable row level security;
revoke insert,update,delete on public.gestoria_time_events from anon,authenticated;
create policy time_read on public.gestoria_time_events for select to authenticated using (
 exists(select 1 from public.gestoria_workers w where w.id=worker_id and
 (w.user_id=auth.uid() or exists(select 1 from public.gestoria_employers e where e.id=w.employer_id and e.owner_id=auth.uid()))));
create function public.gestoria_clock(p_worker uuid,p_event text) returns timestamptz
language plpgsql security definer set search_path='' as $$
declare last_event text; stamp timestamptz;
begin
 if auth.uid() is null or p_event is null or p_event not in ('in','out') then raise exception 'Invalid event'; end if;
 perform 1 from public.gestoria_workers where id=p_worker and user_id=auth.uid() for update;
 if not found then raise exception 'Unauthorized'; end if;
 select event_type into last_event from public.gestoria_time_events where worker_id=p_worker order by recorded_at desc,id desc limit 1;
 if (p_event='in' and last_event='in') or (p_event='out' and last_event is distinct from 'in') then raise exception 'Invalid event sequence'; end if;
 insert into public.gestoria_time_events(worker_id,event_type) values(p_worker,p_event) returning recorded_at into stamp;
 return stamp;
end; $$;
revoke all on function public.gestoria_clock(uuid,text) from public,anon;
grant execute on function public.gestoria_clock(uuid,text) to authenticated;
commit;
-- Pending: audited corrections, breaks, timezone-aware reports, retention, overtime
-- classification by contract/convenio, export and integration tests. Not production-ready.
