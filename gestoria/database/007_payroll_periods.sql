-- Apply after 001 and 006 in dedicated Supabase project.
begin;
alter table public.gestoria_contracts add constraint gestoria_contract_worker_unique unique(id,worker_id);
create table public.gestoria_payroll_drafts (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 contract_id uuid not null,
 period date not null check(extract(day from period)=1),
 ordinary_hours numeric(8,2) not null default 0 check(ordinary_hours>=0),
 overtime_hours numeric(8,2) not null default 0 check(overtime_hours>=0),
 gross_cents bigint not null check(gross_cents>=0),
 employee_contribution_cents bigint not null check(employee_contribution_cents>=0),
 withholding_cents bigint not null check(withholding_cents>=0),
 employer_contribution_cents bigint not null check(employer_contribution_cents>=0),
 net_cents bigint generated always as (gross_cents-employee_contribution_cents-withholding_cents) stored,
 employer_cost_cents bigint generated always as (gross_cents+employer_contribution_cents) stored,
 created_at timestamptz not null default now(),
 foreign key(contract_id,worker_id) references public.gestoria_contracts(id,worker_id),
 unique(worker_id,contract_id,period),
 check(employee_contribution_cents+withholding_cents<=gross_cents)
);
alter table public.gestoria_payroll_drafts enable row level security;
revoke all on public.gestoria_payroll_drafts from anon,authenticated;
grant select on public.gestoria_payroll_drafts to authenticated;
create policy payroll_owner_read on public.gestoria_payroll_drafts for select to authenticated using (exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=worker_id and o.owner_id=auth.uid()));
-- Drafts visible only to employer. Server validates contract dates, working time,
-- applicable collective agreement, contribution bases, tax and other adjustments.
-- Simplified amounts only; no official payroll calculation or submission.
-- Final publication requires a separate validated workflow.
commit;
