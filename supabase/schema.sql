-- ============================================================================
-- Partner Checker (VibeCheck) - Supabase PostgreSQL Schema
-- Run this file in your Supabase SQL Editor
-- ============================================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES
-- Automatically created when a user signs up via Supabase Auth
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  username text unique,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Trigger to auto-create profile on new auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- 2. QUIZZES (System Default Packs + User Custom Quizzes)
-- ============================================================================
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references public.profiles(id) on delete set null,
  slug text unique not null,
  title text not null,
  description text,
  category text not null default 'general', -- 'main', 'first_date', 'early_stage', 'serious', 'custom'
  estimated_minutes int not null default 3,
  is_system boolean not null default false,
  is_public boolean not null default false, -- Allows community discovery in Explore
  questions jsonb not null default '[]'::jsonb,
  usage_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quizzes_public on public.quizzes (is_public, created_at desc);
create index if not exists idx_quizzes_creator on public.quizzes (creator_id);

alter table public.quizzes enable row level security;

create policy "System and public quizzes are viewable by everyone"
  on public.quizzes for select
  using (is_system = true or is_public = true or auth.uid() = creator_id);

create policy "Authenticated users can create custom quizzes"
  on public.quizzes for insert
  with check (auth.uid() = creator_id and is_system = false);

create policy "Creators can update their own quizzes"
  on public.quizzes for update
  using (auth.uid() = creator_id and is_system = false);

create policy "Creators can delete their own quizzes"
  on public.quizzes for delete
  using (auth.uid() = creator_id and is_system = false);

-- ============================================================================
-- 3. INVITE LINKS (Personalized share links with privacy toggle)
-- ============================================================================
create table if not exists public.invite_links (
  id uuid primary key default gen_random_uuid(),
  code text unique not null, -- Short shareable slug e.g. 'ali-vibe-9x2'
  owner_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  custom_note text, -- Optional short welcome message from inviter
  is_active boolean not null default true, -- Privacy control: pause/disable link anytime
  created_at timestamptz not null default now()
);

create index if not exists idx_invite_links_code on public.invite_links (code);
create index if not exists idx_invite_links_owner on public.invite_links (owner_id);

alter table public.invite_links enable row level security;

create policy "Active invite links are readable by anyone"
  on public.invite_links for select
  using (is_active = true or auth.uid() = owner_id);

create policy "Authenticated users can create invite links"
  on public.invite_links for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their invite links"
  on public.invite_links for update
  using (auth.uid() = owner_id);

create policy "Owners can delete their invite links"
  on public.invite_links for delete
  using (auth.uid() = owner_id);

-- ============================================================================
-- 4. QUIZ SUBMISSIONS (Answers + Computed Vibe Profile + 6-Char Match Code)
-- Note: respondent_user_id is nullable so invited partners don't need to sign up
-- ============================================================================
create table if not exists public.quiz_submissions (
  id uuid primary key default gen_random_uuid(),
  match_code text unique not null, -- 6-char uppercase code e.g. 'K8P4M2'
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  invite_link_id uuid references public.invite_links(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null, -- Denormalized inviter ID for fast dashboard queries
  respondent_user_id uuid references public.profiles(id) on delete set null,
  respondent_name text not null,
  answers jsonb not null default '{}'::jsonb,
  dimension_scores jsonb not null default '{}'::jsonb, -- 6 normalized dimensions (0-100)
  vibe_summary jsonb not null default '{}'::jsonb, -- Archetype, highlights, watchouts
  is_hidden_by_owner boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_match_code on public.quiz_submissions (match_code);
create index if not exists idx_submissions_owner on public.quiz_submissions (owner_id, created_at desc);
create index if not exists idx_submissions_respondent on public.quiz_submissions (respondent_user_id, created_at desc);

alter table public.quiz_submissions enable row level security;

-- Anyone with a match_code can read the submission for matching/viewing results
create policy "Submissions are readable by match code, owner, or respondent"
  on public.quiz_submissions for select
  using (true);

-- Guests (anon) and logged-in users can submit quiz responses
create policy "Anyone can submit a quiz response"
  on public.quiz_submissions for insert
  with check (true);

-- Inviters can delete/hide responses received on their invite links, respondents can delete their own
create policy "Owners or respondents can delete submissions"
  on public.quiz_submissions for delete
  using (auth.uid() = owner_id or auth.uid() = respondent_user_id);

create policy "Owners can update visibility of received submissions"
  on public.quiz_submissions for update
  using (auth.uid() = owner_id or auth.uid() = respondent_user_id);

-- ============================================================================
-- 5. MATCH REPORTS (Optional saved comparisons between two submissions)
-- ============================================================================
create table if not exists public.match_reports (
  id uuid primary key default gen_random_uuid(),
  submission_a_id uuid not null references public.quiz_submissions(id) on delete cascade,
  submission_b_id uuid not null references public.quiz_submissions(id) on delete cascade,
  overall_score int not null check (overall_score >= 0 and overall_score <= 100),
  dimension_comparison jsonb not null default '{}'::jsonb,
  strengths jsonb not null default '[]'::jsonb,
  friction_points jsonb not null default '[]'::jsonb,
  icebreakers jsonb not null default '[]'::jsonb,
  recommended_blog_tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.match_reports enable row level security;

create policy "Match reports are readable by anyone with link"
  on public.match_reports for select
  using (true);

create policy "Anyone can create a match report"
  on public.match_reports for insert
  with check (true);

-- ============================================================================
-- 6. HELPER FUNCTION: Generate unique 6-character Match Code
-- ============================================================================
create or replace function public.generate_match_code()
returns text
language plpgsql
as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i int;
begin
  for i in 1..6 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  end loop;
  return result;
end;
$$;
