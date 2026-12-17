-- Supabase test migration; requires worker-access-schema.sql.
-- Private storage; all downloads and uploads via trusted server after authorization.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('gestoria-payroll-private','gestoria-payroll-private',false,10485760,array['application/pdf']);
alter table gestoria.documents add column storage_key text unique;
alter table gestoria.documents add column published_at timestamptz;
alter table gestoria.documents add constraint payroll_storage_key_format
 check (storage_key is null or storage_key = membership_id::text || '/' || id::text || '.pdf');
-- Prevent existing permissive policies from granting browser access to this bucket.
create policy gestoria_payroll_no_browser_access on storage.objects
 as restrictive for all to anon, authenticated
 using (bucket_id <> 'gestoria-payroll-private')
 with check (bucket_id <> 'gestoria-payroll-private');
-- Server must validate PDF bytes, authorize membership and publication status,
-- use short-lived signed URLs or authenticated streaming, and audit downloads.
-- Never use service credentials in frontend. Review retention and former-worker access.
-- No actual PDF uploads or storage changes until migration is applied and tested.
commit;
