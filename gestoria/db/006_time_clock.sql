-- Draft migration; requires 001. Test before deployment.
begin;
create table gestoria.clock_events (
 id bigint generated always as identity primary key,
 relationship_id uuid not null references gestoria.employment_relationships(id),
 event_type text not null check(event_type in ('in','out','break_start','break_end')),
 occurred_at timestamptz not null default clock_timestamp()
);
create index clock_events_relationship_idx on gestoria.clock_events(relationship_id,id desc);
alter table gestoria.clock_events enable row level security;
revoke all on gestoria.clock_events from public,anon,authenticated;
grant select on gestoria.clock_events to authenticated;
create policy clock_read on gestoria.clock_events for select to authenticated using (
 exists(select 1 from gestoria.employment_relationships e where e.id=clock_events.relationship_id)
);
create function gestoria.record_clock_event(p_relationship uuid,p_event text)
returns bigint language plpgsql security definer set search_path='' as $$
declare v_previous text; v_id bigint;
begin
 if auth.uid() is null or p_event is null then raise exception 'Clock unavailable'; end if;
 perform 1 from gestoria.employment_relationships e
 where e.id=p_relationship and e.worker_user_id=auth.uid() and e.status='active'
 for update;
 if not found then raise exception 'Clock unavailable'; end if;
 select event_type into v_previous from gestoria.clock_events
 where relationship_id=p_relationship order by id desc limit 1;
 if not coalesce((
 (coalesce(v_previous,'out')='out' and p_event='in')
 or (v_previous in ('in','break_end') and p_event in ('out','break_start'))
 or (v_previous='break_start' and p_event='break_end')
 ),false) then raise exception 'Invalid clock transition'; end if;
 insert into gestoria.clock_events(relationship_id,event_type)
 values(p_relationship,p_event) returning id into v_id;
 return v_id;
end;
$$;
revoke all on function gestoria.record_clock_event(uuid,text) from public,anon;
grant execute on function gestoria.record_clock_event(uuid,text) to authenticated;
-- Append-only client access. No GPS, biometrics or medical data.
-- Pending: auditable corrections, idempotency, offline handling, timezone-aware
-- reporting, overtime rules, retention and legal compliance review.
-- Test concurrent punches, cross-tenant access, invalid transitions and revocation.
commit;
