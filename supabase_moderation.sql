-- ============================================================
-- DOCKWARRIOR — CONTENT MODERATION (Apple Guideline 1.2)
-- Run in the Supabase SQL Editor. Safe to re-run.
-- ============================================================

-- The admin user id. Must match ADMIN_USER_IDS in src/pages/Admin.js.
create or replace function public.is_moderation_admin()
returns boolean
language sql
stable
as $$
  select auth.uid() = '350c573e-b713-4c0b-aeee-7c1dc4f4fdc9'::uuid
$$;

-- ------------------------------------------------------------
-- TABLES
-- ------------------------------------------------------------
create table if not exists public.content_reports (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references auth.users(id) on delete cascade,
  content_type text not null,          -- 'review' | 'broker_review' | 'community_post'
  content_id text,
  content_owner_id uuid,
  content_text text,
  reason text,
  status text not null default 'pending', -- 'pending' | 'removed' | 'banned' | 'dismissed'
  created_at timestamp with time zone default now(),
  resolved_at timestamp with time zone
);

create index if not exists content_reports_status_idx on public.content_reports (status, created_at desc);

create table if not exists public.blocked_users (
  id uuid default gen_random_uuid() primary key,
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique (blocker_id, blocked_id)
);

create table if not exists public.banned_users (
  user_id uuid primary key,
  reason text,
  banned_by uuid,
  created_at timestamp with time zone default now()
);

-- ------------------------------------------------------------
-- SOFT-REMOVAL COLUMN ON USER CONTENT
-- ------------------------------------------------------------
alter table public.reviews         add column if not exists hidden boolean not null default false;
alter table public.broker_reviews  add column if not exists hidden boolean not null default false;
alter table public.community_posts add column if not exists hidden boolean not null default false;

-- ------------------------------------------------------------
-- RLS: content_reports — users insert/read own, admin reads/updates all
-- ------------------------------------------------------------
alter table public.content_reports enable row level security;

drop policy if exists "Users can insert own reports" on public.content_reports;
create policy "Users can insert own reports" on public.content_reports
  for insert with check (auth.uid() = reporter_id);

drop policy if exists "Users can read own reports" on public.content_reports;
create policy "Users can read own reports" on public.content_reports
  for select using (auth.uid() = reporter_id or public.is_moderation_admin());

drop policy if exists "Admin can update reports" on public.content_reports;
create policy "Admin can update reports" on public.content_reports
  for update using (public.is_moderation_admin()) with check (public.is_moderation_admin());

-- ------------------------------------------------------------
-- RLS: blocked_users — users manage their own blocks
-- ------------------------------------------------------------
alter table public.blocked_users enable row level security;

drop policy if exists "Users manage own blocks" on public.blocked_users;
create policy "Users manage own blocks" on public.blocked_users
  for all using (auth.uid() = blocker_id) with check (auth.uid() = blocker_id);

-- ------------------------------------------------------------
-- RLS: banned_users — admin manages, a user can see their own ban
-- ------------------------------------------------------------
alter table public.banned_users enable row level security;

drop policy if exists "Admin manages bans" on public.banned_users;
create policy "Admin manages bans" on public.banned_users
  for all using (public.is_moderation_admin()) with check (public.is_moderation_admin());

drop policy if exists "Users can read own ban" on public.banned_users;
create policy "Users can read own ban" on public.banned_users
  for select using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- RLS: admin can hide content; banned users cannot post
-- ------------------------------------------------------------
drop policy if exists "Admin can moderate reviews" on public.reviews;
create policy "Admin can moderate reviews" on public.reviews
  for update using (public.is_moderation_admin()) with check (public.is_moderation_admin());

drop policy if exists "Admin can moderate broker reviews" on public.broker_reviews;
create policy "Admin can moderate broker reviews" on public.broker_reviews
  for update using (public.is_moderation_admin()) with check (public.is_moderation_admin());

drop policy if exists "Admin can moderate community posts" on public.community_posts;
create policy "Admin can moderate community posts" on public.community_posts
  for update using (public.is_moderation_admin()) with check (public.is_moderation_admin());

drop policy if exists "Banned users cannot post reviews" on public.reviews;
create policy "Banned users cannot post reviews" on public.reviews
  as restrictive for insert
  with check (not exists (select 1 from public.banned_users b where b.user_id = auth.uid()));

drop policy if exists "Banned users cannot post broker reviews" on public.broker_reviews;
create policy "Banned users cannot post broker reviews" on public.broker_reviews
  as restrictive for insert
  with check (not exists (select 1 from public.banned_users b where b.user_id = auth.uid()));

drop policy if exists "Banned users cannot post community posts" on public.community_posts;
create policy "Banned users cannot post community posts" on public.community_posts
  as restrictive for insert
  with check (not exists (select 1 from public.banned_users b where b.user_id = auth.uid()));

-- ------------------------------------------------------------
-- Only the admin (or the service role / SQL editor) may change `hidden`,
-- so an author can't un-hide content that was removed.
-- ------------------------------------------------------------
create or replace function public.protect_hidden_column()
returns trigger
language plpgsql
as $$
begin
  if new.hidden is distinct from old.hidden
     and coalesce(auth.role(), '') in ('authenticated', 'anon')
     and not coalesce(public.is_moderation_admin(), false) then
    new.hidden := old.hidden;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_hidden_reviews on public.reviews;
create trigger protect_hidden_reviews before update on public.reviews
  for each row execute function public.protect_hidden_column();

drop trigger if exists protect_hidden_broker_reviews on public.broker_reviews;
create trigger protect_hidden_broker_reviews before update on public.broker_reviews
  for each row execute function public.protect_hidden_column();

drop trigger if exists protect_hidden_community_posts on public.community_posts;
create trigger protect_hidden_community_posts before update on public.community_posts
  for each row execute function public.protect_hidden_column();
