-- Apply after 001 in dedicated Gestoria Supabase project.
begin;
create table public.gestoria_accounting_documents (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 direction text not null check(direction in ('income','expense')),
 document_date date not null,
 tax_point_date date,
 reference text,
 status text not null default 'draft' check(status in ('draft','reviewed')),
 created_at timestamptz not null default now()
);
create table public.gestoria_accounting_lines (
 id uuid primary key default gen_random_uuid(),
 document_id uuid not null references public.gestoria_accounting_documents(id),
 description text not null,
 base_cents bigint not null,
 vat_cents bigint not null default 0,
 deductible_vat_cents bigint not null default 0,
 withholding_cents bigint not null default 0,
 check(abs(deductible_vat_cents)<=abs(vat_cents)),
 check(deductible_vat_cents=0 or sign(deductible_vat_cents)=sign(vat_cents))
);
alter table public.gestoria_accounting_documents enable row level security;
alter table public.gestoria_accounting_lines enable row level security;
revoke all on public.gestoria_accounting_documents,public.gestoria_accounting_lines from anon,authenticated;
grant select on public.gestoria_accounting_documents,public.gestoria_accounting_lines to authenticated;
create policy accounting_owner_read on public.gestoria_accounting_documents for select to authenticated using (exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid()));
create policy accounting_line_owner_read on public.gestoria_accounting_lines for select to authenticated using (exists(select 1 from public.gestoria_accounting_documents d where d.id=document_id));
-- Trusted server validates ownership, document integrity, applicable VAT regime,
-- deductible amounts, tax dates, rectifications and withholding treatment.
-- Draft ledger only: no legally compliant invoice issuance, tax return or submission.
commit;
