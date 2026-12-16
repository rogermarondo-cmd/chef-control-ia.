begin;
create table public.gestoria_company_documents (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 category text not null check(category in ('contract','invoice','tax','certificate','accounting','other')),
 title text not null check(char_length(btrim(title)) between 1 and 200),
 document_date date,
 storage_path text not null unique,
 created_at timestamptz not null default now(),
 check(storage_path like organization_id::text || '/%')
);
create index gestoria_company_docs_org_date on public.gestoria_company_documents(organization_id,document_date);
alter table public.gestoria_company_documents enable row level security;
revoke all on public.gestoria_company_documents from public,anon,authenticated;
grant select on public.gestoria_company_documents to authenticated;
grant select,insert,update,delete on public.gestoria_company_documents to service_role;
create policy gestoria_company_docs_read on public.gestoria_company_documents for select to authenticated using (
 exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid())
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('gestoria-company-documents','gestoria-company-documents',false,20971520,array['application/pdf'])
on conflict(id) do nothing;
create policy gestoria_company_docs_storage_read on storage.objects for select to authenticated using (
 bucket_id='gestoria-company-documents' and exists(
 select 1 from public.gestoria_company_documents d join public.gestoria_organizations o on o.id=d.organization_id
 where d.storage_path=storage.objects.name and o.owner_id=auth.uid())
);
-- Server-only uploads require verified owner, PDF validation, malware scanning,
-- random paths, audit and orphan reconciliation. Verify bucket configuration
-- and existing permissive storage policies before production.
-- Individual payslips and worker contracts retain their separate private stores.
-- Retention, legal holds, versioning and deletion workflow pending.
commit;
