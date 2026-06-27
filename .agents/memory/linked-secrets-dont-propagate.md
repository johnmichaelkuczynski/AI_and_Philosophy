---
name: Linked secrets don't propagate across Replit projects
description: Why API keys showed as configured but were absent from process.env during migration
---

When a Replit project is migrated/forked, secrets that appear as "linked" (chain icon)
from another project are NOT injected into this project's `process.env`, and are NOT
visible to `viewEnvVars({type:"secret"})` either.

**Why:** Linked secrets reference another project's store; they don't materialize in the
new project's own secret store. The Secrets tab shows them, but the runtime never sees them.

**How to apply:** If env-dependent features 401 despite secrets "looking" configured,
run `viewEnvVars({type:"secret"})` — if the keys aren't listed there, they don't exist
for this project. Use `requestEnvVar({requestType:"secret", keys:[...]})` to have the user
re-enter actual values directly. Restart the workflow afterward (some libs, e.g. PayPal
init in safe-paypal.ts, read env once at module load).
