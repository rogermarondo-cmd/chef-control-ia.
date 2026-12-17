-- Run only in a disposable Supabase test database after applying worker-access-schema.sql.
-- Requires three existing synthetic auth.users IDs, supplied via psql variables owner_id, worker_id, outsider_id.
\set ON_ERROR_STOP on
begin;
insert into gestoria.employers(id,owner_id) values ('11111111-1111-4111-8111-111111111111', :'owner_id');
insert into gestoria.memberships(id,employer_id,worker_id) values ('22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111', :'worker_id');
insert into gestoria.documents(id,membership_id,title,period) values ('33333333-3333-4333-8333-333333333333','22222222-2222-4222-8222-222222222222','Synthetic payroll','2026-12-01');
set local role authenticated;
select set_config('request.jwt.claim.sub', :'worker_id', true);
do $$ begin
 if not exists(select 1 from gestoria.documents where id='33333333-3333-4333-8333-333333333333') then raise exception 'Worker cannot read own document'; end if;
 if has_table_privilege(current_user,'gestoria.documents','INSERT') then raise exception 'Unexpected client write permission'; end if;
end $$;
select set_config('request.jwt.claim.sub', :'outsider_id', true);
do $$ begin
 if exists(select 1 from gestoria.documents where id='33333333-3333-4333-8333-333333333333') then raise exception 'Cross-user document leak'; end if;
end $$;
select set_config('request.jwt.claim.sub', :'owner_id', true);
do $$ begin
 if not exists(select 1 from gestoria.documents where id='33333333-3333-4333-8333-333333333333') then raise exception 'Owner cannot read company document'; end if;
end $$;
reset role;
update gestoria.memberships set active=false where id='22222222-2222-4222-8222-222222222222';
set local role authenticated;
select set_config('request.jwt.claim.sub', :'worker_id', true);
do $$ begin
 if exists(select 1 from gestoria.documents where id='33333333-3333-4333-8333-333333333333') then raise exception 'Inactive membership still has access'; end if;
end $$;
rollback;
-- Former-worker document retention and lawful access require separate policy review.
