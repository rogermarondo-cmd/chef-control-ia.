-- Draft migration for isolated test environment; apply after worker-access-schema.sql.
begin;
create table gestoria.worker_invitations (
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null references gestoria.employers(id),
 recipient_email text not null check (length(recipient_email) between 3 and 320),
 token_hash bytea not null unique check (octet_length(token_hash)=32),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '24 hours'),
 accepted_at timestamptz,
 revoked_at timestamptz,
 accepted_by uuid references auth.users(id),
 check (expires_at > created_at),
 check ((accepted_at is null) = (accepted_by is null)),
 check (accepted_at is null or revoked_at is null)
);
alter table gestoria.worker_invitations enable row level security;
revoke all on gestoria.worker_invitations from public, anon, authenticated;
grant select,insert,update on gestoria.worker_invitations to service_role;
grant usage on schema gestoria to service_role;
create index worker_invitation_employer_idx on gestoria.worker_invitations(employer_id);
-- No browser access, including token hashes.
-- Server must validate ownership, verified recipient email, expiry and token hash.
-- Accept invitation and create membership atomically with a row lock.
-- Never reactivate an inactive membership implicitly.
-- Delivery, rate limiting, retention, audit and transaction endpoint remain pending.
commit;
