-- Apply after 001 in dedicated Gestoria Supabase project.
begin;
create table public.gestoria_tax_obligations (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.gestoria_organizations(id),
 form_code text not null,
 tax_period text not null,
 authority text not null,
 due_date date not null,
 source_url text not null check(source_url like 'https://%'),
 verified_at timestamptz not null,
 status text not null default 'pending' check(status in ('pending','prepared','submitted','not_applicable')),
 unique(organization_id,form_code,tax_period,authority)
);
create table public.gestoria_tax_reminders (
 id uuid primary key default gen_random_uuid(),
 obligation_id uuid not null references public.gestoria_tax_obligations(id) on delete cascade,
 scheduled_at timestamptz not null,
 sent_at timestamptz,
 cancelled_at timestamptz,
 unique(obligation_id,scheduled_at)
);
alter table public.gestoria_tax_obligations enable row level security;
alter table public.gestoria_tax_reminders enable row level security;
revoke all on public.gestoria_tax_obligations,public.gestoria_tax_reminders from anon,authenticated;
grant select on public.gestoria_tax_obligations,public.gestoria_tax_reminders to authenticated;
create policy tax_owner_read on public.gestoria_tax_obligations for select to authenticated using (exists(select 1 from public.gestoria_organizations o where o.id=organization_id and o.owner_id=auth.uid()));
create policy tax_reminder_owner_read on public.gestoria_tax_reminders for select to authenticated using (exists(select 1 from public.gestoria_tax_obligations t where t.id=obligation_id));
-- Trusted server verifies official authority sources, taxpayer applicability,
-- payment method deadlines, regional rules and reminder preferences.
-- No actual deadlines seeded; no filing or notification delivery implemented.
commit;
