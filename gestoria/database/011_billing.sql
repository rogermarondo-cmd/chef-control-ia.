-- Apply after 001 and 010 in dedicated Gestoria Supabase project.
begin;
create table public.gestoria_contacts (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 legal_name text not null,
 tax_id text,
 email text,
 billing_address text,
 is_customer boolean not null default true,
 is_supplier boolean not null default false,
 unique(id,organization_id),
 check(is_customer or is_supplier)
);
alter table public.gestoria_accounting_documents add constraint accounting_document_org_unique unique(id,organization_id);
create table public.gestoria_billing_drafts (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 contact_id uuid not null,
 document_id uuid not null unique,
 due_date date,
 currency text not null default 'EUR' check(currency='EUR'),
 foreign key(contact_id,organization_id) references public.gestoria_contacts(id,organization_id),
 foreign key(document_id,organization_id) references public.gestoria_accounting_documents(id,organization_id)
);
create table public.gestoria_payment_records (
 id uuid primary key default gen_random_uuid(),
 billing_id uuid not null references public.gestoria_billing_drafts(id),
 payment_date date not null,
 amount_cents bigint not null check(amount_cents>0),
 reference text
);
alter table public.gestoria_contacts enable row level security;
alter table public.gestoria_billing_drafts enable row level security;
alter table public.gestoria_payment_records enable row level security;
revoke all on public.gestoria_contacts,public.gestoria_billing_drafts,public.gestoria_payment_records from anon,authenticated;
grant select on public.gestoria_contacts,public.gestoria_billing_drafts,public.gestoria_payment_records to authenticated;
create policy contact_owner_read on public.gestoria_contacts for select to authenticated using (exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid()));
create policy billing_owner_read on public.gestoria_billing_drafts for select to authenticated using (exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid()));
create policy payment_owner_read on public.gestoria_payment_records for select to authenticated using (exists(select 1 from public.gestoria_billing_drafts b where b.id=billing_id));
-- Server-only writes; validate contact role, document direction, totals and payment reconciliation.
-- Drafts only: official numbering, immutable issuance, rectification and regulatory integration pending.
commit;
