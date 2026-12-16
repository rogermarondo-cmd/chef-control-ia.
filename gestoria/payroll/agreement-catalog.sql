-- Staging migration; requires gestoria schema.
begin;
create table gestoria.collective_agreements (
 id uuid primary key default gen_random_uuid(),
 official_code text not null,
 title text not null,
 sector text not null,
 territorial_scope text not null,
 functional_scope text not null,
 effective_from date not null,
 effective_until date,
 official_source_url text not null check (official_source_url like 'https://%'),
 publication_date date not null,
 reviewed_at timestamptz,
 unique(official_code,effective_from),
 check(effective_until is null or effective_until>=effective_from)
);
create table gestoria.agreement_salary_rows (
 id uuid primary key default gen_random_uuid(),
 agreement_id uuid not null references gestoria.collective_agreements(id),
 category text not null,
 effective_from date not null,
 effective_until date,
 annual_base_cents bigint not null check(annual_base_cents>=0),
 annual_payments smallint not null check(annual_payments between 12 and 18),
 official_source_url text not null check(official_source_url like 'https://%'),
 reviewed_at timestamptz,
 unique(agreement_id,category,effective_from),
 check(effective_until is null or effective_until>=effective_from)
);
alter table gestoria.collective_agreements enable row level security;
alter table gestoria.agreement_salary_rows enable row level security;
revoke all on gestoria.collective_agreements,gestoria.agreement_salary_rows from public,anon,authenticated;
grant select on gestoria.collective_agreements,gestoria.agreement_salary_rows to authenticated;
create policy reviewed_agreements on gestoria.collective_agreements for select to authenticated using(reviewed_at is not null);
create policy reviewed_salaries on gestoria.agreement_salary_rows for select to authenticated using(reviewed_at is not null and exists(select 1 from gestoria.collective_agreements a where a.id=agreement_id and a.reviewed_at is not null));
-- Applicability requires review of functional and territorial scope, company agreements,
-- category, working time, extensions and ultra-activity. Never infer from province alone.
commit;
