-- Dedicated Gestoria Supabase project; after 001.
begin;
create table public.gestoria_contracts (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 start_date date not null,
 end_date date check(end_date>=start_date),
 contract_type text not null,
 weekly_hours numeric(5,2) not null check(weekly_hours>0 and weekly_hours<=168),
 annual_gross numeric(12,2) not null check(annual_gross>=0),
 storage_path text not null unique,
 created_at timestamptz not null default now()
);
alter table public.gestoria_contracts enable row level security;
revoke all on public.gestoria_contracts from anon,authenticated;
grant select on public.gestoria_contracts to authenticated;
create policy contract_worker_read on public.gestoria_contracts for select to authenticated using (exists(select 1 from public.gestoria_workers w where w.id=worker_id and w.user_id=auth.uid()));
create policy contract_owner_read on public.gestoria_contracts for select to authenticated using (exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=worker_id and o.owner_id=auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('gestoria-contracts','gestoria-contracts',false,10485760,array['application/pdf']);
create policy gestoria_contract_object_read on storage.objects for select to authenticated using (bucket_id='gestoria-contracts' and exists(select 1 from public.gestoria_contracts c where c.storage_path=storage.objects.name));
-- Server-only writes. Validate ownership, contract terms, legal limits and PDF contents.
-- No electronic signature or official filing is implemented by this migration.
commit;
