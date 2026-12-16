begin;
create table public.gestoria_self_employed_scenarios (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id),
 tax_year integer not null check(tax_year between 2000 and 2100),
 estimated_annual_net_income_cents bigint not null,
 proposed_monthly_base_cents bigint check(proposed_monthly_base_cents>0),
 activity_start date,
 created_at timestamptz not null default now()
);
create table public.gestoria_contribution_rules (
 id uuid primary key default gen_random_uuid(),
 tax_year integer not null,
 rule_code text not null,
 version text not null,
 effective_from date not null,
 effective_until date check(effective_until>=effective_from),
 source_url text not null check(source_url like 'https://%'),
 verified_at timestamptz not null,
 parameters jsonb not null check(jsonb_typeof(parameters)='object'),
 unique(tax_year,rule_code,version)
);
alter table public.gestoria_self_employed_scenarios enable row level security;
alter table public.gestoria_contribution_rules enable row level security;
revoke all on public.gestoria_self_employed_scenarios,public.gestoria_contribution_rules from anon,authenticated;
grant select on public.gestoria_self_employed_scenarios,public.gestoria_contribution_rules to authenticated;
create policy self_employed_self_read on public.gestoria_self_employed_scenarios for select to authenticated using(user_id=auth.uid());
create policy contribution_rules_read on public.gestoria_contribution_rules for select to authenticated using(true);
-- Server validates official TGSS rules, applicable income adjustments,
-- contribution bands, eligibility, effective dates and regularization.
-- No rates seeded, no pension estimate, no official enrollment or payment.
commit;
