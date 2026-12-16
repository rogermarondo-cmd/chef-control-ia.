# Spanish invoice issuance design — not enabled
## Issuance gate
Keep draft editing separate from issuance. Do not expose an issue action until applicable Spanish invoicing requirements, effective dates, taxpayer regime and software obligations have been reviewed against current AEAT and BOE sources.
## Transactional numbering
Scope series to the legal issuer, not the logged-in user. Allocate the next number under a database row lock in the same transaction as the immutable invoice snapshot. Use a unique issuer/series/number constraint and idempotency key. Never reuse an issued number. Record failures and reconcile retries.
## Corrections
Preserve original issued records. Create a separate rectifying invoice with the required references, reason, series and tax adjustments, as applicable. Never silently overwrite or delete an issued invoice.
## Compliance integration
Implement applicable record generation, integrity chaining, QR content, event logs, retention and transmission only after validating the current official technical specifications. Distinguish VERI*FACTU transmission from other applicable invoicing-system modes and electronic invoice delivery.
## Acceptance tests
Concurrent issuance; duplicate requests; cross-issuer isolation; correction traceability; rounding; immutable snapshots; failed transmission retry; official schema validation; access control and retention.
## Official reference entry points
https://sede.agenciatributaria.gob.es/
https://www.boe.es/
No certification or legal compliance is claimed by this design.
