# Yelebe — Supabase + Vercel deployment

## 1. Create Supabase project
Create a project and copy its Project URL, anon/publishable key, and service-role key from Project Settings → API. Keep the service-role key private; add it only to Vercel server environment variables.

## 2. Create database and Storage
In Supabase SQL Editor, run these files in order:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_lock_down_client_writes.sql`

The SQL creates the profile trigger, experiences, manual payment requests, editable platform settings, reports, the private `experience-media` bucket, and row-level security. Free accounts cannot upload images. Photo uploads go through the server and are limited to Premium accounts, 12 photos, 5 MB each, and supported image types.

## 3. Set the first administrator
Register your own account through the site and verify your email. In Supabase SQL Editor, run:

```sql
update public.profiles set role = 'admin' where email = 'YOUR_VERIFIED_EMAIL';
```

Set the same address in `ADMIN_EMAILS` on Vercel. Do not expose the service-role key in client variables.

## 4. Configure email authentication
In Supabase → Authentication → URL Configuration, set the Site URL to your Vercel URL and add the local and production callback URLs. Configure custom SMTP before public launch so verification and password-reset emails are reliably delivered. The built-in email service is rate-limited.

## 5. Deploy to Vercel Hobby
Push this folder to a GitHub repository and import it into Vercel. Use Node.js 22. Add every variable from `.env.example` in Vercel Project Settings → Environment Variables. Deploy.

## 6. Configure expiry cleanup
Create a Vercel Cron job that calls `/api/cron/expire` at least hourly with header `Authorization: Bearer <CRON_SECRET>`. This cleanup unpublishes expired experiences, removes their media, and clears expired Premium profile flags. Premium access itself is checked against `premium_until` on every protected server request and ends exactly at the stored timestamp, without waiting for the cron job.

## Subscription timing
Manual payment approval starts the subscription. Monthly Premium expires at PostgreSQL `approval_time + interval '1 month'`; yearly Premium expires at `approval_time + interval '1 year'`. Calendar intervals handle month lengths and leap years. No automatic renewal or grace period is implemented.

## Experience and storage limits
Free published experiences expire within 7 days and Free users cannot upload images. Premium published experiences expire within 30 days. Premium photo uploads are server-validated (maximum 12 files, 5 MB each); media is deleted when its experience expires or is deleted.

## Important before launch
- Configure SMTP and verify email delivery.
- Set real ETB prices and payment instructions from `/admin/settings`.
- Set your first admin role in SQL.
- Set up the scheduled expiry endpoint.
- Add a privacy policy/contact address appropriate to your operation.
- Test sign-up, verification, password reset, payment review, Premium expiry, photo uploads, publishing, and account deletion with test accounts.
- Vercel Hobby and Supabase Free have quotas and fair-use limits; monitor usage. Free tiers are not a guarantee of unlimited or permanent free hosting.
