-- TEST ONLY. Requires worker-schema-draft.sql.
-- Server-only persistence; does not send mail or activate accounts.
begin;
create table gestoria.invitations (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 employment_id uuid not null,
 recipient_email text not null check(length(recipient_email) between 3 and 320),
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 consumed_at timestamptz,
 revoked_at timestamptz,
 foreign key(organization_id,employment_id) references gestoria.employment(organization_id,id),
 check(expires_at > created_at),
 check(expires_at <= created_at + interval '7 days'),
 check(consumed_at is null or (consumed_at >= created_at and consumed_at <= expires_at)),
 check(not (consumed_at is not null and revoked_at is not null))
);
create unique index one_pending_invitation_per_employment on gestoria.invitations(employment_id)
 where consumed_at is null and revoked_at is null;
alter table gestoria.invitations enable row level security;
alter table gestoria.invitations force row level security;
revoke all on gestoria.invitations from public, anon, authenticated;
-- Backend must authorize active employer membership, generate cryptographically
-- random token, store only SHA-256 hash, and revoke prior pending invitations
-- transactionally before replacement (including expired ones).
-- Acceptance must verify confirmed recipient email, lock invitation and employment,
-- reject expired/revoked/consumed tokens and already-linked employment, bind
-- auth user and mark consumed in one transaction. Never log raw tokens.
-- Rate limit, audit, and use generic errors. No public grants or RPC yet.
commit;
