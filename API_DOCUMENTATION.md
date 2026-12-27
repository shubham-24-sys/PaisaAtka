# PaisaAtka API documentation

Base URL: the Node.js service that serves `public/`. All `/api/*` routes use JSON unless downloading a document. Authenticated routes require `Authorization: Bearer <session-token>`. The browser must never receive `SUPABASE_KEY`.

## Authentication

- `POST /api/signup` — `{ "name": "username", "password": "StrongPass#1" }`; returns `{ "token": "..." }`.
- `POST /api/login` — same request; returns a session token.
- `POST /api/logout` — revokes the current session.
- `DELETE /api/account` — deletes the authenticated account and its relational data. Stored document objects are removed from the private bucket before account deletion.

Existing username/password authentication is retained. There is no OTP flow.

## Profile

- `GET /api/profile`
- `PATCH /api/profile` — `{ "full_name": "Student Name", "email": "", "mobile_number": "", "preferred_language": "en", "updated_at": "<value from GET>" }`. Send the last-read `updated_at` to prevent overwriting a newer profile edit; stale updates return `409`.
- Languages: `en`, `hi`, `mr`. The preferred language is saved to both `profiles` and `notification_preferences` in one database function.

## Scholarship applications

- `GET /api/applications` — list current user's applications, newest academic year first.
- `POST /api/applications` — required `scholarship_name`, `academic_year` (`YYYY-YY`, consecutive academic years); optional `application_id`, `institution_name`, `department`, `application_status`, `payment_status`, `application_date` (`YYYY-MM-DD`). Returns `201`.
- `GET /api/applications/:id`
- `PATCH /api/applications/:id` or `PUT` — update supplied fields. Send optional `updated_at` to reject stale updates (`409`).
- `DELETE /api/applications/:id` — deletes only the authenticated user's application. Linked cases are retained and unlinked by the schema's `ON DELETE SET NULL` behavior.

The database unique key is `(user_id, application_id, academic_year)`, allowing the same MahaDBT application reference to be tracked in different academic years while preventing a duplicate in the same year.

## Cases

- `GET /api/cases?page=1&limit=20&application_id=<uuid>` — paginated list; `limit` is clamped to 1–50. Response: `{ "items": [], "page": 1, "limit": 20, "hasMore": false }`.
- `POST /api/cases` — `{ "client_id": "stable-client-key", "title": "Payment delayed", "report": "...", "application_id": "<uuid-or-null>" }`; returns normalized case fields and the legacy `client_data` payload.
- `GET /api/cases/:id`
- `PATCH /api/cases/:id` — updates supported case fields through a transactional database function. Optional `updated_at` rejects stale changes.
- `DELETE /api/cases/:id`
- `GET /api/cases/:id/activities` — chronological case activity history.
- `GET /api/mycases` and `PUT /api/mycases` remain available for the existing dashboard compatibility contract. The PUT operation calls the original `save_cases` database function.

Cases can be linked to one of the authenticated user's scholarship applications. Ownership is checked in the API and again in the `upsert_case` database function. `client_data` remains populated so the earlier frontend case format is not lost.

## Private documents

- `GET /api/documents` — list metadata only; optional `?case_id=<uuid>`.
- `POST /api/documents` — JSON body `{ "file_name": "income.pdf", "document_type": "Income certificate", "mime_type": "application/pdf", "data": "<base64>", "case_id": "<uuid-or-null>" }`.
- `GET /api/documents/:id/download` — authenticated server-side proxy download. No public or signed storage URL is returned.
- `DELETE /api/documents/:id` — removes the object from private Supabase Storage and marks its metadata row deleted.

Allowed file types: JPEG, PNG, PDF. Maximum file size: 5 MiB. The server checks declared MIME type, base64 format, size and file signature. The bucket `paisaatka-private` is private and is created by migration `004_feature_api_integration.sql`. Only the backend service-role key accesses Storage. AI document checking remains a separate transient workflow and does not automatically save its input photos.

## Reminders

- `GET /api/reminders`
- `POST /api/reminders` — `{ "title": "Follow up with college", "reminder_date": "2027-01-02T10:00:00.000Z", "case_id": "<uuid-or-null>", "description": "Optional" }`.
- `PATCH /api/reminders/:id` — accepts `title`, `description`, `reminder_date`, and `status` (`pending`, `done`, `cancelled`). Optional `updated_at` rejects stale updates.
- `DELETE /api/reminders/:id`.

The existing partial unique index allows at most one case-linked follow-up reminder per case. A duplicate returns `409`.

## Complaint drafts

- `GET /api/complaints`
- `POST /api/complaints` — `{ "title": "Scholarship follow-up", "content": "...", "language": "en|hi|mr", "case_id": "<uuid-or-null>" }`.
- `GET /api/complaints/:id`
- `PATCH /api/complaints/:id` — accepts `title`, `content`, `language`; optional `updated_at` rejects stale updates.
- `DELETE /api/complaints/:id`.

Saving a case-linked draft uses a transactional SQL function and the existing one-draft-per-case uniqueness rule. The frontend saves a completed AI Agent complaint as a draft. AI output is not an official decision; the student should review it before sending.

## Existing AI and support APIs

These routes remain available and are unchanged by the relational feature work:

- `POST /api/diagnose` — `{ "question": "..." }`; returns an estimated stage, possible reason, next steps and complaint text. Without an AI key, a rule-based answer is returned.
- `POST /api/chat` — `{ "question": "..." }`; returns `{ "text": "..." }`.
- `POST /api/agent` — `{ "history": "..." }`; returns the recovery-agent response, including facts, next steps and a complaint draft when the conversation is complete.
- `POST /api/docs` — `{ "type": "Income certificate", "student": "...", "dob": "YYYY-MM-DD", "images": ["data:image/jpeg;base64,..."] }`; transient AI document pre-check. Images are not stored in Document Vault by this endpoint.
- `POST /api/compare` — `{ "docs": [{ "type": "...", "image": "data:image/jpeg;base64,..." }, ...] }`; compares 2–4 document photos transiently.
- `GET /api/admin` — requires the `x-admin-key` header and server-side `ADMIN_KEY`.

AI responses are informational, not official verification or a guarantee of scholarship payment.

## Common status codes

- `200` success; `201` created; `400` validation error; `401` missing/invalid session; `404` resource not found for the current user; `409` duplicate or stale update; `413` request too large; `429` rate limit; `503` database or required relational configuration unavailable.

## External configuration required

1. Apply SQL migrations `001` through `004` in order.
2. Set `DB_MODE=relational`.
3. Set `SUPABASE_URL` and `SUPABASE_KEY` to the project URL and **service_role secret key** in the Node server environment only.
4. Keep `SUPABASE_KEY` out of frontend variables, GitHub Pages, client bundles and source control.
5. Configure the Node host to serve the `public/` build. GitHub Pages `docs/` remains a static/demo build and does not provide these relational APIs.
6. To run the real integration suite, set `RUN_SUPABASE_INTEGRATION=1` and run `node --test tests/api.integration.test.js` with the same server-side Supabase environment.
