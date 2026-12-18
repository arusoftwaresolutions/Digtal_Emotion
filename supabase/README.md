# Supabase database

Apply `migrations/001_initial_schema.sql` and then `migrations/002_lock_down_client_writes.sql` in the Supabase SQL editor. See the root `DEPLOY-SUPABASE.md` for project setup, SMTP, admin promotion, Vercel environment variables, and scheduled cleanup.

Monthly and yearly entitlements start at administrator approval and end at PostgreSQL calendar intervals (`interval '1 month'` / `interval '1 year'`). API access checks the expiry timestamp on every request; scheduled cleanup only normalizes expired profile flags and removes expired experience media.
