-- Apply after 001_portal.sql in dedicated Supabase project.
begin;
create table public.gestoria_invitations (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 email text not null check (length(email) between 3 and 320),
 token_hash text not null unique,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '48 hours'),
 accepted_at timestamptz,
 revoked_at timestamptz
);
alter table public.gestoria_invitations enable row level security;
revoke all on public.gestoria_invitations from anon, authenticated;
-- Trusted server creates cryptographically random tokens, stores only hashes,
-- verifies organization ownership and sends invitation by email.
create function public.gestoria_accept_invitation(p_hash text,p_user uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare inv public.gestoria_invitations%rowtype; worker uuid; verified_email text;
begin
 select email into verified_email from auth.users where id=p_user and email_confirmed_at is not null;
 if verified_email is null then raise exception 'Verified account required'; end if;
 select * into inv from public.gestoria_invitations where token_hash=p_hash and accepted_at is null and revoked_at is null and expires_at>now() for update;
 if not found or lower(inv.email)<>lower(verified_email) then raise exception 'Invalid invitation'; end if;
 insert into public.gestoria_workers(organization_id,user_id) values(inv.organization_id,p_user)
 on conflict(organization_id,user_id) do update set user_id=excluded.user_id returning id into worker;
 update public.gestoria_invitations set accepted_at=now() where id=inv.id;
 return worker;
end;
$$;
revoke all on function public.gestoria_accept_invitation(text,uuid) from public,anon,authenticated;
grant execute on function public.gestoria_accept_invitation(text,uuid) to service_role;
-- Server must derive p_user from a validated session, never from client input.
commit;
