#!/bin/bash
# Real PostgreSQL + PostgREST integration test. Needs: PGBIN, POSTGREST (binary paths). Run as a non-root user.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); W=$(mktemp -d); PGBIN=${PGBIN:?}; POSTGREST=${POSTGREST:?}
cp -r "$ROOT"/{server.js,store.js,public,supabase.sql,supabase,tests} "$W"; cd "$W"
$PGBIN/initdb -D pg -U postgres >/dev/null; $PGBIN/pg_ctl -D pg -o "-p 5544 -k $W" -l pg.log start >/dev/null
trap '$PGBIN/pg_ctl -D pg stop >/dev/null; kill $(jobs -p) 2>/dev/null' EXIT
S="psql -h $W -p 5544 -U postgres -v ON_ERROR_STOP=1 -q"
$S -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; grant usage on schema public to anon,authenticated,service_role; alter default privileges in schema public grant all on tables to anon,authenticated,service_role;"
$S -f supabase.sql; $S -c "grant all on app_state to service_role"
SECRET=test-secret-test-secret-test-secret-123
printf 'db-uri="postgres://postgres@/postgres?host=%s&port=5544"\ndb-schemas="public"\ndb-anon-role="anon"\njwt-secret="%s"\nserver-port=3333\n' "$W" "$SECRET" > pr.conf
$POSTGREST pr.conf >pr.log 2>&1 &
node tests/db.test.js "$W" "$SECRET" "$S"
