-- Yelebe initial Supabase schema. Apply in the Supabase SQL editor.
create extension if not exists pgcrypto;

create type public.account_plan as enum ('free', 'premium');
create type public.experience_status as enum ('draft', 'published', 'expired', 'moderated');
create type public.payment_status as enum ('pending', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  plan public.account_plan not null default 'free',
  premium_started_at timestamptz,
  premium_until timestamptz,
  role text not null default 'user' check (role in ('user','admin')),
  disabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint premium_window_valid check (
    (plan = 'free' and premium_until is null) or
    (plan = 'premium' and premium_started_at is not null and premium_until is not null and premium_until > premium_started_at)
  )
);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  occasion text not null,
  content jsonb not null default '{}'::jsonb,
  status public.experience_status not null default 'draft',
  slug text unique,
  plan_at_publish public.account_plan,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint slug_shape check (slug is null or slug ~ '^[A-Za-z0-9_-]{20,40}$'),
  constraint published_expiry check (status <> 'published' or (slug is not null and expires_at is not null and published_at is not null))
);
create index experiences_owner_created_idx on public.experiences(owner_id, created_at desc);
create index experiences_public_idx on public.experiences(slug, expires_at) where status = 'published';
create index experiences_expiry_idx on public.experiences(expires_at) where status = 'published';

create table public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  email text not null,
  requested_plan text not null check (requested_plan in ('premium_monthly','premium_yearly')),
  payer_name text not null,
  payment_reference text not null,
  status public.payment_status not null default 'pending',
  review_notes text not null default '',
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index payment_requests_status_created_idx on public.payment_requests(status, created_at desc);
create unique index one_pending_payment_per_user on public.payment_requests(user_id) where status = 'pending';

create table public.platform_settings (
  id boolean primary key default true check (id),
  monthly_price_etb numeric(12,2) not null default 0 check (monthly_price_etb >= 0),
  yearly_price_etb numeric(12,2) not null default 0 check (yearly_price_etb >= 0),
  payment_methods jsonb not null default '[]'::jsonb,
  free_experience_days integer not null default 7 check (free_experience_days between 1 and 7),
  premium_experience_days integer not null default 30 check (premium_experience_days between 1 and 30),
  premium_photo_limit integer not null default 12 check (premium_photo_limit between 1 and 30),
  premium_photo_max_bytes bigint not null default 5242880 check (premium_photo_max_bytes between 102400 and 10485760),
  updated_at timestamptz not null default now()
);
insert into public.platform_settings(id) values (true) on conflict (id) do nothing;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  reason text not null,
  details text not null default '',
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Profile creation is always Free. Choosing Premium at registration creates a payment intent;
-- it never grants Premium until an admin approves a verified payment.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,email,display_name,plan)
  values (new.id, coalesce(new.email,''), coalesce(new.raw_user_meta_data->>'display_name',''), 'free');
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Entitlement check is time-based; Premium is never an unbounded boolean.
create or replace function public.current_plan(p_user_id uuid)
returns public.account_plan language sql stable security definer set search_path = '' as $$
  select case when p.plan = 'premium' and p.premium_until > now() and not p.disabled
    then 'premium'::public.account_plan else 'free'::public.account_plan end
  from public.profiles p where p.id = p_user_id;
$$;

alter table public.profiles enable row level security;
alter table public.experiences enable row level security;
alter table public.payment_requests enable row level security;
alter table public.platform_settings enable row level security;
alter table public.reports enable row level security;

create policy "profiles read own" on public.profiles for select to authenticated using (id = auth.uid());
create policy "experiences read own" on public.experiences for select to authenticated using (owner_id = auth.uid());
create policy "experiences insert own" on public.experiences for insert to authenticated with check (owner_id = auth.uid() and status = 'draft' and slug is null and expires_at is null);
create policy "experiences update own drafts" on public.experiences for update to authenticated using (owner_id = auth.uid() and status = 'draft') with check (owner_id = auth.uid());
create policy "experiences delete own" on public.experiences for delete to authenticated using (owner_id = auth.uid());
create policy "public published experiences" on public.experiences for select to anon, authenticated using (status = 'published' and expires_at > now());
create policy "payment requests read own" on public.payment_requests for select to authenticated using (user_id = auth.uid());
create policy "payment requests create own" on public.payment_requests for insert to authenticated with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null and reviewed_at is null);
create policy "public can read pricing" on public.platform_settings for select to anon, authenticated using (true);

-- No client policy grants access to write plans, subscription dates, settings, or moderation.
-- Admin actions and subscription activation must use a server-only service-role client.

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('experience-media','experience-media',false,5242880,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

create policy "premium users upload own media only" on storage.objects for insert to authenticated
with check (
  bucket_id = 'experience-media'
  and (storage.foldername(name))[1] = auth.uid()::text
  and public.current_plan(auth.uid()) = 'premium'
  and (select count(*) from storage.objects o where o.bucket_id = 'experience-media' and (storage.foldername(o.name))[1] = auth.uid()::text) < (select premium_photo_limit from public.platform_settings where id = true)
);
create policy "owners read own media" on storage.objects for select to authenticated
using (bucket_id = 'experience-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners delete own media" on storage.objects for delete to authenticated
using (bucket_id = 'experience-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- Atomic, server-only manual payment approval. The clock starts at approval.
create or replace function public.admin_approve_payment(
  p_payment_id uuid,
  p_admin_id uuid,
  p_notes text default ''
) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  v_request public.payment_requests%rowtype;
  v_started_at timestamptz;
  v_until timestamptz;
begin
  if not exists (select 1 from public.profiles where id = p_admin_id and role = 'admin' and not disabled) then
    raise exception 'ADMIN_REQUIRED';
  end if;
  select * into v_request from public.payment_requests where id = p_payment_id for update;
  if not found or v_request.status <> 'pending' then raise exception 'PAYMENT_NOT_PENDING'; end if;
  v_started_at := clock_timestamp();
  if v_request.requested_plan = 'premium_monthly' then
    v_until := v_started_at + interval '1 month';
  elsif v_request.requested_plan = 'premium_yearly' then
    v_until := v_started_at + interval '1 year';
  else
    raise exception 'INVALID_SUBSCRIPTION_TERM';
  end if;
  update public.payment_requests set status='approved', reviewed_by=p_admin_id,
    reviewed_at=v_started_at, review_notes=left(coalesce(p_notes,''),500)
    where id=p_payment_id;
  update public.profiles set plan='premium', premium_started_at=v_started_at,
    premium_until=v_until, updated_at=v_started_at where id=v_request.user_id;
  return v_until;
end; $$;
revoke all on function public.admin_approve_payment(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.admin_approve_payment(uuid,uuid,text) to service_role;
