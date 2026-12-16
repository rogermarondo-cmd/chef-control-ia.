-- Dedicated Gestoria Supabase project.
begin;
create table public.gestoria_income_tax_drafts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id),
 tax_year integer not null check(tax_year between 2000 and 2100),
 tax_region text not null,
 status text not null default 'draft' check(status in ('draft','reviewed')),
 created_at timestamptz not null default now(),
 unique(user_id,tax_year)
);
create table public.gestoria_income_tax_items (
 id uuid primary key default gen_random_uuid(),
 draft_id uuid not null references public.gestoria_income_tax_drafts(id) on delete cascade,
 item_code text not null,
 amount_cents bigint not null,
 unique(draft_id,item_code)
);
create table public.gestoria_tax_rule_sources (
 id uuid primary key default gen_random_uuid(),
 tax_year integer not null,
 jurisdiction text not null,
 rule_code text not null,
 source_url text not null check(source_url like 'https://%'),
 verified_at timestamptz not null,
 version text not null,
 unique(tax_year,jurisdiction,rule_code,version)
);
alter table public.gestoria_income_tax_drafts enable row level security;
alter table public.gestoria_income_tax_items enable row level security;
alter table public.gestoria_tax_rule_sources enable row level security;
revoke all on public.gestoria_income_tax_drafts,public.gestoria_income_tax_items,public.gestoria_tax_rule_sources from anon,authenticated;
grant select on public.gestoria_income_tax_drafts,public.gestoria_income_tax_items,public.gestoria_tax_rule_sources to authenticated;
create policy income_tax_self_read on public.gestoria_income_tax_drafts for select to authenticated using(user_id=auth.uid());
create policy income_tax_item_self_read on public.gestoria_income_tax_items for select to authenticated using(exists(select 1 from public.gestoria_income_tax_drafts d where d.id=draft_id));
create policy tax_rule_read on public.gestoria_tax_rule_sources for select to authenticated using(true);
-- Server-only writes. Validate identity, applicable territory, tax year and official rules.
-- Do not collect disability or other special-category personal data until lawful basis,
-- minimization, retention and appropriate security controls are established.
-- No tax rates, calculation engine, filing or employer access implemented.
commit;
