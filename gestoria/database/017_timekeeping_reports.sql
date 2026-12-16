begin;
create function public.gestoria_worked_time_report(p_worker uuid,p_from timestamptz,p_until timestamptz)
returns table(entry_id uuid,segment_start timestamptz,segment_end timestamptz,worked_seconds numeric)
language plpgsql stable security invoker set search_path='' as $$
begin
 if p_from is null or p_until is null or p_until<=p_from or p_until-p_from>interval '32 days' then
  raise exception 'Invalid reporting period';
 end if;
 return query
 select t.id,greatest(t.started_at,p_from),least(t.ended_at,p_until),
 extract(epoch from least(t.ended_at,p_until)-greatest(t.started_at,p_from))
 from public.gestoria_time_entries t
 where t.worker_id=p_worker and t.ended_at is not null
 and t.started_at<p_until and t.ended_at>p_from
 order by t.started_at,t.id;
end;
$$;
revoke all on function public.gestoria_worked_time_report(uuid,timestamptz,timestamptz) from public,anon;
grant execute on function public.gestoria_worked_time_report(uuid,timestamptz,timestamptz) to authenticated;
-- Existing time-entry RLS restricts report to authorized worker or owner.
-- Caller supplies local month boundaries converted to UTC (including DST).
-- Open shifts excluded; separately flag them before payroll review.
-- Overlaps must be checked before summing. No overtime classification,
-- statutory export, payroll publication or legal compliance certification.
commit;
