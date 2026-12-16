-- Staging migration; requires gestoria schema. Not a compliant invoice issuance system.
begin;
create table gestoria.invoice_drafts (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id),
 direction text not null check(direction in ('income','expense')),
 document_date date not null,
 counterparty_name text not null,
 currency text not null default 'EUR' check(currency='EUR'),
 description text not null,
 created_at timestamptz not null default now()
);
create table gestoria.invoice_draft_lines (
 id uuid primary key default gen_random_uuid(),
 draft_id uuid not null references gestoria.invoice_drafts(id) on delete cascade,
 description text not null,
 base_cents bigint not null check(base_cents>=0),
 vat_cents bigint not null check(vat_cents>=0),
 deductible_vat_cents bigint check(deductible_vat_cents between 0 and vat_cents)
);
alter table gestoria.invoice_drafts enable row level security;
alter table gestoria.invoice_draft_lines enable row level security;
revoke all on gestoria.invoice_drafts,gestoria.invoice_draft_lines from public,anon,authenticated;
grant select,insert,update,delete on gestoria.invoice_drafts,gestoria.invoice_draft_lines to authenticated;
create policy own_drafts on gestoria.invoice_drafts for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy own_draft_lines on gestoria.invoice_draft_lines for all to authenticated using(exists(select 1 from gestoria.invoice_drafts d where d.id=draft_id and d.owner_id=auth.uid())) with check(exists(select 1 from gestoria.invoice_drafts d where d.id=draft_id and d.owner_id=auth.uid()));
-- Issued invoices require separate immutable records, numbering, corrections,
-- retention, applicable Spanish invoicing compliance and audit controls.
commit;
