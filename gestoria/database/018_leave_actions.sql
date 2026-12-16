begin;
create function public.gestoria_request_leave(p_user uuid,p_worker uuid,p_start date,p_end date)
returns public.gestoria_leave_requests
language plpgsql security invoker set search_path='' as $$
declare r public.gestoria_leave_requests;
begin
 perform 1 from public.gestoria_workers where id=p_worker and user_id=p_user for update;
 if not found then raise exception 'Access denied'; end if;
 if p_start is null or p_end is null or p_end<p_start then raise exception 'Invalid dates'; end if;
 if exists(select 1 from public.gestoria_leave_requests where worker_id=p_worker and status in ('pending','approved') and start_date<=p_end and end_date>=p_start) then
 raise exception 'Overlapping request'; end if;
 insert into public.gestoria_leave_requests(worker_id,start_date,end_date,status) values(p_worker,p_start,p_end,'pending') returning * into r;
 return r;
end; $$;
create function public.gestoria_decide_leave(p_user uuid,p_request uuid,p_decision text)
returns public.gestoria_leave_requests
language plpgsql security invoker set search_path='' as $$
declare r public.gestoria_leave_requests;
begin
 if p_decision is null or p_decision not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
 update public.gestoria_leave_requests l set status=p_decision
 from public.gestoria_workers w,public.gestoria_organizations o
 where l.id=p_request and l.worker_id=w.id and w.organization_id=o.id and o.owner_id=p_user and l.status='pending'
 returning l.* into r;
 if not found then raise exception 'Request unavailable'; end if;
 return r;
end; $$;
revoke all on function public.gestoria_request_leave(uuid,uuid,date,date),public.gestoria_decide_leave(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.gestoria_request_leave(uuid,uuid,date,date),public.gestoria_decide_leave(uuid,uuid,text) to service_role;
-- Verify migration 004 column names and types before applying.
-- Server must derive p_user from authenticated session.
-- Entitlements, employment status, statutory leave types, audit history,
-- cancellation and notifications require further implementation.
commit;
