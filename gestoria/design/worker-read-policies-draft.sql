-- TEST ONLY. Requires worker-schema-draft.sql. Review before execution.
-- No employer write access, invitation flow or storage downloads enabled.
begin;
grant usage on schema gestoria to authenticated;
grant select (id, organization_id, worker_user_id, start_date, end_date) on gestoria.employment to authenticated;
grant select (id, organization_id, employment_id, kind, period, published_at) on gestoria.documents to authenticated;
grant select on gestoria.leave_requests to authenticated;
create policy worker_own_employment on gestoria.employment
 for select to authenticated using (worker_user_id = (select auth.uid()));
create policy worker_published_document_metadata on gestoria.documents
 for select to authenticated using (
 published_at is not null and published_at <= now()
 and exists (select 1 from gestoria.employment e
 where e.id = documents.employment_id
 and e.organization_id = documents.organization_id
 and e.worker_user_id = (select auth.uid()))
 );
create policy worker_own_leave_requests on gestoria.leave_requests
 for select to authenticated using (
 exists (select 1 from gestoria.employment e
 where e.id = leave_requests.employment_id
 and e.organization_id = leave_requests.organization_id
 and e.worker_user_id = (select auth.uid()))
 );
-- Former workers retain read access in this draft; retention and access
-- policy must be approved before production. Object keys remain ungranted.
-- Test as two workers in separate organizations, two in the same organization,
-- anonymous user, and worker without employment. Verify future publications
-- and all writes denied. Never expose service-role credentials to clients.
commit;
