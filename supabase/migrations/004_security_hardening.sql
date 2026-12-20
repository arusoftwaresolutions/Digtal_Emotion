-- 004: Recommended security hardening.
-- This intentionally differs from the captured live ACLs:
-- 1) prevent anon/authenticated direct table access to internal tables;
-- 2) remove unnecessary API execution rights on the auth trigger function.
-- RLS remains enabled. Server routes using service_role continue to work.

REVOKE ALL PRIVILEGES ON TABLE public.notifications, public.payment_complaints
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

-- Trigger execution does not require granting callers direct EXECUTE permission
-- on the trigger function. PostgreSQL invokes it as part of the auth.users insert.
