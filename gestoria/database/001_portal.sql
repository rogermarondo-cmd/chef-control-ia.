-- Supabase migration draft; apply only to a dedicated Gestoria project.
begin;
create table public.gestoria_organizations (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id),
 name text not null
);
create table public.gestoria_workers (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 user_id uuid not null references auth.users(id),
 unique(organization_id,user_id)
);
create table public.gestoria_payslips (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 period date not null,
 storage_path text not null,
 unique(worker_id,period)
);
alter table public.gestoria_organizations enable row level security;
alter table public.gestoria_workers enable row level security;
alter table public.gestoria_payslips enable row level security;
create policy organization_owner_read on public.gestoria_organizations for select to authenticated using (owner_id=auth.uid());
create policy worker_self_read on public.gestoria_workers for select to authenticated using (user_id=auth.uid());
create policy worker_owner_read on public.gestoria_workers for select to authenticated using (exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid()));
create policy payslip_self_read on public.gestoria_payslips for select to authenticated using (exists(select 1 from public.gestoria_workers w where w.id=worker_id and w.user_id=auth.uid()));
create policy payslip_owner_read on public.gestoria_payslips for select to authenticated using (exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=worker_id and o.owner_id=auth.uid()));
-- No client write policies: trusted server must validate invitations and writes.
-- Private storage bucket and object access policies must be configured separately.
commit;
