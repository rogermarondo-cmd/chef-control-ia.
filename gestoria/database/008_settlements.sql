-- Apply after 001 and 006.
begin;
create table public.gestoria_settlement_drafts (
 id uuid primary key default gen_random_uuid(),
 contract_id uuid not null references public.gestoria_contracts(id),
 termination_date date not null,
 termination_reason text not null,
 outstanding_salary_cents bigint not null default 0 check(outstanding_salary_cents>=0),
 unused_leave_cents bigint not null default 0 check(unused_leave_cents>=0),
 extra_pay_cents bigint not null default 0 check(extra_pay_cents>=0),
 compensation_cents bigint not null default 0 check(compensation_cents>=0),
 deductions_cents bigint not null default 0 check(deductions_cents>=0),
 total_cents bigint generated always as (outstanding_salary_cents+unused_leave_cents+extra_pay_cents+compensation_cents-deductions_cents) stored,
 created_at timestamptz not null default now(),
 unique(contract_id)
);
alter table public.gestoria_settlement_drafts enable row level security;
revoke all on public.gestoria_settlement_drafts from anon,authenticated;
grant select on public.gestoria_settlement_drafts to authenticated;
create policy settlement_owner_read on public.gestoria_settlement_drafts for select to authenticated using (exists(select 1 from public.gestoria_contracts c join public.gestoria_workers w on w.id=c.worker_id join public.gestoria_organizations o on o.id=w.organization_id where c.id=contract_id and o.owner_id=auth.uid()));
-- Server-only writes. Validate applicable law, agreement, tenure, salary bases,
-- termination reason, tax treatment and deductions before approval.
-- Draft amounts are not statutory calculations. No automatic dismissal or filing.
commit;
