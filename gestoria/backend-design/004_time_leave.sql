-- Draft migration; requires 001_worker_schema.sql. Not applied or tested.
BEGIN;
SET LOCAL search_path = gestoria_private, pg_catalog;
CREATE TABLE work_sessions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employment_id uuid NOT NULL REFERENCES employments(id), started_at timestamptz NOT NULL, ended_at timestamptz, recorded_at timestamptz NOT NULL DEFAULT now(), recorded_by uuid NOT NULL, CHECK(ended_at IS NULL OR ended_at > started_at)
);
CREATE UNIQUE INDEX one_open_session ON work_sessions(employment_id) WHERE ended_at IS NULL;
CREATE INDEX ON work_sessions(employment_id,started_at);
CREATE TABLE work_session_corrections (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES work_sessions(id), proposed_start timestamptz NOT NULL, proposed_end timestamptz NOT NULL, reason text NOT NULL CHECK(length(trim(reason))>0), requested_by uuid NOT NULL, requested_at timestamptz NOT NULL DEFAULT now(), status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), decided_by uuid, decided_at timestamptz, CHECK(proposed_end>proposed_start), CHECK((status='pending' AND decided_by IS NULL AND decided_at IS NULL) OR (status<>'pending' AND decided_by IS NOT NULL AND decided_at IS NOT NULL))
);
CREATE TABLE leave_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employment_id uuid NOT NULL REFERENCES employments(id), kind text NOT NULL CHECK(kind IN ('vacation','paid_leave','unpaid_leave','other')), start_date date NOT NULL, end_date date NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled')), requested_by uuid NOT NULL, requested_at timestamptz NOT NULL DEFAULT now(), decided_by uuid, decided_at timestamptz, CHECK(end_date>=start_date), CHECK((status='pending' AND decided_by IS NULL AND decided_at IS NULL) OR (status<>'pending' AND decided_by IS NOT NULL AND decided_at IS NOT NULL))
);
CREATE INDEX ON leave_requests(employment_id,start_date);
CREATE TABLE overtime_reviews (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employment_id uuid NOT NULL REFERENCES employments(id), work_date date NOT NULL, approved_minutes integer NOT NULL CHECK(approved_minutes BETWEEN 0 AND 1440), reviewed_by uuid NOT NULL, reviewed_at timestamptz NOT NULL DEFAULT now(), UNIQUE(employment_id,work_date));
REVOKE ALL ON work_sessions,work_session_corrections,leave_requests,overtime_reviews FROM PUBLIC;
ALTER TABLE work_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE work_session_corrections ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_session_corrections FORCE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests FORCE ROW LEVEL SECURITY;
ALTER TABLE overtime_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE overtime_reviews FORCE ROW LEVEL SECURITY;
-- No application grants or policies yet. Backend must enforce nonoverlap, authorized corrections with immutable audit history, timezone/calendar rules, leave balances and applicable legal/convenio limits. No health details collected. Overtime is reviewed, not inferred automatically from elapsed time.
COMMIT;
