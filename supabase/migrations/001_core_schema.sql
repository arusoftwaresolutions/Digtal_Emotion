-- Yelebe Supabase reconstruction
-- 001: Core schema. Run on a fresh Supabase project.
-- Supabase provides auth, storage, and the standard roles/schemas.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE public.account_plan AS ENUM ('free', 'premium');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.experience_status AS ENUM ('draft', 'published', 'expired', 'moderated');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text NOT NULL DEFAULT '',
  plan public.account_plan NOT NULL DEFAULT 'free',
  premium_started_at timestamptz,
  premium_until timestamptz,
  role text NOT NULL DEFAULT 'user',
  disabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_role_check CHECK (role IN ('user', 'admin')),
  CONSTRAINT premium_window_valid CHECK (
    (plan = 'free' AND premium_until IS NULL)
    OR
    (plan = 'premium'
      AND premium_started_at IS NOT NULL
      AND premium_until IS NOT NULL
      AND premium_until > premium_started_at)
  )
);

CREATE TABLE IF NOT EXISTS public.experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  occasion text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  status public.experience_status NOT NULL DEFAULT 'draft',
  slug text,
  plan_at_publish public.account_plan,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT experiences_slug_key UNIQUE (slug),
  CONSTRAINT slug_shape CHECK (slug IS NULL OR slug ~ '^[A-Za-z0-9_-]{20,40}$'),
  CONSTRAINT published_expiry CHECK (
    status <> 'published'
    OR (slug IS NOT NULL AND expires_at IS NOT NULL AND published_at IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS public.payment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email text NOT NULL,
  requested_plan text NOT NULL,
  payer_name text NOT NULL,
  payment_reference text,
  status public.payment_status NOT NULL DEFAULT 'pending',
  review_notes text DEFAULT '',
  reviewed_by uuid REFERENCES public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  receipt_path text,
  CONSTRAINT payment_requests_requested_plan_check
    CHECK (requested_plan IN ('premium_monthly', 'premium_yearly'))
);

CREATE TABLE IF NOT EXISTS public.platform_settings (
  id boolean PRIMARY KEY DEFAULT true,
  monthly_price_etb numeric(12,2) NOT NULL DEFAULT 0,
  yearly_price_etb numeric(12,2) NOT NULL DEFAULT 0,
  payment_methods jsonb NOT NULL DEFAULT '[]'::jsonb,
  free_experience_days integer NOT NULL DEFAULT 7,
  premium_experience_days integer NOT NULL DEFAULT 30,
  premium_photo_limit integer NOT NULL DEFAULT 12,
  premium_photo_max_bytes bigint NOT NULL DEFAULT 5242880,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT platform_settings_id_check CHECK (id = true),
  CONSTRAINT platform_settings_monthly_price_check CHECK (monthly_price_etb >= 0),
  CONSTRAINT platform_settings_yearly_price_check CHECK (yearly_price_etb >= 0),
  CONSTRAINT platform_settings_free_days_check CHECK (free_experience_days BETWEEN 1 AND 7),
  CONSTRAINT platform_settings_premium_days_check CHECK (premium_experience_days BETWEEN 1 AND 30),
  CONSTRAINT platform_settings_photo_limit_check CHECK (premium_photo_limit BETWEEN 1 AND 30),
  CONSTRAINT platform_settings_photo_bytes_check CHECK (premium_photo_max_bytes BETWEEN 102400 AND 10485760)
);

CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  reason text NOT NULL,
  details text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open',
  reviewed_by uuid REFERENCES public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reports_status_check CHECK (status IN ('open', 'reviewed', 'dismissed'))
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  payment_request_id uuid REFERENCES public.payment_requests(id) ON DELETE SET NULL,
  type text NOT NULL DEFAULT 'payment_review',
  title text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id uuid NOT NULL REFERENCES public.payment_requests(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  admin_response text,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payment_complaints_message_check CHECK (char_length(message) BETWEEN 10 AND 2000),
  CONSTRAINT payment_complaints_status_check CHECK (status IN ('open', 'resolved')),
  CONSTRAINT payment_complaints_payment_request_id_key UNIQUE (payment_request_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS one_pending_payment_per_user
  ON public.payment_requests (user_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS payment_requests_status_created_idx
  ON public.payment_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS experiences_expiry_idx
  ON public.experiences (expires_at)
  WHERE status = 'published';

CREATE INDEX IF NOT EXISTS experiences_owner_created_idx
  ON public.experiences (owner_id, created_at DESC);

CREATE INDEX IF NOT EXISTS experiences_public_idx
  ON public.experiences (slug, expires_at)
  WHERE status = 'published';

CREATE INDEX IF NOT EXISTS notifications_user_created_idx
  ON public.notifications (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS payment_complaints_status_created_idx
  ON public.payment_complaints (status, created_at DESC);

-- Existing singleton settings row. Prices/methods remain admin-configurable.
INSERT INTO public.platform_settings (id)
VALUES (true)
ON CONFLICT (id) DO NOTHING;
