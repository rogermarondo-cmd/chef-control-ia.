# Gestoria private backend — staging checklist
Use a dedicated Supabase test project with synthetic users only. Do not reuse the personal finance database.
1. Review and apply worker-access-draft.sql.
2. Run worker-access-tests.sql using two synthetic verified users in psql.
3. Review invitations-draft.sql and private-storage-draft.sql before applying.
4. Review document-download-draft.sql. Its column grants require adapting tests to explicit permitted columns; do not run the old tests unchanged after this migration.
5. Review employer-publication-draft.sql.
6. Implement server-side authentication, invitation acceptance, document upload/download and membership revocation. Never expose service-role credentials to the browser.
7. Test anonymous access, cross-organization access, role escalation, revoked membership, expired invitations, concurrent acceptance and PDF validation.
8. Verify backup, retention, deletion and audit requirements before any real personal data.
All SQL is draft and unexecuted. Render preview is static and public. No production deployment is authorized by this checklist.
