-- Additive integration migration. Does not recreate or drop any existing table/function.
begin;

create index if not exists scholarship_applications_user_year_idx on scholarship_applications(user_id, academic_year desc);
create index if not exists scholarship_applications_user_created_idx on scholarship_applications(user_id, created_at desc);
create index if not exists scholarship_cases_user_updated_idx on scholarship_cases(user_id, updated_at desc);
create index if not exists scholarship_cases_application_idx on scholarship_cases(user_id, application_id, updated_at desc);
create index if not exists reminders_user_status_date_idx on reminders(user_id, reminder_status, reminder_date);
create index if not exists complaint_drafts_user_updated_idx on complaint_drafts(user_id, updated_at desc);
create index if not exists uploaded_documents_case_idx on uploaded_documents(user_id, case_id) where deleted_at is null;

-- Keep the profile and notification language preferences in sync atomically.
create or replace function update_profile(p_user uuid,p_full_name text,p_email text,p_mobile text,p_language text,p_expected timestamptz default null)
returns profiles language plpgsql set search_path=public as $$
declare result profiles;
begin
 if p_language not in ('en','hi','mr') then raise exception 'invalid language'; end if;
 update profiles set full_name=nullif(trim(p_full_name),''),email=nullif(trim(p_email),''),mobile_number=nullif(trim(p_mobile),''),preferred_language=p_language
 where id=p_user and (p_expected is null or updated_at=p_expected) returning * into result;
 if not found then if exists(select 1 from profiles where id=p_user) then return null; else raise exception 'profile not found'; end if; end if;
 update notification_preferences set preferred_language=p_language,updated_at=now() where user_id=p_user;
 return result;
end $$;

-- Transactional case upsert. The client_data JSONB field preserves the legacy UI contract.
create or replace function upsert_case(p_user uuid,p_client_id text,p_application_id uuid,p_case jsonb)
returns scholarship_cases language plpgsql set search_path=public as $$
declare old_row scholarship_cases; new_row scholarship_cases; st text; lvl int; pri text; due timestamptz; title text; descr text;
begin
 if not exists(select 1 from app_users where id=p_user) then raise exception 'unknown user'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_client_id,0));
 if p_application_id is not null and not exists(select 1 from scholarship_applications where id=p_application_id and user_id=p_user) then raise exception 'application not found'; end if;
 title:=left(coalesce(nullif(trim(coalesce(p_case->>'title',p_case->>'case_title','')),''),'Scholarship follow-up'),160);
 descr:=left(coalesce(p_case->>'report',p_case->>'description',p_case->>'problem_description',''),5000);
 st:=case when p_case->'done'='true'::jsonb or p_case->>'current_status'='resolved' then 'resolved' else 'open' end;
 lvl:=case when coalesce(p_case->>'level',p_case->>'escalation_level','') ~ '^[0-9]{1,2}$' then greatest(0,least(2,(coalesce(p_case->>'level',p_case->>'escalation_level'))::int)) else 0 end;
 pri:=case when p_case->>'priority' in ('low','normal','high') then p_case->>'priority' else 'normal' end;
 if jsonb_typeof(p_case->'due')='number' and (p_case->>'due')::numeric between 0 and 4000000000000 then due:=to_timestamp((p_case->>'due')::numeric/1000);
 elsif coalesce(p_case->>'follow_up_at','') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T' then begin due:=(p_case->>'follow_up_at')::timestamptz; exception when others then due:=null; end; end if;
 select * into old_row from scholarship_cases where user_id=p_user and client_id=p_client_id for update;
 insert into scholarship_cases(user_id,application_id,client_id,position,case_title,problem_category,problem_description,priority,current_status,escalation_level,follow_up_at,client_data,resolved_at)
 values(p_user,p_application_id,p_client_id,case when coalesce(p_case->>'position','') ~ '^-?[0-9]{1,9}$' then (p_case->>'position')::int else 0 end,title,left(coalesce(p_case->>'category',p_case->>'problem_category',''),100),descr,pri,st,lvl,due,p_case,case when st='resolved' then now() end)
 on conflict(user_id,client_id) do update set application_id=excluded.application_id,case_title=excluded.case_title,problem_category=excluded.problem_category,problem_description=excluded.problem_description,priority=excluded.priority,current_status=excluded.current_status,escalation_level=excluded.escalation_level,follow_up_at=excluded.follow_up_at,client_data=excluded.client_data,resolved_at=case when excluded.current_status='resolved' then coalesce(scholarship_cases.resolved_at,now()) else null end
 returning * into new_row;
 if old_row.id is null then
  insert into case_activities(case_id,user_id,activity_type,activity_description,new_status) values(new_row.id,p_user,'created','Case created',st);
 elsif old_row.current_status<>new_row.current_status then
  insert into case_activities(case_id,user_id,activity_type,activity_description,previous_status,new_status) values(new_row.id,p_user,'status_changed','Case status updated',old_row.current_status,new_row.current_status);
 elsif old_row.escalation_level<>new_row.escalation_level then
  insert into case_activities(case_id,user_id,activity_type,activity_description,previous_status,new_status) values(new_row.id,p_user,'escalated','Escalation level changed from '||old_row.escalation_level||' to '||new_row.escalation_level,old_row.current_status,new_row.current_status);
 else
  insert into case_activities(case_id,user_id,activity_type,activity_description,previous_status,new_status) values(new_row.id,p_user,'updated','Case details updated',old_row.current_status,new_row.current_status);
 end if;
 return new_row;
end $$;


create or replace function save_complaint_draft(p_user uuid,p_case uuid,p_title text,p_content text,p_language text)
returns complaint_drafts language plpgsql set search_path=public as $$
declare result complaint_drafts;
begin
 if p_language not in ('en','hi','mr') then raise exception 'invalid language'; end if;
 if p_case is not null and not exists(select 1 from scholarship_cases where id=p_case and user_id=p_user) then raise exception 'case not found'; end if;
 if p_case is null then
  insert into complaint_drafts(user_id,case_id,complaint_title,complaint_content,language) values(p_user,null,p_title,p_content,p_language) returning * into result;
 else
  insert into complaint_drafts(user_id,case_id,complaint_title,complaint_content,language) values(p_user,p_case,p_title,p_content,p_language)
  on conflict(case_id) where case_id is not null do update set complaint_title=excluded.complaint_title,complaint_content=excluded.complaint_content,language=excluded.language returning * into result;
 end if;
 return result;
end $$;

-- Supabase Storage bucket is private. Only the backend service role accesses it;
-- browsers never receive public URLs or the service-role key.
do $$ begin
 if to_regclass('storage.buckets') is not null then
  insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('paisaatka-private','paisaatka-private',false,5242880,array['image/jpeg','image/png','application/pdf'])
  on conflict(id) do update set public=false,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;
 end if;
end $$;

revoke execute on function update_profile(uuid,text,text,text,text,timestamptz),upsert_case(uuid,text,uuid,jsonb),save_complaint_draft(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function update_profile(uuid,text,text,text,text,timestamptz),upsert_case(uuid,text,uuid,jsonb),save_complaint_draft(uuid,uuid,text,text,text) to service_role;
commit;
