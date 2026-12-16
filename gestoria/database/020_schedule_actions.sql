begin;
create function public.gestoria_create_shift(p_user uuid,p_worker uuid,p_start timestamptz,p_end timestamptz)
returns public.gestoria_planned_shifts
language plpgsql security invoker set search_path='' as $$
declare r public.gestoria_planned_shifts;
begin
 perform 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=p_worker and o.owner_id=p_user for update of w;
 if not found then raise exception 'Access denied'; end if;
 if p_start is null or p_end is null or p_end<=p_start then raise exception 'Invalid shift'; end if;
 if exists(select 1 from public.gestoria_planned_shifts s where s.worker_id=p_worker and s.status<>'cancelled' and s.starts_at<p_end and s.ends_at>p_start) then raise exception 'Overlapping shift'; end if;
 insert into public.gestoria_planned_shifts(worker_id,starts_at,ends_at) values(p_worker,p_start,p_end) returning * into r;
 return r;
end; $$;
create function public.gestoria_publish_shift(p_user uuid,p_shift uuid)
returns public.gestoria_planned_shifts
language plpgsql security invoker set search_path='' as $$
declare r public.gestoria_planned_shifts;
begin
 update public.gestoria_planned_shifts s set status='published'
 from public.gestoria_workers w,public.gestoria_organizations o
 where s.id=p_shift and s.worker_id=w.id and w.organization_id=o.id and o.owner_id=p_user and s.status='draft'
 returning s.* into r;
 if not found then raise exception 'Shift unavailable'; end if;
 return r;
end; $$;
revoke all on function public.gestoria_create_shift(uuid,uuid,timestamptz,timestamptz),public.gestoria_publish_shift(uuid,uuid) from public,anon,authenticated;
grant execute on function public.gestoria_create_shift(uuid,uuid,timestamptz,timestamptz),public.gestoria_publish_shift(uuid,uuid) to service_role;
-- Do not expose before server verifies active employment, approved leave,
-- rest periods, applicable agreements and records publication audit.
-- Derive p_user from verified session; all writers must use consistent locking.
commit;
