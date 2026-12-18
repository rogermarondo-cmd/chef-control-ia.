begin;
create extension if not exists btree_gist;
create table public.gestoria_legal_appointments (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 lawyer_id uuid not null references public.gestoria_legal_professionals(user_id),
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 mode text not null check(mode in ('online','office')),
 status text not null default 'pending' check(status in ('pending','confirmed','declined','cancelled')),
 created_at timestamptz not null default now(),
 check(ends_at>starts_at and ends_at-starts_at<=interval '2 hours'),
 exclude using gist (lawyer_id with =, tstzrange(starts_at,ends_at,'[)') with &&) where (status='confirmed')
);
alter table public.gestoria_legal_appointments enable row level security;
alter table public.gestoria_legal_appointments force row level security;
revoke all on public.gestoria_legal_appointments from anon,authenticated;
grant select on public.gestoria_legal_appointments to authenticated;
create policy appointment_participant_read on public.gestoria_legal_appointments for select to authenticated using (owner_id=(select auth.uid()) or (lawyer_id=(select auth.uid()) and exists(select 1 from public.gestoria_legal_professionals p where p.user_id=lawyer_id and p.verified)));
-- All writes through trusted backend, checking actor, verification and state transition.
-- Catch exclusion violation 23P01 and return a slot-unavailable response.
commit;
