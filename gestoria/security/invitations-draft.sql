-- Apply only after worker-access-draft.sql in a dedicated test project.
begin;
create table public.gestoria_worker_invitations (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 invited_email text not null check (length(invited_email) between 3 and 320),
 token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 consumed_at timestamptz,
 revoked_at timestamptz,
 check (expires_at > created_at),
 check (expires_at <= created_at + interval '7 days')
);
alter table public.gestoria_worker_invitations enable row level security;
revoke all on public.gestoria_worker_invitations from public, anon, authenticated;
create index gestoria_invitation_org_idx on public.gestoria_worker_invitations(organization_id);
-- No browser policies: only trusted server operations may manage invitations.
-- Server must verify employer role, normalize email, generate cryptographically
-- random tokens, verify authenticated email, and consume atomically.
-- This migration does not implement sending or acceptance.
commit;
