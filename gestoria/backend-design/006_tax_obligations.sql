-- Draft migration; requires 001_worker_schema.sql. Not applied or tested.
BEGIN;
SET LOCAL search_path = gestoria_private, pg_catalog;
CREATE TABLE tax_obligations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), model text NOT NULL CHECK(model IN ('303','130','131','111','115','390','190','180','347','200','202')), jurisdiction text NOT NULL, period_start date NOT NULL, period_end date NOT NULL, filing_due date, direct_debit_due date, official_source_url text, verified_at timestamptz, status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','verified','prepared','filed','not_applicable')), filing_reference text, CHECK(period_end>=period_start), CHECK(direct_debit_due IS NULL OR (filing_due IS NOT NULL AND direct_debit_due<=filing_due)), CHECK(status IN ('draft','not_applicable') OR (filing_due IS NOT NULL AND official_source_url IS NOT NULL AND verified_at IS NOT NULL)), CHECK(status<>'filed' OR filing_reference IS NOT NULL), UNIQUE(organization_id,model,jurisdiction,period_start,period_end)
);
CREATE TABLE tax_reminder_preferences (obligation_id uuid REFERENCES tax_obligations(id), user_id uuid NOT NULL, days_before smallint NOT NULL CHECK(days_before BETWEEN 0 AND 90), enabled boolean NOT NULL DEFAULT false, PRIMARY KEY(obligation_id,user_id,days_before));
CREATE INDEX ON tax_obligations(organization_id,filing_due);
REVOKE ALL ON tax_obligations,tax_reminder_preferences FROM PUBLIC;
ALTER TABLE tax_obligations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_obligations FORCE ROW LEVEL SECURITY;
ALTER TABLE tax_reminder_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_reminder_preferences FORCE ROW LEVEL SECURITY;
-- No policies or grants. No dates or tax rates hardcoded. Verify applicability and official calendar per jurisdiction/year, including foral and territorial regimes. No automatic filing or reminders implemented. Only authorized server may mark filed after verifying official receipt. Reminder delivery requires consent and deduplication.
COMMIT;
