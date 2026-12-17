-- Requires worker-access-draft.sql and document-download-draft.sql.
begin;
create function public.gestoria_can_publish_document(p_org uuid,p_worker uuid,p_verified_employer uuid)
returns boolean language sql stable security invoker set search_path = '' as $$
 select exists(select 1 from public.gestoria_memberships where organization_id=p_org and user_id=p_verified_employer and role='employer')
 and exists(select 1 from public.gestoria_memberships where organization_id=p_org and user_id=p_worker and role='worker');
$$;
revoke all on function public.gestoria_can_publish_document(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.gestoria_can_publish_document(uuid,uuid,uuid) to service_role;
-- Server derives employer identity from verified session. Never trust a client-supplied identity.
-- This check alone does not authorize later writes: recheck membership within
-- the metadata publication transaction, lock membership rows against revocation,
-- validate and scan PDF, use generated storage key, and clean up failed uploads.
-- No upload endpoint or client write permission is enabled.
commit;
