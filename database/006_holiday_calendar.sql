begin;
create table public.gestoria_holidays (
 id uuid primary key default gen_random_uuid(),
 holiday_date date not null,
 name text not null,
 scope text not null check(scope in ('national','regional','municipal')),
 region_code text not null default '',
 municipality_code text not null default '',
 source_url text not null check(source_url like 'https://%'),
 verified_at timestamptz,
 check((scope='national' and region_code='' and municipality_code='') or
 (scope='regional' and region_code<>'' and municipality_code='') or
 (scope='municipal' and region_code<>'' and municipality_code<>'')),
 unique(holiday_date,scope,region_code,municipality_code)
);
alter table public.gestoria_holidays enable row level security;
revoke insert,update,delete on public.gestoria_holidays from anon,authenticated;
create policy verified_holidays_read on public.gestoria_holidays for select to authenticated using(verified_at is not null);
create function public.gestoria_calendar(p_year integer,p_region text,p_municipality text)
returns table(holiday_date date,holiday_names text, sources text[])
language sql stable security invoker set search_path='' as $$
 select h.holiday_date,string_agg(distinct h.name,' / ' order by h.name),array_agg(distinct h.source_url)
 from public.gestoria_holidays h
 where h.verified_at is not null and extract(year from h.holiday_date)=p_year
 and (h.scope='national' or (h.region_code=p_region and (h.scope='regional' or h.municipality_code=p_municipality)))
 group by h.holiday_date order by h.holiday_date
$$;
revoke all on function public.gestoria_calendar(integer,text,text) from public,anon;
grant execute on function public.gestoria_calendar(integer,text,text) to authenticated;
commit;
-- No holiday dates seeded. Import complete official annual calendars from BOE,
-- regional gazettes and local authorities; handle territorial substitutions and
-- publication revisions. Empty results do not imply no holidays.
-- Pending: completeness checks, workplace location, shift calendars and UI tests.
