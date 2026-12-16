begin;
create table public.gestoria_leave_requests (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 kind text not null check(kind in ('vacation','permission','absence')),
 start_date date not null,
 end_date date not null check(end_date>=start_date),
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 created_at timestamptz not null default now(),
 decided_at timestamptz,
 decided_by uuid references auth.users(id)
);
alter table public.gestoria_leave_requests enable row level security;
revoke insert,update,delete on public.gestoria_leave_requests from anon,authenticated;
create policy leave_read on public.gestoria_leave_requests for select to authenticated using (
 exists(select 1 from public.gestoria_workers w where w.id=worker_id and
 (w.user_id=auth.uid() or exists(select 1 from public.gestoria_employers e where e.id=w.employer_id and e.owner_id=auth.uid()))));
create function public.gestoria_request_leave(p_worker uuid,p_kind text,p_start date,p_end date) returns uuid
language plpgsql security definer set search_path='' as $$
declare new_id uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.gestoria_workers where id=p_worker and user_id=auth.uid()) then raise exception 'Unauthorized'; end if;
 insert into public.gestoria_leave_requests(worker_id,kind,start_date,end_date) values(p_worker,p_kind,p_start,p_end) returning id into new_id;
 return new_id;
end; $$;
create function public.gestoria_decide_leave(p_id uuid,p_status text) returns uuid
language plpgsql security definer set search_path='' as $$
declare changed uuid;
begin
 if auth.uid() is null or p_status is null or p_status not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
 update public.gestoria_leave_requests r set status=p_status,decided_at=now(),decided_by=auth.uid()
 where r.id=p_id and r.status='pending' and exists(select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id where w.id=r.worker_id and e.owner_id=auth.uid()) returning r.id into changed;
 if changed is null then raise exception 'Request unavailable'; end if;
 return changed;
end; $$;
revoke all on function public.gestoria_request_leave(uuid,text,date,date) from public,anon;
revoke all on function public.gestoria_decide_leave(uuid,text) from public,anon;
grant execute on function public.gestoria_request_leave(uuid,text,date,date) to authenticated;
grant execute on function public.gestoria_decide_leave(uuid,text) to authenticated;
commit;
-- No medical diagnoses or attachments. Medical leave requires a separate restricted workflow.
-- Pending: cancellation, overlap checks, entitlement and holiday calendars by territory/convenio,
-- notifications, UI, audit and integration tests. Statutory leave is not discretionary vacation.
