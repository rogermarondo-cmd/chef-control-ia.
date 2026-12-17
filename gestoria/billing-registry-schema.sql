begin;
create table gestoria.billing_contacts(
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null references gestoria.employers(id),
 display_name text not null check(length(trim(display_name)) between 1 and 250),
 role text not null check(role in ('customer','supplier','both')),
 unique(employer_id,id)
);
create table gestoria.billing_drafts(
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null references gestoria.employers(id),
 contact_id uuid not null,
 direction text not null check(direction in ('issued','received')),
 document_date date not null,
 created_at timestamptz not null default now(),
 foreign key(employer_id,contact_id) references gestoria.billing_contacts(employer_id,id),
 unique(employer_id,id)
);
create table gestoria.billing_draft_lines(
 id uuid primary key default gen_random_uuid(),
 employer_id uuid not null,
 draft_id uuid not null,
 description text not null check(length(trim(description)) between 1 and 500),
 base_cents bigint not null check(base_cents between -100000000000 and 100000000000),
 vat_rate_bps integer not null check(vat_rate_bps between 0 and 10000),
 foreign key(employer_id,draft_id) references gestoria.billing_drafts(employer_id,id)
);
do $$ declare t text; begin
 foreach t in array array['billing_contacts','billing_drafts','billing_draft_lines'] loop
 execute format('alter table gestoria.%I enable row level security',t);
 execute format('revoke all on gestoria.%I from public,anon,authenticated',t);
 execute format('grant select on gestoria.%I to authenticated',t);
 execute format('grant select,insert,update on gestoria.%I to service_role',t);
 execute format('create policy owner_read on gestoria.%I for select to authenticated using (exists(select 1 from gestoria.employers e where e.id=employer_id and e.owner_id=auth.uid()))',t);
 end loop;
end $$;
-- Drafts only, not issued fiscal invoices. Trusted server must authorize writes.
-- Fiscal identifiers, immutable issuance, numbering, retention and regulatory compliance pending.
commit;
