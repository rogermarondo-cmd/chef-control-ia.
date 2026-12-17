# Render staging backend
Create a separate Node web service from branch gestoria-access-security, root directory gestoria/security. Do not modify the existing static preview or production service.
Build command: npm test
Start command: npm start
Node version: 22 or later supported LTS.
Health check: /health (process health only, not database readiness).
Set GESTORIA_ENV=staging, GESTORIA_ALLOWED_ORIGIN=https://la-teva-gestoria-proves.onrender.com, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for a dedicated synthetic-data project. No service role key is required by the current read-only server.
Disable automatic production promotion. Verify test output and health before connecting any frontend. Check authenticated membership with synthetic accounts and reject cross-organization requests.
This document does not provision a service or authorize paid resources.
