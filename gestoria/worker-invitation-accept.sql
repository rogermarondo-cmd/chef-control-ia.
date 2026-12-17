-- Apply after worker-invitations-schema.sql in disposable test environment.
begin;
create function gestoria.accept_worker_invitation(p_hash bytea)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
 v_user uuid := auth.uid();
 v_email text;
 v_inv gestoria.worker_invitations%rowtype;
 v_member uuid;
begin
 if v_user is null or p_hash is null or octet_length(p_hash) <> 32 then
  raise exception 'Invalid invitation';
 end if;
 select email into v_email from auth.users where id=v_user and email_confirmed_at is not null;
 if v_email is null then raise exception 'Invalid invitation'; end if;
 select * into v_inv from gestoria.worker_invitations where token_hash=p_hash for update;
 if not found or v_inv.accepted_at is not null or v_inv.revoked_at is not null
 or v_inv.expires_at <= clock_timestamp()
 or lower(v_inv.recipient_email) <> lower(v_email) then
  raise exception 'Invalid invitation';
 end if;
 insert into gestoria.memberships(employer_id,worker_id) values(v_inv.employer_id,v_user)
 on conflict(employer_id,worker_id) do nothing returning id into v_member;
 if v_member is null then
  select id into v_member from gestoria.memberships where employer_id=v_inv.employer_id and worker_id=v_user and active for update;
 end if;
 if v_member is null then raise exception 'Invalid invitation'; end if;
 update gestoria.worker_invitations set accepted_at=clock_timestamp(),accepted_by=v_user where id=v_inv.id;
 return v_member;
end;
$$;
revoke all on function gestoria.accept_worker_invitation(bytea) from public, anon, authenticated;
grant execute on function gestoria.accept_worker_invitation(bytea) to authenticated;
-- The hash is itself a bearer credential for this RPC: never expose stored hashes.
-- Production requires rate limiting, audited endpoint design, tests and review.
commit;
