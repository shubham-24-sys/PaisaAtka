# PaisaAtka database architecture

## Existing relational schema

The project already contains ten relational tables. Migrations `001`, `002`, and `003` are retained without destructive edits. Migration `004_feature_api_integration.sql` is additive: it adds indexes, transactional functions and a private Storage bucket.

| Table | Purpose | Ownership key |
|---|---|---|
| `app_users` | Username/password accounts | `id` |
| `app_sessions` | Hashed, expiring sessions | `user_id` |
| `profiles` | Student details and preferred language | `id = app_users.id` |
| `scholarship_applications` | Scholarship submissions by academic year | `user_id` |
| `scholarship_cases` | Normalized recovery cases plus legacy JSON | `user_id` |
| `case_activities` | Immutable-style event history for cases | `(case_id,user_id)` FK |
| `uploaded_documents` | Private object metadata | `user_id`, optional `(case_id,user_id)` FK |
| `reminders` | Due dates and completion state | `user_id`, optional `(case_id,user_id)` FK |
| `complaint_drafts` | Editable multilingual complaint text | `user_id`, optional `(case_id,user_id)` FK |
| `notification_preferences` | Language and notification settings | `user_id` |

## Data relationships

- One `app_users` row has one `profiles` row and one `notification_preferences` row (created by the existing trigger).
- One user may have many scholarship applications across academic years.
- One application may have many scholarship cases. A case may be unlinked from an application without deleting the case.
- A case may have many activity rows and documents. The current reminder and complaint constraints allow at most one case-linked follow-up reminder and one case-linked draft per case; standalone reminders/drafts can exist with a null `case_id`.
- User ownership is included in composite foreign keys for case-linked rows to prevent cross-user associations.

## Case compatibility and normalization

The original dashboard still sends case objects through `PUT /api/mycases`; the original `save_cases` function remains intact. It stores normalized columns (`case_title`, `problem_description`, `current_status`, `escalation_level`, `follow_up_at`) and retains the complete original object in `client_data`. New case CRUD uses `upsert_case`, which verifies application ownership, updates normalized fields and writes `case_activities` within one transaction. The new `/api/cases` endpoint supports page/limit pagination and application filtering.

## Migrations

Run once in the Supabase SQL editor, in this order:

1. `supabase/migrations/001_relational_schema.sql`
2. `supabase/migrations/002_functions_and_security.sql`
3. `supabase/migrations/003_copy_from_app_state.sql` (only if migrating existing `app_state` users/cases)
4. `supabase/migrations/004_feature_api_integration.sql`

Back up the database and `app_state` before migration. Run on a staging project first. Do not rerun migration `003` after switching the live app to relational mode; it is a one-time copy step.

## Private file storage

Migration `004` creates the private `paisaatka-private` bucket, with a 5 MiB limit and JPEG/PNG/PDF allowlist. The Node server uploads and downloads objects using the service-role key. Browsers only receive document metadata and use authenticated `/api/documents/:id/download` proxy requests. No public object URL is created or returned. Metadata stores a path prefixed by the owning user's UUID; the existing table check and backend ownership filters reinforce this boundary.

## Reliability and concurrency

- Case upsert and case activity insertion are one SQL transaction (`upsert_case`).
- Profile and notification language changes are one SQL transaction (`update_profile`).
- Complaint upsert for a case is one SQL transaction (`save_complaint_draft`).
- Existing unique indexes prevent duplicate application IDs within an academic year, case-linked follow-up reminders and case-linked complaint drafts.
- PATCH APIs accept an optional `updated_at` value and return `409` when the record has changed since the client read it.
- New indexes support user/year application listing, user/status/date reminder queries, case activity history and paginated case lists.
- Supabase transactions and constraints are relied upon for concurrent writes. The legacy whole-list `/api/mycases` compatibility API still replaces a user's case list atomically through `save_cases`; new integrations should prefer `/api/cases` CRUD.

## Security model

RLS is enabled on all ten application tables with no public/anon/authenticated policies or grants. The custom username/password authentication does not set `auth.uid()`, so all database operations run through the trusted Node server using the service-role key. Therefore every API query filters by the authenticated session's `user_id`; the key must never leave the server. The service role bypasses RLS, so backend ownership checks and integration tests are critical.

## Deployment requirements

Set `DB_MODE=relational`, `SUPABASE_URL`, and `SUPABASE_KEY` (service-role secret) on the Node host. If these are missing, the new feature APIs return a configuration error rather than pretending that relational features are active. The `docs/` GitHub Pages build is static/demo only; it cannot safely hold the service-role key or provide private database APIs.
