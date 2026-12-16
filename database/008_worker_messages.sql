begin;
create table public.gestoria_messages (
 id uuid primary key default gen_random_uuid(),
 worker_id uuid not null references public.gestoria_workers(id),
 sender_id uuid not null references auth.users(id),
 body text not null check(char_length(btrim(body)) between 1 and 4000),
 sent_at timestamptz not null default now()
);
create index on public.gestoria_messages(worker_id,sent_at);
alter table public.gestoria_messages enable row level security;
revoke insert,update,delete on public.gestoria_messages from anon,authenticated;
create policy message_read on public.gestoria_messages for select to authenticated using (
 exists(select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id where w.id=worker_id and (w.user_id=auth.uid() or e.owner_id=auth.uid())));
create function public.gestoria_send_message(p_worker uuid,p_body text) returns uuid
language plpgsql security definer set search_path='' as $$
declare new_id uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.gestoria_workers w join public.gestoria_employers e on e.id=w.employer_id where w.id=p_worker and (w.user_id=auth.uid() or e.owner_id=auth.uid())) then raise exception 'Unauthorized'; end if;
 insert into public.gestoria_messages(worker_id,sender_id,body) values(p_worker,auth.uid(),p_body) returning id into new_id;
 return new_id;
end; $$;
revoke all on function public.gestoria_send_message(uuid,text) from public,anon;
grant execute on function public.gestoria_send_message(uuid,text) to authenticated;
commit;
-- Pending: UI with plain-text rendering, rate limits, read receipts, notification
-- delivery, employment termination access rules, retention and integration tests.
-- Do not send medical records or payroll attachments through messages.
