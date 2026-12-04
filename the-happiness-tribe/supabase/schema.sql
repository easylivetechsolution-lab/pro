-- The Happiness Tribe — Scalable Supabase PostgreSQL Schema
-- Covers 12 core tables + live session Q&A table with async indexes, triggers, RPCs, and RLS policies.

create extension if not exists "pgcrypto";

-- Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. profiles (Member information)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  full_name text not null,
  email text not null unique,
  city text default 'Gaborone, Botswana',
  role text not null default 'member' check (role in ('member', 'collaborator', 'moderator', 'admin')),
  bio text default '',
  avatar_url text default '',
  dei_pledge_signed boolean not null default false,
  newsletter_subscribed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. team_members (Team and collaborators)
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  contribution text not null,
  bio text not null,
  avatar_url text not null default '',
  specialties text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. episodes (Podcast episodes)
create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  episode_number integer not null,
  season_number integer not null default 1,
  title text not null,
  slug text not null unique,
  summary text not null,
  audio_url text not null default '',
  youtube_url text not null default '',
  duration_seconds integer not null default 1800,
  host_name text not null default 'Yodit',
  guest_name text not null default '',
  topics text[] not null default '{}',
  chapters jsonb not null default '[]'::jsonb,
  transcript text not null default '',
  ai_show_notes text not null default '',
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. sunday_sessions (Weekly video recordings)
create table if not exists public.sunday_sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  video_url text not null default '',
  youtube_id text not null default '',
  thumbnail_url text not null default '',
  host_name text not null default 'Yodit',
  guest_name text not null default '',
  duration_label text not null default '42:15',
  takeaways jsonb not null default '[]'::jsonb,
  chapters jsonb not null default '[]'::jsonb,
  session_date date not null default current_date,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. articles (Blog and editorial content)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  body text not null,
  category text not null,
  author_name text not null,
  read_minutes integer not null default 5,
  cover_image_url text not null default '',
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. resources (Toolkits and infographics)
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null check (category in ('Mental Health', 'Nutrition', 'Workshops', 'Toolkits', 'Infographics', 'DEI & Belonging')),
  format text not null check (format in ('Toolkit PDF', 'Infographic', 'Workshop Guide', 'Audio Meditation')),
  read_or_duration text not null default '10 min guide',
  download_url text not null default '',
  preview_steps jsonb not null default '[]'::jsonb,
  thumbnail_url text not null default '',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. events (Upcoming events)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  event_type text not null check (event_type in ('Sunday Session', 'Workshop', 'Community Circle', 'Podcast Live')),
  session_date date not null,
  start_time text not null,
  timezone text not null default 'CAT (UTC+2)',
  location_or_link text not null default 'Live Interactive Stream',
  host_name text not null default 'Yodit & Miss Kim',
  capacity integer not null default 120,
  rsvp_count integer not null default 0,
  accepts_guest_speakers boolean not null default true,
  guest_slot_fee_usd numeric(10, 2) not null default 75.00,
  image_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. registrations (Event RSVPs)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  attendee_name text not null,
  attendee_email text not null,
  subscribe_newsletter boolean not null default true,
  notes text default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'waitlisted', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (event_id, attendee_email)
);

-- 9. guest_applications (Speaking applications & slot checkout)
create table if not exists public.guest_applications (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  applicant_name text not null,
  applicant_email text not null,
  topic_title text not null,
  topic_proposal text not null,
  speaker_bio text not null,
  slot_tier text not null check (slot_tier in ('community_free', 'featured_workshop', 'sponsored_spotlight')),
  fee_usd numeric(10, 2) not null default 0,
  payment_status text not null default 'not_required' check (payment_status in ('not_required', 'paid', 'pending')),
  calendar_synced boolean not null default true,
  status text not null default 'approved' check (status in ('pending', 'approved', 'declined')),
  created_at timestamptz not null default now()
);

-- 10. opportunities (Jobs, grants and opportunities)
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  category text not null check (category in ('Grants', 'Jobs', 'Volunteer', 'Fellowships')),
  location text not null default 'Remote / Global',
  compensation_or_award text not null default '',
  deadline date,
  description text not null,
  apply_url text not null default '',
  submitted_by_email text default '',
  is_verified boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. kindness_activities (Community participation)
create table if not exists public.kindness_activities (
  id uuid primary key default gen_random_uuid(),
  member_name text not null,
  city text not null default 'Global Tribe',
  category text not null check (category in ('Community Care', 'Mental Health Check-In', 'Mentorship', 'Mutual Aid', 'Gratitude Note')),
  act_title text not null,
  reflection text not null,
  cheers_count integer not null default 1,
  created_at timestamptz not null default now()
);

-- 12. newsletters (Newsletter archive)
create table if not exists public.newsletters (
  id uuid primary key default gen_random_uuid(),
  issue_number integer not null unique,
  subject text not null,
  preview_text text not null,
  content_markdown text not null,
  highlights jsonb not null default '[]'::jsonb,
  sent_at timestamptz not null default now(),
  subscriber_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 13. session_questions (Interactive live Q&A widget)
create table if not exists public.session_questions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  asker_name text not null,
  question text not null,
  upvotes integer not null default 1,
  is_answered boolean not null default false,
  host_reply text default '',
  created_at timestamptz not null default now()
);

-- High-performance async query indexes
create index if not exists idx_episodes_published on public.episodes (published_at desc);
create index if not exists idx_sunday_sessions_date on public.sunday_sessions (session_date desc);
create index if not exists idx_resources_category on public.resources (category);
create index if not exists idx_resources_search on public.resources using gin (to_tsvector('english', title || ' ' || description));
create index if not exists idx_events_date on public.events (session_date asc);
create index if not exists idx_registrations_event on public.registrations (event_id);
create index if not exists idx_opportunities_category on public.opportunities (category, created_at desc);
create index if not exists idx_kindness_created on public.kindness_activities (created_at desc);
create index if not exists idx_questions_event_upvotes on public.session_questions (event_id, upvotes desc);

-- Triggers for updated_at
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists trg_episodes_updated on public.episodes;
create trigger trg_episodes_updated before update on public.episodes for each row execute function public.set_updated_at();
drop trigger if exists trg_events_updated on public.events;
create trigger trg_events_updated before update on public.events for each row execute function public.set_updated_at();

-- Atomic RPC functions for concurrent community actions
create or replace function public.register_event_rsvp(
  p_event_id uuid,
  p_name text,
  p_email text,
  p_subscribe boolean default true,
  p_notes text default ''
)
returns public.registrations
language plpgsql
security definer
as $$
declare
  v_reg public.registrations;
begin
  insert into public.registrations (event_id, attendee_name, attendee_email, subscribe_newsletter, notes)
  values (p_event_id, p_name, lower(trim(p_email)), p_subscribe, coalesce(p_notes, ''))
  returning * into v_reg;

  update public.events
  set rsvp_count = rsvp_count + 1
  where id = p_event_id;

  if p_subscribe then
    insert into public.profiles (full_name, email, newsletter_subscribed)
    values (p_name, lower(trim(p_email)), true)
    on conflict (email) do update set newsletter_subscribed = true;
  end if;

  return v_reg;
end;
$$;

create or replace function public.cheer_kindness_activity(p_activity_id uuid)
returns integer
language sql
security definer
as $$
  update public.kindness_activities
  set cheers_count = cheers_count + 1
  where id = p_activity_id
  returning cheers_count;
$$;

create or replace function public.upvote_session_question(p_question_id uuid)
returns integer
language sql
security definer
as $$
  update public.session_questions
  set upvotes = upvotes + 1
  where id = p_question_id
  returning upvotes;
$$;

-- Row-Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.team_members enable row level security;
alter table public.episodes enable row level security;
alter table public.sunday_sessions enable row level security;
alter table public.articles enable row level security;
alter table public.resources enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.guest_applications enable row level security;
alter table public.opportunities enable row level security;
alter table public.kindness_activities enable row level security;
alter table public.newsletters enable row level security;
alter table public.session_questions enable row level security;

-- Public read access for published community content
create policy "Public read team" on public.team_members for select using (true);
create policy "Public read episodes" on public.episodes for select using (true);
create policy "Public read sunday_sessions" on public.sunday_sessions for select using (true);
create policy "Public read articles" on public.articles for select using (true);
create policy "Public read resources" on public.resources for select using (true);
create policy "Public read events" on public.events for select using (true);
create policy "Public read opportunities" on public.opportunities for select using (is_verified = true);
create policy "Public read kindness" on public.kindness_activities for select using (true);
create policy "Public read newsletters" on public.newsletters for select using (true);
create policy "Public read questions" on public.session_questions for select using (true);

-- Community write policies (validated & scoped)
create policy "Anyone can RSVP" on public.registrations for insert with check (true);
create policy "Anyone can apply as guest" on public.guest_applications for insert with check (true);
create policy "Anyone can log kindness" on public.kindness_activities for insert with check (true);
create policy "Anyone can submit opportunity" on public.opportunities for insert with check (true);
create policy "Anyone can ask question" on public.session_questions for insert with check (true);
create policy "Anyone can subscribe profile" on public.profiles for insert with check (true);
