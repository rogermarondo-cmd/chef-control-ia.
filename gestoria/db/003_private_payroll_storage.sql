-- Supabase migration draft; requires 001_worker_portal.sql.
-- Run only in isolated test project after reviewing existing storage policies.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('gestoria-payroll-private','gestoria-payroll-private',false,10485760,array['application/pdf'])
on conflict (id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['application/pdf'];
-- Restrictive policies prevent existing permissive policies from bypassing
-- this bucket's access rules. Other buckets are unaffected.
create policy gestoria_payroll_read_guard on storage.objects
as restrictive for select to public using (
 bucket_id <> 'gestoria-payroll-private' or (
 auth.uid() is not null and exists (
 select 1 from gestoria.payroll_documents d
 where d.private_object_key=storage.objects.name
 )
 )
);
-- The document query above is subject to migration 001's row-level policies.
create policy gestoria_payroll_read on storage.objects
for select to authenticated using (
 bucket_id='gestoria-payroll-private' and exists (
 select 1 from gestoria.payroll_documents d
 where d.private_object_key=storage.objects.name
 )
);
create policy gestoria_payroll_insert_guard on storage.objects
as restrictive for insert to public with check (bucket_id <> 'gestoria-payroll-private');
create policy gestoria_payroll_update_guard on storage.objects
as restrictive for update to public using (bucket_id <> 'gestoria-payroll-private')
with check (bucket_id <> 'gestoria-payroll-private');
create policy gestoria_payroll_delete_guard on storage.objects
as restrictive for delete to public using (bucket_id <> 'gestoria-payroll-private');
-- Trusted server service role bypasses RLS; never expose its key.
-- Upload endpoint must authorize organization membership, validate actual PDF
-- contents, scan for malware, and create a draft document with random object key.
-- Download using authenticated storage request, or short-lived signed URL.
-- Signed URLs already issued remain usable until expiry; prefer authenticated
-- downloads when immediate revocation is required.
-- Test anonymous access, cross-tenant access, drafts, withdrawn documents,
-- guessed keys, existing permissive policies, and client write denial.
commit;
