# Yelebe Supabase database migrations

These migrations reconstruct the database structure and security configuration
from the live Supabase snapshots supplied during the Yelebe development session.

## Apply order

Run these files in order in the SQL Editor of a **fresh Supabase project**:

1. `migrations/001_core_schema.sql`
2. `migrations/002_functions_policies_and_grants.sql`
3. `migrations/003_storage.sql`
4. `migrations/004_security_hardening.sql`

The target project must be a Supabase project with its standard `auth` and
`storage` schemas and roles already provisioned. Do not run these scripts against
a populated production database without reviewing conflicts and taking a backup.

## Important security note

Migrations 001–003 reproduce the captured table/function grants, including
the overly broad grants discovered on `notifications` and `payment_complaints`
and the unnecessary `anon`/`authenticated` execution grants on
`handle_new_user()`.

Migration 004 is an intentional hardening step. It revokes those unnecessary
permissions. The final result is therefore structurally equivalent to the
captured database but has tighter API-role permissions.

## What is and is not migrated

Included:
- Seven public tables, enum types, defaults, constraints, indexes and foreign keys
- Auth-user profile creation trigger and three public functions
- RLS enablement and all captured public/storage policies
- Explicit table and function grants
- `experience-media` and `payment-receipts` bucket configuration

Not included:
- Existing user accounts or profile/payment/experience rows
- Existing Storage objects/files
- Supabase project settings, Auth provider configuration, secrets, API keys,
  Edge Functions, Vercel environment variables, or external deployment settings
- Supabase-managed extensions such as `plpgsql`, `pg_stat_statements`,
  `supabase_vault`, and `uuid-ossp`; those are platform/project-managed.
  `pgcrypto` is enabled because the schema uses UUID generation.

## Post-migration checks

After applying the scripts:
- Confirm the `on_auth_user_created` trigger exists on `auth.users`.
- Confirm all seven public tables have RLS enabled.
- Confirm the two private buckets and their size/MIME restrictions.
- Confirm there are no INSERT policies on `storage.objects`.
- Confirm `anon` and `authenticated` cannot directly access
  `notifications` or `payment_complaints`.
- Confirm `handle_new_user()` is executable only by `service_role` as a direct
  function call, while new Auth registrations still create `profiles` rows.
- Create a test account and verify its profile row is automatically created.

## Important application-specific note

The live function `admin_approve_payment` calculates subscription expiry using
PostgreSQL calendar intervals (`interval '1 month'` / `interval '1 year'`).
The TypeScript helper should be tested against the database timezone and
end-of-month behavior before treating both implementations as identical.
