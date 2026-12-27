-- Copies app_state into the new tables. Read-only on app_state. Runs only into empty tables.
-- Stop the web service first so nothing is written during the copy.
do $$
declare d jsonb; u record; uid uuid; cases jsonb;
begin
 if exists(select 1 from app_users) then raise exception 'app_users is not empty: copy was already done or the new mode is in use'; end if;
 select data into d from app_state where id=1;
 if d is null then raise notice 'app_state is empty, nothing to copy'; return; end if;
 for u in select key,value from jsonb_each(coalesce(d->'users','{}')) loop
  insert into app_users(username,password_salt,password_hash) values(substr(u.key,3),u.value->>'s',u.value->>'h') returning id into uid;
  select coalesce(jsonb_agg(v order by n),'[]') into cases from (
   select distinct on (coalesce(v->>'id','n'||n)) v,n from jsonb_array_elements(coalesce(d->'data'->u.key,'[]')) with ordinality x(v,n)
   where jsonb_typeof(v->'title')='string' order by coalesce(v->>'id','n'||n),n) q;
  -- cases without an id get a stable one
  select coalesce(jsonb_agg(case when v ? 'id' then v else v||jsonb_build_object('id','m'||n) end order by n),'[]') into cases from jsonb_array_elements(cases) with ordinality x(v,n);
  perform save_cases(uid,cases);
 end loop;
 insert into app_sessions(token_hash,user_id,expires_at)
  select t.key,a.id,to_timestamp((t.value->>'exp')::numeric/1000) from jsonb_each(coalesce(d->'tokens','{}')) t
  join app_users a on 'u:'||a.username=t.value->>'u' where (t.value->>'exp')::numeric>extract(epoch from now())*1000;
end $$;
-- Verify: both numbers in each row should match (duplicate or title-less cases are skipped).
select 'users' as item,(select count(*) from jsonb_object_keys(data->'users')) as in_app_state,(select count(*) from app_users) as copied from app_state where id=1
union all select 'cases',(select coalesce(sum(jsonb_array_length(value)),0) from jsonb_each(coalesce(data->'data','{}'))),(select count(*) from scholarship_cases) from app_state where id=1;
