-- Draft reference catalog; no actual wage rates are seeded.
begin;
create table gestoria.collective_agreements (
 id uuid primary key default gen_random_uuid(),
 official_code text not null,
 title text not null,
 territorial_scope text not null,
 functional_scope text not null,
 valid_from date not null,
 valid_until date,
 official_source_url text not null check(official_source_url like 'https://%'),
 verified_at timestamptz,
 unique(official_code,valid_from),
 check(valid_until is null or valid_until>=valid_from)
);
create table gestoria.agreement_wage_tables (
 id uuid primary key default gen_random_uuid(),
 agreement_id uuid not null references gestoria.collective_agreements(id),
 professional_category text not null,
 effective_from date not null,
 effective_until date,
 base_amount_eur numeric(12,2) not null check(base_amount_eur>=0),
 amount_period text not null check(amount_period in ('hour','day','month','year')),
 payments_per_year numeric(5,2) check(payments_per_year>0),
 source_url text not null check(source_url like 'https://%'),
 verified_at timestamptz,
 check(effective_until is null or effective_until>=effective_from)
);
alter table gestoria.collective_agreements enable row level security;
alter table gestoria.agreement_wage_tables enable row level security;
revoke all on gestoria.collective_agreements,gestoria.agreement_wage_tables from public,anon,authenticated;
grant select on gestoria.collective_agreements,gestoria.agreement_wage_tables to authenticated;
create policy verified_agreements on gestoria.collective_agreements for select to authenticated using(verified_at is not null);
create policy verified_wages on gestoria.agreement_wage_tables for select to authenticated using(
 verified_at is not null and exists(select 1 from gestoria.collective_agreements a where a.id=agreement_id)
);
-- Import official REGCON and relevant BOE/autonomous/provincial gazettes.
-- Human review must confirm territorial, functional and personal applicability,
-- effective dates, retroactive changes, ultraactivity, and category mapping.
-- Province and sector alone never determine the applicable agreement.
-- No assumed salary, supplements or overtime rates when verified data is absent.
commit;
