# Authentication implementation contract (draft)

Use a dedicated Supabase project. Verify email before access. Never authorize from user-editable metadata. Resolve organization membership and role from database on every protected operation. Deny missing membership. No public registration as an employer grants organization privileges automatically.

## Worker invitations
Authenticated employer requests invitation through server endpoint. Server verifies employer membership in target organization, validates email, rate limits, records audit event, creates expiring single-use invitation with hashed random token. Bind acceptance to verified email and authenticated user. Consume token and create worker membership atomically. Never expose service role key in browser or repository. Revocation removes membership and blocks future document access. Avoid logging tokens or personal documents.

## Acceptance tests
Reject anonymous, expired, reused and wrong-email invitations; reject cross-organization employer operations and worker role escalation. Test revocation and concurrent acceptance. Verify password recovery redirect allowlist and session logout. Use synthetic users only until reviewed.

No endpoint, email delivery, or authentication is enabled by this specification. Existing public preview remains demo-only.
