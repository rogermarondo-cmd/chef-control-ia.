-- Apply after invitations.sql; test before production.
begin;
create or replace function gestoria.accept_invitation(p_token_hash text, p_worker_id uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_inv gestoria.worker_invitations%rowtype; v_email text; v_id uuid;
begin
 select lower(trim(email)) into v_email from auth.users
 where id=p_worker_id and email_confirmed_at is not null;
 if v_email is null then raise exception 'Invalid invitation'; end if;
 select * into v_inv from gestoria.worker_invitations
 where token_hash=p_token_hash and accepted_at is null and revoked_at is null
 and expires_at > clock_timestamp() for update;
 if not found or v_inv.email <> v_email or v_inv.employer_id=p_worker_id then
 raise exception 'Invalid invitation'; end if;
 insert into gestoria.employments(employer_id,worker_id)
 values(v_inv.employer_id,p_worker_id)
 on conflict(employer_id,worker_id) do update set active=true returning id into v_id;
 update gestoria.worker_invitations set accepted_at=clock_timestamp() where id=v_inv.id;
 return v_id;
end;
$$;
revoke all on function gestoria.accept_invitation(text,uuid) from public,anon,authenticated;
grant execute on function gestoria.accept_invitation(text,uuid) to service_role;
-- Backend must derive p_worker_id from a verified session, never request body.
-- Backend hashes raw token and calls function via trusted database connection.
-- Verify service_role access to auth.users in staging before enabling.
commit;
