-- 002: Functions, auth trigger, RLS policies, and table/function grants.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles(id, email, display_name, plan)
  VALUES (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'display_name', ''),
    'free'
  );
  RETURN new;
END;
$function$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.current_plan(p_user_id uuid)
RETURNS public.account_plan
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT CASE
    WHEN p.plan = 'premium' AND p.premium_until > now() AND NOT p.disabled
      THEN 'premium'::public.account_plan
    ELSE 'free'::public.account_plan
  END
  FROM public.profiles p
  WHERE p.id = p_user_id;
$function$;

CREATE OR REPLACE FUNCTION public.admin_approve_payment(
  p_payment_id uuid,
  p_admin_id uuid,
  p_notes text DEFAULT ''
)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_request public.payment_requests%rowtype;
  v_started_at timestamptz;
  v_until timestamptz;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = p_admin_id
      AND role = 'admin'
      AND NOT disabled
  ) THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED';
  END IF;

  SELECT *
  INTO v_request
  FROM public.payment_requests
  WHERE id = p_payment_id
  FOR UPDATE;

  IF NOT FOUND OR v_request.status NOT IN ('pending', 'rejected') THEN
    RAISE EXCEPTION 'PAYMENT_NOT_APPROVABLE';
  END IF;

  v_started_at := clock_timestamp();

  IF v_request.requested_plan = 'premium_monthly' THEN
    v_until := v_started_at + interval '1 month';
  ELSIF v_request.requested_plan = 'premium_yearly' THEN
    v_until := v_started_at + interval '1 year';
  ELSE
    RAISE EXCEPTION 'INVALID_SUBSCRIPTION_TERM';
  END IF;

  UPDATE public.payment_requests
  SET
    status = 'approved',
    reviewed_by = p_admin_id,
    reviewed_at = v_started_at,
    review_notes = left(coalesce(p_notes, ''), 500)
  WHERE id = p_payment_id;

  UPDATE public.profiles
  SET
    plan = 'premium',
    premium_started_at = v_started_at,
    premium_until = v_until,
    updated_at = v_started_at
  WHERE id = v_request.user_id;

  RETURN v_until;
END;
$function$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_complaints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles read own" ON public.profiles;
CREATE POLICY "profiles read own"
ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid());

DROP POLICY IF EXISTS "experiences read own" ON public.experiences;
CREATE POLICY "experiences read own"
ON public.experiences FOR SELECT TO authenticated
USING (owner_id = auth.uid());

DROP POLICY IF EXISTS "experiences insert own" ON public.experiences;
CREATE POLICY "experiences insert own"
ON public.experiences FOR INSERT TO authenticated
WITH CHECK (
  owner_id = auth.uid()
  AND status = 'draft'::public.experience_status
  AND slug IS NULL
  AND expires_at IS NULL
);

DROP POLICY IF EXISTS "experiences update own drafts" ON public.experiences;
CREATE POLICY "experiences update own drafts"
ON public.experiences FOR UPDATE TO authenticated
USING (owner_id = auth.uid() AND status = 'draft'::public.experience_status)
WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "experiences delete own" ON public.experiences;
CREATE POLICY "experiences delete own"
ON public.experiences FOR DELETE TO authenticated
USING (owner_id = auth.uid());

DROP POLICY IF EXISTS "public published experiences" ON public.experiences;
CREATE POLICY "public published experiences"
ON public.experiences FOR SELECT TO anon, authenticated
USING (
  status = 'published'::public.experience_status
  AND expires_at > now()
);

DROP POLICY IF EXISTS "payment requests create own" ON public.payment_requests;
CREATE POLICY "payment requests create own"
ON public.payment_requests FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND status = 'pending'::public.payment_status
  AND reviewed_by IS NULL
  AND reviewed_at IS NULL
);

DROP POLICY IF EXISTS "payment requests read own" ON public.payment_requests;
CREATE POLICY "payment requests read own"
ON public.payment_requests FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "public can read pricing" ON public.platform_settings;
CREATE POLICY "public can read pricing"
ON public.platform_settings FOR SELECT TO anon, authenticated
USING (true);

-- reports, notifications, and payment_complaints intentionally have no
-- client-facing RLS policies in the captured live configuration.

-- Reproduce the observed API table grants. RLS still filters permitted rows.
REVOKE ALL PRIVILEGES ON TABLE
  public.experiences, public.notifications, public.payment_complaints,
  public.payment_requests, public.platform_settings, public.profiles, public.reports
FROM anon, authenticated;

GRANT SELECT ON TABLE public.experiences TO anon, authenticated;
GRANT SELECT ON TABLE public.payment_requests TO authenticated;
GRANT INSERT ON TABLE public.payment_requests TO authenticated;
GRANT SELECT ON TABLE public.platform_settings TO anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;

GRANT ALL PRIVILEGES ON TABLE
  public.experiences, public.notifications, public.payment_complaints,
  public.payment_requests, public.platform_settings, public.profiles, public.reports
TO service_role;

-- Function ACLs matching the captured snapshot. The final hardening migration
-- below removes the unnecessary anon/authenticated access to handle_new_user.
REVOKE ALL ON FUNCTION public.admin_approve_payment(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_approve_payment(uuid, uuid, text) TO service_role;

REVOKE ALL ON FUNCTION public.current_plan(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_plan(uuid) TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.handle_new_user() TO anon, authenticated, service_role;
