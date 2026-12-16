-- Apply after 001 and 002 on dedicated Supabase project.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('gestoria-payslips','gestoria-payslips',false,10485760,array['application/pdf']);
-- Trusted server uploads PDFs and registers exact object paths in gestoria_payslips.
-- Existing table RLS limits matching rows to the worker or organization owner.
create policy gestoria_payslip_object_read on storage.objects
for select to authenticated using (
 bucket_id='gestoria-payslips' and exists (
 select 1 from public.gestoria_payslips p where p.storage_path=storage.objects.name
 )
);
-- No client upload, update or delete policies.
-- Server must validate ownership, PDF contents and unique object paths before upload.
-- Audit other storage policies for overly broad grants before deployment.
commit;
