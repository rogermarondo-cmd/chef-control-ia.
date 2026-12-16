begin;
create table public.gestoria_worker_messages (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 sender_id uuid not null references auth.users(id),
 body text not null check(char_length(btrim(body)) between 1 and 4000),
 created_at timestamptz not null default now()
);
create index gestoria_messages_worker_created on public.gestoria_worker_messages(worker_id,created_at,id);
alter table public.gestoria_worker_messages enable row level security;
revoke all on public.gestoria_worker_messages from public,anon,authenticated;
grant select on public.gestoria_worker_messages to authenticated;
grant select,insert on public.gestoria_worker_messages to service_role;
create policy gestoria_messages_read on public.gestoria_worker_messages for select to authenticated using (
 exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=worker_id and (w.user_id=auth.uid() or o.owner_id=auth.uid()))
);
create function public.gestoria_send_worker_message(p_user uuid,p_worker uuid,p_body text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare mid uuid;
begin
 if p_body is null or char_length(btrim(p_body)) not between 1 and 4000 then raise exception 'Invalid message'; end if;
 if not exists(select 1 from public.gestoria_workers w join public.gestoria_organizations o on o.id=w.organization_id where w.id=p_worker and (w.user_id=p_user or o.owner_id=p_user)) then raise exception 'Access denied'; end if;
 insert into public.gestoria_worker_messages(worker_id,sender_id,body) values(p_worker,p_user,btrim(p_body)) returning id into mid;
 return mid;
end; $$;
revoke all on function public.gestoria_send_worker_message(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.gestoria_send_worker_message(uuid,uuid,text) to service_role;
-- Derive sender from verified session. Validate employment lifecycle and rate limits.
-- Render messages as plain text; no attachments or external delivery yet.
-- Retention, privacy notices, abuse reporting and authorization tests pending.
commit;
