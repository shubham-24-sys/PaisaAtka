# Deploy PaisaAtka (Windows PowerShell / Render)

## 1. Supabase

1. Back up existing data and use a staging project first.
2. In Supabase SQL Editor, run migrations `001_relational_schema.sql`, `002_functions_and_security.sql`, `003_copy_from_app_state.sql` (one time only for existing data), and `004_feature_api_integration.sql` in order.
3. Confirm the `paisaatka-private` Storage bucket is private.
4. Copy the project URL and the service-role secret key. The key is server-only; never put it in frontend files or GitHub Pages.

## 2. GitHub

Commit the project to your repository. Do not commit `.env`, service-role keys, AI keys or real student documents.

## 3. Render

Create a Node web service / Blueprint using `render.yaml`. Set these environment variables in Render:

- `DB_MODE` = `relational`
- `SUPABASE_URL` = your Supabase project URL
- `SUPABASE_KEY` = service-role secret key
- `ADMIN_KEY` = a long random value
- `GEMINI_API_KEY` and/or `GROQ_API_KEY` only if AI is enabled

Use the Node server serving `public/`. Do not deploy the `docs/` static site as the production app for account-backed database features.

## 4. Verify before accepting

1. Create a test account and log in.
2. Save a profile, two applications in different academic years, a case, a reminder and a complaint draft.
3. Upload a small test file; download it while signed in; confirm it is not accessible when signed out or from another account; delete it.
4. Check Supabase rows and private Storage bucket.
5. Run `RUN_SUPABASE_INTEGRATION=1 DB_MODE=relational SUPABASE_URL=... SUPABASE_KEY=... node --test tests/api.integration.test.js` against a disposable/staging project.

A deployment is not verified just because Render reports "Live". Check the database APIs and Storage with actual authenticated requests.
