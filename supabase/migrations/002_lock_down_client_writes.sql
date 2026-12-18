-- All privileged writes go through authenticated Next.js server routes using service role.
-- This prevents users from publishing without server-calculated expiry, changing plans,
-- editing payment decisions, or bypassing photo quotas with direct REST calls.
revoke insert, update, delete on public.experiences from anon, authenticated;
revoke insert, update, delete on public.profiles from anon, authenticated;
revoke insert, update, delete on public.payment_requests from anon, authenticated;
revoke insert, update, delete on public.platform_settings from anon, authenticated;
revoke insert, update, delete on public.reports from anon, authenticated;

drop policy if exists "premium users upload own media only" on storage.objects;
-- Uploads are server-mediated by /api/media. No client role can insert Storage objects.
revoke insert on storage.objects from anon, authenticated;

-- Storage objects remain private. Users can read/delete only their own media.

revoke all on function public.current_plan(uuid) from public, anon;
grant execute on function public.current_plan(uuid) to authenticated, service_role;
