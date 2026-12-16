# Model de dades laboral — proposta v1
No desplegat. No inclou dades personals ni credencials. No publicar documents reals al repositori ni al lloc estàtic.
## Entitats
- organizations: id, legal_type, created_at.
- memberships: organization_id, user_id, role, status; unique organization_id/user_id.
- employment: id, organization_id, worker_user_id, status, start_date, end_date; unique organization_id/id.
- invitations: id, organization_id, employment_id, token_hash, expires_at, consumed_at; email restricted to server.
- documents: id, organization_id, employment_id, kind, period, private_object_key, published_at.
- leave_requests: id, organization_id, employment_id, start_date, end_date, status.
- time_entries: id, organization_id, employment_id, start_at, end_at.
- audit_events: id, organization_id, actor_id, action, resource_id, created_at.
## Invariants
Composite foreign keys must bind every employment child to the same organization. Authentication identity comes from verified session, never request body. Deny by default. Employer membership must be active and authorized for the organization; workers read only their own published documents and submit their own requests. Workers cannot approve their own requests or edit payroll. No public object storage; authorize every download and issue short-lived signed URLs. Invitations are single-use, hashed, expiring, bound to verified recipient, consumed atomically. No service credentials in frontend. Admin access exceptional and audited. Define lawful retention and former-worker access before revocation. No real data until security and privacy review.
## Acceptance tests
Cross-organization read/write denied; cross-worker read denied; unpublished documents denied; expired or reused invite denied; mismatched organization/employment rejected; anonymous download denied; unauthorized status change denied; revoked membership denied. Test signed URL expiry and audit access. Implement server and database policies before enabling live accounts.
