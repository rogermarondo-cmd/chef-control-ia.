-- Draft bookkeeping schema; requires 001_worker_schema.sql. Not applied or tested.
BEGIN;
SET LOCAL search_path = gestoria_private, pg_catalog;
CREATE TABLE invoice_drafts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), direction text NOT NULL CHECK(direction IN ('issued','received')), document_date date NOT NULL, external_reference text, counterparty_reference text, currency char(3) NOT NULL DEFAULT 'EUR' CHECK(currency='EUR'), status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','reviewed')), created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE invoice_draft_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL REFERENCES invoice_drafts(id), description text NOT NULL CHECK(length(trim(description))>0), taxable_base numeric(14,2) NOT NULL, vat_rate numeric(5,2) NOT NULL CHECK(vat_rate BETWEEN 0 AND 100), withholding_rate numeric(5,2) NOT NULL DEFAULT 0 CHECK(withholding_rate BETWEEN 0 AND 100), vat_treatment text NOT NULL CHECK(vat_treatment IN ('taxable','exempt','outside_scope','reverse_charge','other')), vat_amount numeric(14,2) NOT NULL, withholding_amount numeric(14,2) NOT NULL, CHECK(vat_treatment='taxable' OR vat_amount=0));
CREATE INDEX ON invoice_drafts(organization_id,document_date);
CREATE INDEX ON invoice_draft_lines(invoice_id);
REVOKE ALL ON invoice_drafts,invoice_draft_lines FROM PUBLIC;
ALTER TABLE invoice_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_drafts FORCE ROW LEVEL SECURITY;
ALTER TABLE invoice_draft_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_draft_lines FORCE ROW LEVEL SECURITY;
-- No application grants or policies. Drafts only, not legally issued invoices. Server must validate tax treatment, signed amounts, rounding, deductibility, territorial regimes and withholding eligibility. No official numbering, tax submission or compliant billing system implemented. Review applicable Spanish invoicing and software requirements before production.
COMMIT;
