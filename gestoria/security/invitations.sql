-- Apply after worker_portal.sql in a test environment first.
begin;
create table gestoria.worker_invitations (
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null references auth.users(id),
 email text not null check (email = lower(trim(email))),
 token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
 expires_at timestamptz not null default (now() + interval '48 hours'),
 accepted_at timestamptz,
 revoked_at timestamptz,
 created_at timestamptz not null default now()
);
alter table gestoria.worker_invitations enable row level security;
revoke all on gestoria.worker_invitations from public, anon, authenticated;
grant select,insert,update on gestoria.worker_invitations to service_role;
grant usage on schema gestoria to service_role;
grant select,insert,update on gestoria.employments to service_role;
-- Trusted backend must authenticate employer, validate organization membership,
-- generate 32 random bytes, store SHA-256 digest only, and send link by email.
-- Acceptance must verify authenticated user's confirmed email, expiry and
-- revocation, then lock invitation and create employment in one transaction.
-- Never expose service_role credentials to the browser.
commit;
