begin;
create table public.gestoria_worker_notifications (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 event_type text not null check(event_type in ('payslip','leave','schedule','contract','general')),
 created_at timestamptz not null default now(),
 read_at timestamptz
);
create index gestoria_notifications_worker_created on public.gestoria_worker_notifications(worker_id,created_at desc);
alter table public.gestoria_worker_notifications enable row level security;
revoke all on public.gestoria_worker_notifications from public,anon,authenticated;
grant select on public.gestoria_worker_notifications to authenticated;
grant select,insert,update on public.gestoria_worker_notifications to service_role;
create policy gestoria_notification_read on public.gestoria_worker_notifications for select to authenticated using (
 exists(select 1 from public.gestoria_workers w where w.id=worker_id and w.user_id=auth.uid())
);
create function public.gestoria_mark_notification_read(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 update public.gestoria_worker_notifications n set read_at=coalesce(n.read_at,now())
 where n.id=p_id and exists(select 1 from public.gestoria_workers w where w.id=n.worker_id and w.user_id=auth.uid());
 return found;
end; $$;
revoke all on function public.gestoria_mark_notification_read(uuid) from public,anon;
grant execute on function public.gestoria_mark_notification_read(uuid) to authenticated;
-- Event codes are translated by the frontend. No salary or medical data in notifications.
-- Event producers, delivery, deduplication, retention and authorization tests pending.
commit;
