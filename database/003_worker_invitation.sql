-- Dedicated Supabase project only. Server must authenticate employer and verify worker ownership
-- before inserting an invitation using service role. Never expose service role to browser.
begin;
create table public.gestoria_invitations (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 email text not null,
 token_hash text not null unique,
 expires_at timestamptz not null,
 redeemed_at timestamptz
);
alter table public.gestoria_invitations enable row level security;
revoke all on public.gestoria_invitations from anon, authenticated;
-- Server generates random 256-bit token, stores SHA-256 hex hash, sends raw token privately.
create function public.gestoria_redeem_invitation(p_token_hash text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare inv public.gestoria_invitations%rowtype; verified_email text; linked uuid;
begin
 if auth.uid() is null then raise exception 'Invalid invitation'; end if;
 select email into verified_email from auth.users where id=auth.uid() and email_confirmed_at is not null;
 select * into inv from public.gestoria_invitations where token_hash=p_token_hash and redeemed_at is null and expires_at>now() for update;
 if not found or verified_email is null or lower(verified_email)<>lower(inv.email) then raise exception 'Invalid invitation'; end if;
 update public.gestoria_workers set user_id=auth.uid() where id=inv.worker_id and user_id is null returning id into linked;
 if linked is null then raise exception 'Invalid invitation'; end if;
 update public.gestoria_invitations set redeemed_at=now() where id=inv.id;
 return linked;
end; $$;
revoke all on function public.gestoria_redeem_invitation(text) from public, anon;
grant execute on function public.gestoria_redeem_invitation(text) to authenticated;
commit;
-- Token hash is itself a redemption credential: keep out of logs and URLs.
-- Email delivery, token generation, rate limiting, employer authorization endpoint,
-- revocation, and integration tests remain required before production.
