-- Run only in a disposable Supabase test project after worker-access-draft.sql.
-- Requires two existing synthetic auth users, supplied as psql variables worker_a and worker_b.
\set ON_ERROR_STOP on
begin;
select set_config('gestoria.test_a', :'worker_a', true);
select set_config('gestoria.test_b', :'worker_b', true);
do $$ begin
 if current_setting('gestoria.test_a') = current_setting('gestoria.test_b') then raise exception 'Distinct test users required'; end if;
end $$;
insert into public.gestoria_organizations(id,name) values ('f0000000-0000-4000-8000-000000000001','Synthetic A'),('f0000000-0000-4000-8000-000000000002','Synthetic B');
insert into public.gestoria_memberships values
 ('f0000000-0000-4000-8000-000000000001',current_setting('gestoria.test_a')::uuid,'worker'),
 ('f0000000-0000-4000-8000-000000000002',current_setting('gestoria.test_b')::uuid,'worker');
insert into public.gestoria_worker_documents(organization_id,worker_id,document_type) select organization_id,user_id,'payroll' from public.gestoria_memberships where organization_id in ('f0000000-0000-4000-8000-000000000001','f0000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('gestoria.test_a'),true);
do $$ begin
 if (select count(*) from public.gestoria_worker_documents where organization_id='f0000000-0000-4000-8000-000000000001') <> 1 then raise exception 'Own document missing'; end if;
 if exists(select 1 from public.gestoria_worker_documents where worker_id <> auth.uid()) then raise exception 'Cross-user disclosure'; end if;
 if exists(select 1 from public.gestoria_memberships where user_id <> auth.uid()) then raise exception 'Membership disclosure'; end if;
 if has_table_privilege(current_user,'public.gestoria_memberships','INSERT') or has_table_privilege(current_user,'public.gestoria_memberships','UPDATE') then raise exception 'Unexpected membership write privilege'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 if has_table_privilege(current_user,'public.gestoria_worker_documents','SELECT') then raise exception 'Anonymous read privilege'; end if;
end $$;
rollback;
