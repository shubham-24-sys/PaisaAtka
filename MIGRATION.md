# PaisaAtka relational migration and deployment

## Before you switch

1. Create a staging Supabase project or take a verified backup of the production database, including the `app_state` row.
2. Keep the Node service in its existing mode while preparing the migration.
3. Apply SQL files in the Supabase SQL Editor in this exact order:
   - `supabase/migrations/001_relational_schema.sql`
   - `supabase/migrations/002_functions_and_security.sql`
   - `supabase/migrations/003_copy_from_app_state.sql` (only for the one-time data copy)
   - `supabase/migrations/004_feature_api_integration.sql`
4. Check the `003` copy counts before switching. Confirm existing users can log in and their cases appear.
5. Confirm the private `paisaatka-private` Storage bucket exists and is not public.
6. Set `DB_MODE=relational`, `SUPABASE_URL`, and the server-side `SUPABASE_KEY` service-role secret on the Node host. Restart/redeploy the service.
7. Run the real integration test suite against a disposable/staging database before accepting the deployment.

Do not rerun migration `003` after the application has started writing relational data. It is a one-time import. Keep the old `app_state` row until rollback and backup requirements have been reviewed.

## Rollback

Removing `DB_MODE` returns the server to the legacy JSON/app_state mode, but any changes made after the relational cutover will not be present in the old snapshot. A rollback therefore requires a planned data export/reconciliation; simply toggling the variable is not a lossless rollback.

## Data mapping and compatibility

| Legacy data | Relational destination |
|---|---|
| `users` | `app_users`, plus trigger-created `profiles` and `notification_preferences` |
| `tokens` | `app_sessions` (unexpired sessions only) |
| `data[user]` cases | `scholarship_cases`; follow-up dates to `reminders`; complaint/report text to `complaint_drafts`; events to `case_activities` |

`scholarship_cases.client_data` retains the original case object for the earlier frontend contract. `GET/PUT /api/mycases` remains available. New integrations should use paginated `/api/cases` CRUD and link cases to scholarship applications.

## Added feature integration

Migration `004_feature_api_integration.sql` adds query indexes, `update_profile`, `upsert_case`, `save_complaint_draft` and the private Storage bucket. It does not recreate or drop the existing ten tables or the first three migrations.

The Node server exposes profile, application, case, document, reminder and complaint APIs. API ownership filters use the authenticated custom-account user ID. RLS is enabled with no browser-facing policies; only the trusted service role can access application tables. Because custom username/password auth does not populate `auth.uid()`, the service-role key must remain server-side and API ownership checks must be tested.

## External requirements

- A Supabase project with migrations `001`–`004` applied.
- `DB_MODE=relational`.
- `SUPABASE_URL` and the service-role `SUPABASE_KEY` set only on the Node server.
- A Node host serving `public/`. The GitHub Pages `docs/` folder remains a static/demo experience and is not connected to private APIs.
- `GROQ_API_KEY` or `GEMINI_API_KEY` only if hosted AI features are wanted.

## Test status

The security test suite runs locally. `tests/api.integration.test.js` is a real API + Supabase + Storage integration suite; it requires the external configuration above and a disposable test project. A skipped integration suite is not evidence of live database success. The PostgreSQL/PostgREST migration harness (`tests/db.test.sh`) requires local PostgreSQL and PostgREST binaries via `PGBIN` and `POSTGREST`.
