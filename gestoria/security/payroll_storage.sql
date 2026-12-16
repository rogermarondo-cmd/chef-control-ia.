-- Supabase staging migration; requires worker_portal.sql.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('gestoria-payroll','gestoria-payroll',false,10485760,array['application/pdf']);
create policy gestoria_payroll_read on storage.objects for select to authenticated
using (bucket_id='gestoria-payroll' and exists (
 select 1 from gestoria.worker_documents d
 join gestoria.employments e on e.id=d.employment_id
 where d.storage_path=storage.objects.name
 and (e.worker_id=auth.uid() or e.employer_id=auth.uid())
));
-- Restrictive guard prevents unrelated permissive policies from exposing this bucket.
create policy gestoria_payroll_guard on storage.objects as restrictive for select to public
using (bucket_id <> 'gestoria-payroll' or (auth.uid() is not null and exists (
 select 1 from gestoria.worker_documents d
 join gestoria.employments e on e.id=d.employment_id
 where d.storage_path=storage.objects.name
 and (e.worker_id=auth.uid() or e.employer_id=auth.uid())
)));
create policy gestoria_payroll_no_client_insert on storage.objects as restrictive for insert to public with check (bucket_id <> 'gestoria-payroll');
create policy gestoria_payroll_no_client_update on storage.objects as restrictive for update to public using (bucket_id <> 'gestoria-payroll') with check (bucket_id <> 'gestoria-payroll');
create policy gestoria_payroll_no_client_delete on storage.objects as restrictive for delete to public using (bucket_id <> 'gestoria-payroll');
-- Trusted backend validates employer ownership and actual PDF content before upload.
-- Prefer authenticated downloads; signed links, if needed, must be short-lived.
-- Test anonymous and cross-account access and review existing storage policies.
commit;
