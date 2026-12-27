# PaisaAtka security audit — relational integration update

Scope: review of the checked-in Node server, Supabase migrations, API integration code and frontend wiring. This is a code review and test report, not a penetration test or a guarantee of security.

## Security controls in this build

- Username/password authentication is retained; there is no OTP flow.
- Passwords are stored as scrypt hashes with per-user salts. Session tokens are random and only SHA-256 hashes are stored in `app_sessions`.
- Authenticated APIs resolve the session to a user ID and scope profile, applications, cases, reminders, complaint drafts and document metadata queries to that user.
- Case-linked foreign keys include `user_id`; `upsert_case` verifies the application belongs to the same user.
- All application tables retain RLS with no public/anon/authenticated policies or grants. Only the server service role is granted table/function access.
- Supabase Storage bucket `paisaatka-private` is private. The browser receives no public or signed Storage URL. Download is proxied through an authenticated API route.
- Document uploads are restricted to JPEG, PNG and PDF, maximum 5 MiB, and checked for base64 shape, MIME allowlist and file signature before upload.
- Case creation/activity, profile/language update and case-linked complaint draft upsert use transactional SQL functions.
- Duplicate application references within an academic year, case-linked reminders and case-linked drafts are prevented by database uniqueness rules.
- API responses use `Cache-Control: no-store`; security headers and the existing CSP remain in place.

## Configuration that must be correct

1. Run migrations `001`–`004` on the intended Supabase project.
2. Set `DB_MODE=relational` on the Node service.
3. Set `SUPABASE_URL` and `SUPABASE_KEY` to the project URL and **service_role secret key**, server-side only. Never use the service-role key in `public/`, `docs/`, browser environment variables or Git.
4. Deploy the Node server's `public/` frontend. GitHub Pages `docs/` is a static demo and does not provide the new private database APIs.
5. Keep `ADMIN_KEY` and AI provider keys server-side.

## Test evidence from this workspace

- `node --check server.js`: passed.
- `node --check store.js`: passed.
- `node --check public/app6.js`: passed.
- `node --check tests/api.integration.test.js`: passed.
- `node --test tests/security.test.js tests/api.integration.test.js`: existing security suite passed 17/17; Supabase integration suite was skipped because this workspace did not have `RUN_SUPABASE_INTEGRATION=1`, `DB_MODE=relational`, `SUPABASE_URL` and `SUPABASE_KEY` configured.
- Live SQL migration, actual Supabase Storage upload/download and Render deployment have **not** been verified from this workspace.

Run real integration tests after configuring a disposable Supabase test project:

```bash
RUN_SUPABASE_INTEGRATION=1 DB_MODE=relational SUPABASE_URL="https://YOUR_PROJECT.supabase.co" SUPABASE_KEY="YOUR_SERVICE_ROLE_SECRET" node --test tests/api.integration.test.js
```

The suite creates temporary accounts, checks profile and application persistence, multiple academic years, case CRUD/activity/pagination, cross-user access, reminder duplicate prevention/completion, complaint drafts in Marathi, private document upload/download/deletion, validation and account cleanup. Do not run it against production student data.

## Known residual risks / external work

- The bearer token is still held in browser `localStorage` by the existing frontend. An XSS flaw could expose it; HttpOnly cookie migration is a separate security project and must preserve current login behavior.
- Rate limits and failed-login lockouts are in-memory and reset on process restart. Use a shared store (for example Redis) before horizontal scaling.
- Reverse-proxy IP handling depends on host configuration. Verify Render's forwarded-header behavior; do not trust arbitrary client-supplied `X-Forwarded-For` values.
- The service-role key bypasses RLS. A backend ownership bug could expose data; review all future routes and keep integration tests in CI.
- No malware scanning, antivirus, OCR privacy review, formal penetration test, external security assessment or backup/restore drill is included.
- The AI provider may receive the user's submitted text or images in the existing AI features. Document Vault uploads are stored privately, but AI DocCheck remains a separate transient AI workflow. Review provider retention and consent wording before production.
- Notification rows and due dates are stored; no email/SMS/push delivery worker is implemented.
- The current one-reminder-per-case and one-draft-per-case indexes intentionally limit case-linked records. Change these constraints only through a separately reviewed migration if product requirements change.

## Do not claim as complete until verified

The new API code and integration tests are present, but final acceptance requires running migration `004` on the target Supabase project, setting server environment variables, and running the real integration suite against that project. This environment did not have access to those secrets, so live persistence and Storage cannot honestly be marked verified here.
