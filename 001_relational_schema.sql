-- Creates new tables only. app_state is not changed.
-- Auth is the app's own username/password, so profiles reference app_users (not auth.users).
begin;
create table app_users(id uuid primary key default gen_random_uuid(), username text not null unique check(length(username) between 1 and 200), password_salt text not null, password_hash text not null, created_at timestamptz not null default now());
create table app_sessions(token_hash text primary key, user_id uuid not null references app_users on delete cascade, expires_at timestamptz not null, created_at timestamptz not null default now());
create table profiles(id uuid primary key references app_users on delete cascade, full_name text, email text, mobile_number text, preferred_language text not null default 'en' check(preferred_language in('en','hi','mr')), created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table scholarship_applications(id uuid primary key default gen_random_uuid(), user_id uuid not null references app_users on delete cascade, scholarship_name text not null, academic_year text check(academic_year ~ '^\d{4}-\d{2}$'), application_id text, institution_name text, department text, application_status text, payment_status text, application_date date, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id), unique(user_id,application_id,academic_year));
create table scholarship_cases(id uuid primary key default gen_random_uuid(), user_id uuid not null references app_users on delete cascade, application_id uuid, client_id text not null, position int not null default 0, case_title text not null, problem_category text, problem_description text, priority text not null default 'normal' check(priority in('low','normal','high')), current_status text not null default 'open' check(current_status in('open','resolved')), escalation_level smallint not null default 0 check(escalation_level between 0 and 2), follow_up_at timestamptz, client_data jsonb not null default '{}', created_at timestamptz not null default now(), updated_at timestamptz not null default now(), resolved_at timestamptz, unique(user_id,client_id), unique(id,user_id),
 foreign key(application_id,user_id) references scholarship_applications(id,user_id) on delete set null(application_id));
-- The (id,user_id) foreign keys below make it impossible to attach a row to another user's case.
create table case_activities(id uuid primary key default gen_random_uuid(), case_id uuid not null, user_id uuid not null references app_users on delete cascade, activity_type text not null, activity_description text, previous_status text, new_status text, created_at timestamptz not null default now(), foreign key(case_id,user_id) references scholarship_cases(id,user_id) on delete cascade);
create table uploaded_documents(id uuid primary key default gen_random_uuid(), user_id uuid not null references app_users on delete cascade, case_id uuid, document_name text not null, document_type text not null, storage_path text not null unique, file_size bigint not null check(file_size between 1 and 5242880), processing_status text not null default 'pending' check(processing_status in('pending','processed','failed')), created_at timestamptz not null default now(), deleted_at timestamptz, check(storage_path like user_id::text||'/%'), foreign key(case_id,user_id) references scholarship_cases(id,user_id) on delete set null(case_id));
create table reminders(id uuid primary key default gen_random_uuid(), user_id uuid not null references app_users on delete cascade, case_id uuid, reminder_title text not null, reminder_description text, reminder_date timestamptz not null, reminder_status text not null default 'pending' check(reminder_status in('pending','done','cancelled')), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), foreign key(case_id,user_id) references scholarship_cases(id,user_id) on delete cascade);
create unique index one_followup_per_case on reminders(case_id) where case_id is not null;
create table complaint_drafts(id uuid primary key default gen_random_uuid(), user_id uuid not null references app_users on delete cascade, case_id uuid, complaint_title text not null, complaint_content text not null, language text not null default 'en', created_at timestamptz not null default now(), updated_at timestamptz not null default now(), foreign key(case_id,user_id) references scholarship_cases(id,user_id) on delete cascade);
create unique index one_draft_per_case on complaint_drafts(case_id) where case_id is not null;
create table notification_preferences(id uuid primary key default gen_random_uuid(), user_id uuid not null unique references app_users on delete cascade, email_notifications boolean not null default false, reminder_notifications boolean not null default true, preferred_language text not null default 'en' check(preferred_language in('en','hi','mr')), created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create index on app_sessions(user_id);
create index on scholarship_cases(user_id,position);
create index on case_activities(case_id,created_at);
create index on case_activities(user_id);
create index on uploaded_documents(user_id) where deleted_at is null;
create index on reminders(user_id,reminder_date);
create index on complaint_drafts(user_id);

create function touch() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
do $$ declare t text; begin foreach t in array array['profiles','scholarship_applications','scholarship_cases','reminders','complaint_drafts','notification_preferences'] loop
 execute format('create trigger touch before update on %I for each row execute function touch()',t); end loop; end $$;
create function new_user_defaults() returns trigger language plpgsql as $$ begin insert into profiles(id) values(new.id); insert into notification_preferences(user_id) values(new.id); return new; end $$;
create trigger defaults after insert on app_users for each row execute function new_user_defaults();
commit;
