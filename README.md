# PaisaAtka

PaisaAtka helps students and families understand why a MahaDBT scholarship payment may be delayed, prepare follow-ups and keep their records together. It is a student project, not a government portal, and it cannot view or change a MahaDBT application.

## Features

- Username/password accounts and expiring sessions (no OTP authentication).
- AI diagnosis and recovery guidance with a rules-based fallback.
- Profile and preferred language (English, Hindi, Marathi).
- Multiple scholarship applications across academic years.
- Normalized case tracking, activity history and pagination, while preserving the earlier case format.
- Private document storage in Supabase Storage with authenticated download/deletion.
- Reminder management and editable multilingual complaint drafts.
- Existing AI Agent, document pre-check, comparison, toolkit and simple dashboard experience.

## Local development

Node.js 18+; no npm packages are required.

```bash
npm start
```

Open `http://localhost:3000`. AI features need `GROQ_API_KEY` or `GEMINI_API_KEY`; without a key, supported flows use the existing rule-based fallback. Never put provider keys in frontend code.

## Relational Supabase setup

Use a staging project first and back up existing data. Apply these SQL files in order from the Supabase SQL Editor:

1. `supabase/migrations/001_relational_schema.sql`
2. `supabase/migrations/002_functions_and_security.sql`
3. `supabase/migrations/003_copy_from_app_state.sql` (one-time copy only if migrating existing `app_state` data)
4. `supabase/migrations/004_feature_api_integration.sql`

Then set these environment variables on the Node server (Render or local):

- `DB_MODE=relational`
- `SUPABASE_URL=https://YOUR_PROJECT.supabase.co`
- `SUPABASE_KEY=<service_role secret key>` — server-side only; never expose it in browser code or commit it.
- `GEMINI_API_KEY` and/or `GROQ_API_KEY` if AI services are enabled.
- `ADMIN_KEY` for the admin endpoint.

The relational feature APIs deliberately return a configuration error if `DB_MODE=relational` is not active. Do not assume the GitHub Pages `docs/` static demo is connected to Supabase; use the Node service that serves `public/` for real accounts and private data.

## Tests

```bash
npm test
```

This runs the existing security suite and the Supabase integration suite. The integration suite is skipped unless `RUN_SUPABASE_INTEGRATION=1`, `DB_MODE=relational`, `SUPABASE_URL` and `SUPABASE_KEY` are configured. Use a disposable Supabase project, never production student records:

```bash
RUN_SUPABASE_INTEGRATION=1 DB_MODE=relational SUPABASE_URL="https://YOUR_PROJECT.supabase.co" SUPABASE_KEY="YOUR_SERVICE_ROLE_SECRET" node --test tests/api.integration.test.js
```

The older local PostgreSQL/PostgREST migration harness is `tests/db.test.sh`; it requires `PGBIN` and `POSTGREST` binaries as described in `MIGRATION.md`.

## Documentation

- `API_DOCUMENTATION.md` — routes, payloads and status codes.
- `DATABASE_ARCHITECTURE.md` — tables, relationships, migrations and storage.
- `SECURITY_AUDIT.md` — security controls, test evidence and residual risks.
- `DEPLOY.md` — deployment checklist.

## Important limitations

- AI output is guidance, not official scholarship status or eligibility verification.
- The project stores reminder dates, but does not yet send email/SMS/push notifications.
- Browser sessions still use the existing bearer token in localStorage; review `SECURITY_AUDIT.md` before production use.
