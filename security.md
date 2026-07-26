# Security Notes — Techies Community

Read this before touching auth, the database, or anything that logs data.
If a change here would violate a rule below, stop and flag it instead of shipping it.

## 1. Auth model
- Google OAuth only — no passwords, no other providers unless explicitly discussed.
- The site is PUBLIC by default. Login is required only for: creating/editing a
  TechPass, and the /profile page. Every new feature must default to public unless
  it involves someone's personal data or write access — then it requires a session.
- Sessions are JWT-based (Auth.js), signed with AUTH_SECRET. No session data lives in
  the DB. Rotating AUTH_SECRET immediately invalidates all sessions — treat it like a
  master key.
- Never trust the client to enforce auth. Every API route that reads/writes a specific
  user's data must independently verify the session server-side, even if the button
  that calls it is only shown to logged-in users in the UI.

## 2. Authorization (who can touch what)
- A logged-in user can only read/write their OWN row in `students`, matched by
  user_id from their session — never by an ID passed in the request body/query.
- `role: admin` is required for any future "view all students" page. Promotion to
  admin happens by direct DB edit only, never through a public API or UI toggle.
- Deleting data: only the owner (or an admin) can delete a `students` row. Confirm
  destructive actions client-side (already a pattern in this codebase — reuse it).

## 3. Input validation
- Every field coming from a user — form input, QR scan, file import, OAuth profile
  data — passes through validation before it touches the DB. Reuse
  sanitizeTechPassData(): protocol allowlist on URLs (http/https only, no javascript:),
  length caps, type checks, max array sizes.
- This applies even to data from Google's own OAuth response. Google is trustworthy,
  but always validate shape/length before writing to the DB — don't assume.
- Never build a raw SQL string by concatenating user input. Drizzle's query builder
  only. If you ever see yourself writing `` `SELECT * WHERE id = ${x}` `` — stop.

## 4. What goes in logs (and what never does)
Server-side console.error/console.log is fine for debugging, but:

**Never log:**
- Full email addresses, phone numbers, or social URLs from user data
- Session tokens, JWTs, access tokens, refresh tokens, or any part of AUTH_SECRET
- The GOOGLE_CLIENT_SECRET or DATABASE_URL (or any connection string with credentials
  in it — Neon URLs contain a password)
- Full request bodies on write endpoints (they contain PII) — log the route + status
  + a truncated/generic reason only
- Raw error objects from the DB driver if they might echo back a query with user data
  in it — log `error.message` truncated, not the full error object with params

**OK to log:**
- Route name, HTTP status code, timestamp
- Non-PII counts ("imported 5 rows, skipped 2 invalid")
- A user's internal numeric/UUID id (not their email) if you need to trace an issue
- Generic error categories ("upstream error", "invalid json", "validation failed")

**Client-facing error messages:** always generic ("Something went wrong", "Invalid
data"). Never return raw DB error messages, stack traces, or driver errors to the
browser — those can leak schema details or connection info.

## 5. Secrets
- Live only in Vercel env vars (or local .env, gitignored). .env.example holds keys
  with empty values only, forever.
- Required secrets: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, AUTH_SECRET, DATABASE_URL,
  GEMINI_API_KEY.
- If any secret leaks (committed, pasted in a log, screenshot, etc.): rotate it
  immediately in the source (Google Cloud Console / Neon dashboard), update Vercel env
  vars, redeploy. Don't wait to "see if it's exploited."

## 6. Rate limiting
- Any endpoint that costs money per call (Gemini chat) or writes to the DB from a
  public entry point (TechPass save, profile update) needs rate limiting per user/IP.
- The QR scan/import paths are client-side only right now (no server cost) but still
  validate input strictly since they feed the DB once auth is wired up.

## 7. Dependencies
- `xlsx` must stay on the SheetJS CDN-sourced patched version, not the npm registry
  version — check this hasn't silently reverted after any `npm install`/`npm update`.
- Run `npm audit` before any production deploy and review high/critical findings —
  don't auto-fix blindly, read what changed.

## 8. Checklist for every new feature/route
[ ] Public by default — does this actually need to require login?
[ ] If it needs login, does the API route check the session itself (not just the UI)?
[ ] Does it scope to the logged-in user's own data only?
[ ] Does all user input go through validation before a DB write?
[ ] Do error paths avoid leaking raw errors/secrets to the client or logs?
[ ] Is it rate-limited if public-facing and costly?
[ ] Are any new env vars added to .env.example with empty values?