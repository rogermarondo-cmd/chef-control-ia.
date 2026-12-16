-- Draft migration; requires 001_worker_portal.sql. Not deployed or tested.
begin;
create table gestoria.worker_invitations (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references gestoria.organizations(id),
 email text not null check (email=lower(trim(email)) and length(email) between 3 and 320),
 token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
 created_by uuid not null references auth.users(id),
 expires_at timestamptz not null,
 consumed_at timestamptz,
 revoked_at timestamptz
);
alter table gestoria.worker_invitations enable row level security;
revoke all on gestoria.worker_invitations from public, anon, authenticated;
grant select,insert,update on gestoria.worker_invitations to service_role;
-- Only a trusted backend may issue invitations. It must check the caller's
-- current organization membership, generate a cryptographically random token,
-- store only its SHA-256 hash and send the raw token to the intended email.
create function gestoria.accept_worker_invitation(p_token_hash text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
 v_user uuid := auth.uid();
 v_email text;
 v_inv gestoria.worker_invitations%rowtype;
 v_relationship uuid;
begin
 if v_user is null then raise exception 'Invitation unavailable'; end if;
 select lower(trim(email)) into v_email from auth.users
 where id=v_user and email_confirmed_at is not null;
 if v_email is null then raise exception 'Invitation unavailable'; end if;
 select * into v_inv from gestoria.worker_invitations
 where token_hash=p_token_hash and email=v_email
 and consumed_at is null and revoked_at is null and expires_at>clock_timestamp()
 for update;
 if not found then raise exception 'Invitation unavailable'; end if;
 if not exists (select 1 from gestoria.memberships m
 where m.organization_id=v_inv.organization_id and m.user_id=v_inv.created_by
 and m.role in ('owner','payroll')) then raise exception 'Invitation unavailable'; end if;
 insert into gestoria.employment_relationships(organization_id,worker_user_id,status)
 values(v_inv.organization_id,v_user,'active')
 on conflict (organization_id,worker_user_id) do nothing
 returning id into v_relationship;
 if v_relationship is null then
 select id into v_relationship from gestoria.employment_relationships
 where organization_id=v_inv.organization_id and worker_user_id=v_user and status='active';
 end if;
 if v_relationship is null then raise exception 'Invitation unavailable'; end if;
 update gestoria.worker_invitations set consumed_at=clock_timestamp() where id=v_inv.id;
 return v_relationship;
end;
$$;
revoke all on function gestoria.accept_worker_invitation(text) from public, anon;
grant execute on function gestoria.accept_worker_invitation(text) to authenticated;
-- Before exposing RPC: test replay, expiry, revocation, concurrent acceptance,
-- wrong/unverified email, removed inviter, and ended employment.
-- Email delivery, rate limits, secure token generation and account recovery
-- remain backend/auth-provider integration tasks.
commit;
