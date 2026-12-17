begin;
create function gestoria.request_leave(p_membership uuid,p_start date,p_end date)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
 if auth.uid() is null or p_start is null or p_end is null or p_end<p_start then raise exception 'Invalid request'; end if;
 perform 1 from gestoria.memberships where id=p_membership and worker_id=auth.uid() and active for update;
 if not found then raise exception 'Invalid request'; end if;
 if exists(select 1 from gestoria.leave_requests where membership_id=p_membership and status in ('pending','approved') and start_date<=p_end and end_date>=p_start) then raise exception 'Overlapping request'; end if;
 insert into gestoria.leave_requests(membership_id,start_date,end_date) values(p_membership,p_start,p_end) returning id into v_id;
 return v_id;
end;$$;
create function gestoria.decide_leave(p_request uuid,p_approve boolean)
returns void language plpgsql security definer set search_path='' as $$
declare v_member uuid;
begin
 if auth.uid() is null or p_approve is null then raise exception 'Invalid request'; end if;
 select r.membership_id into v_member from gestoria.leave_requests r join gestoria.memberships m on m.id=r.membership_id join gestoria.employers e on e.id=m.employer_id where r.id=p_request and e.owner_id=auth.uid() and m.active for update of m;
 if not found then raise exception 'Invalid request'; end if;
 -- Approval remains a manual employer decision; entitlement must be checked separately.
 update gestoria.leave_requests set status=case when p_approve then 'approved' else 'rejected' end,decided_at=clock_timestamp() where id=p_request and status='pending';
 if not found then raise exception 'Invalid request'; end if;
end;$$;
revoke all on function gestoria.request_leave(uuid,date,date),gestoria.decide_leave(uuid,boolean) from public,anon,authenticated;
grant execute on function gestoria.request_leave(uuid,date,date),gestoria.decide_leave(uuid,boolean) to authenticated;
commit;
-- Draft only. Test authorization, concurrency, entitlement and audit before release.
