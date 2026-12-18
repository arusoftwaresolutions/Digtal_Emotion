# Yelebe (የልቤ)

Yelebe creates and hosts interactive, animated mini-websites for meaningful moments. The application uses Next.js, Supabase Auth, PostgreSQL, private Supabase Storage, and Vercel.

## Local development
1. Install Node.js 22.
2. Copy `.env.example` to `.env.local` and set Supabase values.
3. Apply `supabase/migrations/001_initial_schema.sql` then `002_lock_down_client_writes.sql` in the Supabase SQL Editor.
4. Run `npm install`, `npm run dev`.

See [DEPLOY-SUPABASE.md](./DEPLOY-SUPABASE.md) for deployment, admin setup, SMTP, and cron configuration.

## Plans and limits
- Free: interactive animated experiences, Yelebe branding, maximum 7 days published, no photo uploads.
- Premium: maximum 30 days published, up to 12 images (5 MB each), AI-assisted writing, and premium customization.
- Monthly and yearly subscriptions start at administrator approval and expire at exact calendar intervals. There is no auto-renewal.
- Prices and payment instructions are editable from `/admin/settings`. Payments are manually reviewed.

## Security model
The Supabase service-role key is server-only. All sensitive writes (publishing, payment approval, account changes, media uploads, moderation) are routed through authenticated server endpoints. RLS protects user-owned records; browser clients cannot write subscription state or directly upload files.
