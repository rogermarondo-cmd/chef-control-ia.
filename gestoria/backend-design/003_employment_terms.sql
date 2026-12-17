-- Draft, requires 001_worker_schema.sql. Not applied or tested.
BEGIN;
SET LOCAL search_path = gestoria_private, pg_catalog;
CREATE TABLE employment_terms (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 employment_id uuid NOT NULL REFERENCES employments(id),
 effective_from date NOT NULL,
 effective_until date,
 seniority_date date NOT NULL,
 contract_type text NOT NULL CHECK(contract_type IN ('indefinite','temporary','fixed_discontinuous','training','other')),
 contract_code text,
 workplace_province_code text NOT NULL CHECK(workplace_province_code ~ '^[0-9]{2}$'),
 occupation text NOT NULL,
 agreement_code text,
 professional_group text,
 weekly_hours numeric(5,2) NOT NULL CHECK(weekly_hours > 0 AND weekly_hours <= 168),
 full_time_percentage numeric(5,2) NOT NULL CHECK(full_time_percentage > 0 AND full_time_percentage <= 100),
 annual_gross_eur numeric(12,2) NOT NULL CHECK(annual_gross_eur >= 0),
 extra_pay_count smallint NOT NULL CHECK(extra_pay_count BETWEEN 0 AND 24),
 extra_pay_prorated boolean NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(effective_until IS NULL OR effective_until > effective_from),
 UNIQUE(employment_id,effective_from)
);
CREATE INDEX ON employment_terms(employment_id,effective_from DESC);
CREATE UNIQUE INDEX employment_terms_one_open ON employment_terms(employment_id) WHERE effective_until IS NULL;
REVOKE ALL ON employment_terms FROM PUBLIC;
ALTER TABLE employment_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE employment_terms FORCE ROW LEVEL SECURITY;
-- No policies or grants yet. Backend must validate legal limits, province codes, agreement applicability, and non-overlapping effective periods in a serialized transaction. Dates use exclusive end. Historical terms must be retained for payroll reproducibility. No personal identifiers or bank data in this migration.
COMMIT;
