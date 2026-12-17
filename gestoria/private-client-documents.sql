-- Draft migration for Supabase; requires existing gestoria schema.
-- Personal vault only; employer/worker sharing remains a separate authorization flow.
create table gestoria.client_documents (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id),
 category text not null check(category in ('invoice','payroll','contract','tax_return','receipt','other')),
 title text not null check(char_length(title) between 1 and 200),
 storage_key text not null unique,
 created_at timestamptz not null default now(),
 check(storage_key = owner_id::text || '/' || id::text || '.pdf')
);
create index client_documents_owner_idx on gestoria.client_documents(owner_id,created_at);
alter table gestoria.client_documents enable row level security;
revoke all on gestoria.client_documents from public, anon, authenticated;
grant usage on schema gestoria to authenticated, service_role;
grant select on gestoria.client_documents to authenticated;
grant select,insert,update,delete on gestoria.client_documents to service_role;
create policy client_documents_owner_read on gestoria.client_documents for select to authenticated using (owner_id = (select auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('gestoria-client-private','gestoria-client-private',false,10485760,array['application/pdf']);
-- Restrictive guard prevents broad existing browser policies from exposing this bucket.
create policy client_vault_browser_guard on storage.objects as restrictive for all to anon,authenticated
using(bucket_id <> 'gestoria-client-private') with check(bucket_id <> 'gestoria-client-private');
-- Trusted server must verify ownership, inspect uploads, issue short-lived download URLs,
-- enforce retention/deletion and reconcile metadata with objects. Not yet implemented.
