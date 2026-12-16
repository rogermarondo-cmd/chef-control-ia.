-- Apply after 001 in a dedicated Supabase project; test with separate employer and worker accounts.
begin;
insert into storage.buckets(id,name,public) values ('gestoria-worker-documents','gestoria-worker-documents',false);
-- Object path: worker UUID / document UUID .pdf. Only employers can upload.
create policy gestoria_upload on storage.objects for insert to authenticated with check (
 bucket_id='gestoria-worker-documents' and exists (
 select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id
 where w.id::text=(storage.foldername(name))[1] and e.owner_id=auth.uid()
 ));
create policy gestoria_read on storage.objects for select to authenticated using (
 bucket_id='gestoria-worker-documents' and exists (
 select 1 from public.gestoria_workers w
 where w.id::text=(storage.foldername(name))[1] and (
 w.user_id=auth.uid() or exists(select 1 from public.gestoria_employers e where e.id=w.employer_id and e.owner_id=auth.uid())
 )));
create policy gestoria_delete on storage.objects for delete to authenticated using (
 bucket_id='gestoria-worker-documents' and exists (
 select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id
 where w.id::text=(storage.foldername(name))[1] and e.owner_id=auth.uid()
 ));
commit;
-- Use authenticated downloads; do not expose public URLs. Server-side file validation,
-- document metadata synchronization, invitation flow and retention rules remain pending.
