-- LEGACY app_state-only schema for the original JSON storage mode.
-- For relational Supabase setup, use supabase/migrations/001 through 004 in order.
create table app_state (id int primary key, data jsonb not null);
alter table app_state enable row level security;

-- Only the server (service_role key) may touch this table.
revoke all on app_state from anon, authenticated;
