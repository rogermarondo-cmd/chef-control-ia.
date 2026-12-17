-- Dedicated Supabase test project only. Review existing storage policies first.
begin;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('gestoria-private-documents','gestoria-private-documents',false,10485760,array['application/pdf']);
-- Restrictive policies prevent browser access even if broader permissive policies exist.
create policy gestoria_private_no_client_read on storage.objects as restrictive for select to anon,authenticated using (bucket_id <> 'gestoria-private-documents');
create policy gestoria_private_no_client_insert on storage.objects as restrictive for insert to anon,authenticated with check (bucket_id <> 'gestoria-private-documents');
create policy gestoria_private_no_client_update on storage.objects as restrictive for update to anon,authenticated using (bucket_id <> 'gestoria-private-documents') with check (bucket_id <> 'gestoria-private-documents');
create policy gestoria_private_no_client_delete on storage.objects as restrictive for delete to anon,authenticated using (bucket_id <> 'gestoria-private-documents');
-- Future server endpoint must validate membership and document ownership for
-- every request, stream authorized files, validate PDF content and scan uploads.
-- No upload/download endpoint is implemented here.
commit;
