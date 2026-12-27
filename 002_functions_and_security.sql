begin;
-- Replaces a user's case list in one transaction (same behaviour as PUT /api/mycases).
create function save_cases(p_user uuid, p_cases jsonb) returns void language plpgsql set search_path=public as $$
declare c jsonb; i bigint; old scholarship_cases; cid uuid; st text; lvl int; due timestamptz; key text;
begin
 perform 1 from app_users where id=p_user for update;
 if not found then raise exception 'unknown user'; end if;
 delete from scholarship_cases where user_id=p_user and client_id not in (select coalesce(x.v->>'id','n'||x.n) from jsonb_array_elements(p_cases) with ordinality x(v,n));
 for c,i in select v,n from jsonb_array_elements(p_cases) with ordinality x(v,n) loop
  key:=coalesce(c->>'id','n'||i);
  st:=case when c->'done'='true'::jsonb then 'resolved' else 'open' end;
  lvl:=case when c->>'level' in('1','2') then (c->>'level')::int else 0 end;
  due:=case when jsonb_typeof(c->'due')='number' and (c->>'due')::numeric between 0 and 4e12 then to_timestamp((c->>'due')::numeric/1000) end;
  select * into old from scholarship_cases where user_id=p_user and client_id=key;
  insert into scholarship_cases(user_id,client_id,position,case_title,problem_description,current_status,escalation_level,follow_up_at,client_data,created_at,resolved_at)
  values(p_user,key,i,c->>'title',c->>'report',st,lvl,due,c,
   case when jsonb_typeof(c->'opened')='number' and (c->>'opened')::numeric between 0 and 4e12 then to_timestamp((c->>'opened')::numeric/1000) else now() end,
   case when st='resolved' then case when jsonb_typeof(c->'closed')='number' and (c->>'closed')::numeric between 0 and 4e12 then to_timestamp((c->>'closed')::numeric/1000) else coalesce(old.resolved_at,now()) end end)
  on conflict(user_id,client_id) do update set position=excluded.position,case_title=excluded.case_title,problem_description=excluded.problem_description,current_status=excluded.current_status,escalation_level=excluded.escalation_level,follow_up_at=excluded.follow_up_at,client_data=excluded.client_data,resolved_at=excluded.resolved_at
  returning id into cid;
  if old.id is null then insert into case_activities(case_id,user_id,activity_type,new_status) values(cid,p_user,'created',st);
  elsif old.current_status<>st then insert into case_activities(case_id,user_id,activity_type,previous_status,new_status) values(cid,p_user,'status_changed',old.current_status,st);
  elsif old.escalation_level<>lvl then insert into case_activities(case_id,user_id,activity_type,activity_description,previous_status,new_status) values(cid,p_user,'escalated','level '||old.escalation_level||' to '||lvl,st,st);
  end if;
  if due is not null then insert into reminders(user_id,case_id,reminder_title,reminder_date,reminder_status) values(p_user,cid,'Follow up: '||(c->>'title'),due,case when st='resolved' then 'done' else 'pending' end)
   on conflict(case_id) where case_id is not null do update set reminder_title=excluded.reminder_title,reminder_date=excluded.reminder_date,reminder_status=excluded.reminder_status; end if;
  if coalesce(c->>'report','')<>'' then insert into complaint_drafts(user_id,case_id,complaint_title,complaint_content) values(p_user,cid,c->>'title',c->>'report')
   on conflict(case_id) where case_id is not null do update set complaint_title=excluded.complaint_title,complaint_content=excluded.complaint_content; end if;
 end loop;
end $$;

create function create_session(p_user uuid,p_hash text,p_expires timestamptz) returns void language plpgsql set search_path=public as $$ begin
 delete from app_sessions where user_id=p_user and (expires_at<now() or token_hash in (select token_hash from app_sessions where user_id=p_user order by created_at desc offset 4));
 insert into app_sessions(token_hash,user_id,expires_at) values(p_hash,p_user,p_expires); end $$;

-- A deletion request also removes the person from the old app_state copy.
create function delete_account(p_user uuid) returns void language plpgsql set search_path=public as $$
declare k text; begin
 select 'u:'||username into k from app_users where id=p_user;
 if to_regclass('public.app_state') is not null and k is not null then
  update app_state set data = data
   || jsonb_build_object('users',coalesce(data->'users','{}')-k,'data',coalesce(data->'data','{}')-k,
      'tokens',coalesce((select jsonb_object_agg(t.key,t.value) from jsonb_each(coalesce(data->'tokens','{}')) t where coalesce(t.value->>'u',t.value#>>'{}')<>k),'{}'),
      'cases',coalesce((select jsonb_agg(v) from jsonb_array_elements(coalesce(data->'cases','[]')) v where v->>'user' is distinct from k),'[]'))
  where id=1; end if;
 delete from app_users where id=p_user; end $$;

create function admin_stats() returns json language sql set search_path=public as $$
 select json_build_object('users',(select count(*) from app_users),'cases',count(*),'open',count(*) filter(where current_status='open'),'resolved',count(*) filter(where current_status='resolved'),'escalated',count(*) filter(where escalation_level>0)) from scholarship_cases $$;

-- Only the server (service_role) may reach these. RLS with no policy denies everyone else.
-- There are no per-user policies because auth.uid() is empty with custom login.
do $$ declare t text; begin foreach t in array array['app_users','app_sessions','profiles','scholarship_applications','scholarship_cases','case_activities','uploaded_documents','reminders','complaint_drafts','notification_preferences'] loop
 execute format('alter table %I enable row level security',t);
 execute format('revoke all on %I from public, anon, authenticated',t);
 execute format('grant select,insert,update,delete on %I to service_role',t); end loop; end $$;
revoke execute on function save_cases(uuid,jsonb),create_session(uuid,text,timestamptz),delete_account(uuid),admin_stats() from public,anon,authenticated;
grant execute on function save_cases(uuid,jsonb),create_session(uuid,text,timestamptz),delete_account(uuid),admin_stats() to service_role;
commit;
