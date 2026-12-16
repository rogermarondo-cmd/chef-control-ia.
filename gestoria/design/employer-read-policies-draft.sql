-- TEST ONLY. Requires worker-schema-draft.sql and worker-read-policies-draft.sql.
-- No writes, invitations or private storage downloads granted.
begin;
grant select (organization_id,user_id,role,active) on gestoria.memberships to authenticated;
grant select (id,legal_type,created_at) on gestoria.organizations to authenticated;
create policy own_active_membership on gestoria.memberships for select to authenticated
 using (user_id = (select auth.uid()) and active);
create policy employer_own_organization on gestoria.organizations for select to authenticated
 using (exists(select 1 from gestoria.memberships m where m.organization_id = organizations.id
 and m.user_id = (select auth.uid()) and m.active and m.role in ('owner','payroll_manager')));
create policy employer_own_employment on gestoria.employment for select to authenticated
 using (exists(select 1 from gestoria.memberships m where m.organization_id = employment.organization_id
 and m.user_id = (select auth.uid()) and m.active and m.role in ('owner','payroll_manager')));
create policy employer_own_document_metadata on gestoria.documents for select to authenticated
 using (exists(select 1 from gestoria.memberships m where m.organization_id = documents.organization_id
 and m.user_id = (select auth.uid()) and m.active and m.role in ('owner','payroll_manager')));
create policy employer_own_leave_requests on gestoria.leave_requests for select to authenticated
 using (exists(select 1 from gestoria.memberships m where m.organization_id = leave_requests.organization_id
 and m.user_id = (select auth.uid()) and m.active and m.role in ('owner','payroll_manager')));
-- Verify isolation across organizations, inactive memberships, dual-role users,
-- anonymous sessions, and attempted writes. No grant on private_object_key.
-- Membership provisioning must be server-authorized; never allow self-assigned roles.
commit;
