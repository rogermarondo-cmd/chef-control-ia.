-- Apply after 001 and 011.
begin;
create table public.gestoria_cash_accounts (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 name text not null,
 opening_balance_cents bigint not null default 0,
 opening_date date not null,
 unique(id,organization_id)
);
create table public.gestoria_cash_movements (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 account_id uuid not null,
 movement_date date not null,
 amount_cents bigint not null check(amount_cents<>0),
 description text not null,
 status text not null default 'forecast' check(status in ('forecast','confirmed','cancelled')),
 foreign key(account_id,organization_id) references public.gestoria_cash_accounts(id,organization_id)
);
alter table public.gestoria_cash_accounts enable row level security;
alter table public.gestoria_cash_movements enable row level security;
revoke all on public.gestoria_cash_accounts,public.gestoria_cash_movements from anon,authenticated;
grant select on public.gestoria_cash_accounts,public.gestoria_cash_movements to authenticated;
create policy cash_account_owner_read on public.gestoria_cash_accounts for select to authenticated using (exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid()));
create policy cash_movement_owner_read on public.gestoria_cash_movements for select to authenticated using (exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid()));
-- Server-only writes. Reconcile confirmed movements, avoid duplicate imports,
-- validate dates and paired transfers. Forecasts are not actual bank balances.
-- No bank credentials, bank connection or cross-app sharing implemented.
commit;
