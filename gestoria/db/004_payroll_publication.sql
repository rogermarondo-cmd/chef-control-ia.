-- Draft migration, requires 001-003. Test before deployment.
begin;
create table gestoria.payroll_audit (
 id uuid primary key default gen_random_uuid(),
 document_id uuid not null references gestoria.payroll_documents(id),
 actor_id uuid not null references auth.users(id),
 action text not null check(action in ('published','withdrawn')),
 occurred_at timestamptz not null default now()
);
alter table gestoria.payroll_audit enable row level security;
revoke all on gestoria.payroll_audit from public,anon,authenticated;
create function gestoria.change_payroll_status(p_document uuid,p_status text)
returns void language plpgsql security definer set search_path='' as $$
declare
 v_actor uuid := auth.uid();
 v_doc gestoria.payroll_documents%rowtype;
begin
 if v_actor is null or p_status is null or p_status not in ('published','withdrawn') then
 raise exception 'Operation unavailable'; end if;
 select d.* into v_doc from gestoria.payroll_documents d
 join gestoria.employment_relationships e on e.id=d.relationship_id
 join gestoria.memberships m on m.organization_id=e.organization_id
 where d.id=p_document and m.user_id=v_actor and m.role in ('owner','payroll')
 for update of d;
 if not found then raise exception 'Operation unavailable'; end if;
 if not ((v_doc.status='draft' and p_status='published') or
 (v_doc.status='published' and p_status='withdrawn')) then
 raise exception 'Invalid status transition'; end if;
 if p_status='published' and not exists (
 select 1 from storage.objects where bucket_id='gestoria-payroll-private'
 and name=v_doc.private_object_key
 ) then raise exception 'Document unavailable'; end if;
 update gestoria.payroll_documents set status=p_status where id=p_document;
 insert into gestoria.payroll_audit(document_id,actor_id,action)
 values(p_document,v_actor,p_status);
end;
$$;
-- Server-only publication until PDF validation and approval endpoint exists.
revoke all on function gestoria.change_payroll_status(uuid,text) from public,anon,authenticated;
-- The eventual trusted backend must invoke through a verified user context;
-- grant execution to authenticated only after implementing approval safeguards.
-- Do not publish simulations. Validate real payroll and document integrity.
-- Withdrawal does not delete records or override legal retention obligations.
commit;
