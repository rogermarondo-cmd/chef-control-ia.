begin;
create function public.gestoria_clock_action(p_user uuid,p_worker uuid,p_action text)
returns public.gestoria_time_entries
language plpgsql security invoker set search_path='' as $$
declare result public.gestoria_time_entries;
begin
 -- Serialize clock actions for this membership.
 perform 1 from public.gestoria_workers where id=p_worker and user_id=p_user for update;
 if not found then raise exception 'Access denied'; end if;
 if p_action='start' then
  insert into public.gestoria_time_entries(worker_id,started_at)
  values(p_worker,clock_timestamp()) returning * into result;
 elsif p_action='finish' then
  update public.gestoria_time_entries set ended_at=clock_timestamp()
  where worker_id=p_worker and ended_at is null returning * into result;
  if not found then raise exception 'No open shift'; end if;
 else raise exception 'Invalid action';
 end if;
 return result;
end;
$$;
revoke all on function public.gestoria_clock_action(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.gestoria_clock_action(uuid,uuid,text) to service_role;
-- Server must derive p_user from verified session and validate active employment.
-- Existing membership schema does not yet model termination; do not enable
-- production clocking until employment lifecycle and retention are implemented.
commit;
