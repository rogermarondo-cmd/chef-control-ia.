-- Draft migration. Requires 001. No official labor filings.
begin;
create table gestoria.contract_records (
 id uuid primary key default gen_random_uuid(),
 relationship_id uuid not null references gestoria.employment_relationships(id),
 start_date date not null,
 end_date date,
 contract_type text not null,
 weekly_hours numeric(5,2) not null check(weekly_hours>0 and weekly_hours<=168),
 check(end_date is null or end_date>=start_date)
);
create table gestoria.leave_requests (
 id uuid primary key default gen_random_uuid(),
 relationship_id uuid not null references gestoria.employment_relationships(id),
 start_date date not null,
 end_date date not null,
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 created_at timestamptz not null default now(),
 check(end_date>=start_date)
);
alter table gestoria.contract_records enable row level security;
alter table gestoria.leave_requests enable row level security;
revoke all on gestoria.contract_records,gestoria.leave_requests from public,anon,authenticated;
grant select on gestoria.contract_records,gestoria.leave_requests to authenticated;
create policy contract_read on gestoria.contract_records for select to authenticated using (
 exists(select 1 from gestoria.employment_relationships e where e.id=contract_records.relationship_id)
);
create policy leave_read on gestoria.leave_requests for select to authenticated using (
 exists(select 1 from gestoria.employment_relationships e where e.id=leave_requests.relationship_id)
);
-- Above policies rely on relationship RLS from 001.
create function gestoria.request_vacation(p_relationship uuid,p_start date,p_end date)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
 if auth.uid() is null or p_start is null or p_end is null or p_end<p_start
 or not exists(select 1 from gestoria.employment_relationships e
 where e.id=p_relationship and e.worker_user_id=auth.uid() and e.status='active')
 then raise exception 'Request unavailable'; end if;
 insert into gestoria.leave_requests(relationship_id,start_date,end_date)
 values(p_relationship,p_start,p_end) returning id into v_id;
 return v_id;
end;
$$;
revoke all on function gestoria.request_vacation(uuid,date,date) from public,anon;
grant execute on function gestoria.request_vacation(uuid,date,date) to authenticated;
-- Approval, entitlement, overlap checks, applicable collective agreements,
-- holiday calendars and audit workflow remain pending. No medical details
-- are collected; sickness absence requires separate restricted design.
commit;
