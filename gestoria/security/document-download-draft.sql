-- Apply after worker-access-draft.sql, in isolated test project only.
begin;
alter table public.gestoria_worker_documents add column storage_key uuid not null default gen_random_uuid() unique;
-- Do not expose storage keys through existing table-level select grants.
revoke select on public.gestoria_worker_documents from authenticated;
grant select (id,organization_id,worker_id,document_type,period,created_at) on public.gestoria_worker_documents to authenticated;
create function public.gestoria_authorized_document_key(p_document uuid,p_verified_user uuid)
returns uuid language sql stable security invoker set search_path = '' as $$
 select d.storage_key from public.gestoria_worker_documents d
 join public.gestoria_memberships m on m.organization_id=d.organization_id and m.user_id=d.worker_id
 where d.id=p_document and d.worker_id=p_verified_user and m.role='worker';
$$;
revoke all on function public.gestoria_authorized_document_key(uuid,uuid) from public,anon,authenticated;
grant execute on function public.gestoria_authorized_document_key(uuid,uuid) to service_role;
-- Trusted server must derive p_verified_user from validated session, never request body.
-- Use returned key only inside private bucket; no result means deny.
-- Employer downloads require a separate authorization path.
-- Update isolation tests to select explicit permitted columns.
commit;
