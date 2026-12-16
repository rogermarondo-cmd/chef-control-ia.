-- Run only against an isolated Supabase test database after migration.
-- Supply existing test auth.users UUIDs through psql variables employer, worker, outsider.
\set ON_ERROR_STOP on
begin;
insert into gestoria.employments(employer_id,worker_id) values (:'employer', :'worker') returning id as employment_id \gset
insert into gestoria.worker_documents(employment_id,title,storage_path) values (:'employment_id','Test payroll','test/' || :'employment_id');
select set_config('test.employment_id', :'employment_id', true);
set local role authenticated;
select set_config('request.jwt.claim.sub', :'worker', true);
do $$ begin
 if (select count(*) from gestoria.worker_documents where employment_id=current_setting('test.employment_id')::uuid) <> 1 then raise exception 'Worker cannot read own document'; end if;
end $$;
select set_config('request.jwt.claim.sub', :'outsider', true);
do $$ begin
 if exists(select 1 from gestoria.worker_documents where employment_id=current_setting('test.employment_id')::uuid) then raise exception 'Cross-account document exposure'; end if;
 if exists(select 1 from gestoria.employments where id=current_setting('test.employment_id')::uuid) then raise exception 'Cross-account employment exposure'; end if;
end $$;
select set_config('request.jwt.claim.sub', :'employer', true);
do $$ begin
 if not exists(select 1 from gestoria.worker_documents where employment_id=current_setting('test.employment_id')::uuid) then raise exception 'Employer cannot read document'; end if;
end $$;
rollback;
