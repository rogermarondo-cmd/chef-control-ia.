begin;
create table public.gestoria_formation_cases (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id),
 proposed_name text,
 legal_form text not null check(legal_form in ('autonomo','SL','SA','sociedad_civil','cooperativa','other')),
 territory text not null,
 founders integer not null check(founders>0),
 proposed_capital_cents bigint check(proposed_capital_cents>=0),
 created_at timestamptz not null default now()
);
create table public.gestoria_formation_steps (
 id uuid primary key default gen_random_uuid(),
 case_id uuid not null references public.gestoria_formation_cases(id) on delete cascade,
 step_code text not null,
 status text not null default 'pending' check(status in ('pending','completed','not_applicable')),
 estimated_cost_cents bigint check(estimated_cost_cents>=0),
 source_url text not null check(source_url like 'https://%'),
 verified_at timestamptz not null,
 unique(case_id,step_code)
);
alter table public.gestoria_formation_cases enable row level security;
alter table public.gestoria_formation_steps enable row level security;
revoke all on public.gestoria_formation_cases,public.gestoria_formation_steps from anon,authenticated;
grant select on public.gestoria_formation_cases,public.gestoria_formation_steps to authenticated;
create policy formation_self_read on public.gestoria_formation_cases for select to authenticated using(user_id=auth.uid());
create policy formation_step_self_read on public.gestoria_formation_steps for select to authenticated using(exists(select 1 from public.gestoria_formation_cases c where c.id=case_id));
-- Trusted server validates ownership, jurisdiction, legal form requirements,
-- official sources and current costs. No actual incorporation or filing.
commit;
