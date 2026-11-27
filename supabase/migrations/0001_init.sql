-- YourSchoolHolidays.com — core schema
-- Applies on top of Supabase's built-in `auth.users`. Run via the Supabase CLI
-- or MCP `apply_migration` once a project is connected (see README.md).

create extension if not exists "pgcrypto";

-- ───────────────────────────── profiles ─────────────────────────────
create type user_role as enum ('parent', 'vendor', 'admin');

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role user_role not null default 'parent',
  full_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────────────────────── locations (lookup for SEO pages) ─────
create table locations (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  city_slug text not null unique,
  state text not null,
  country text not null default 'Australia',
  lat double precision not null,
  lng double precision not null
);

-- ───────────────────────────── children ─────────────────────────────
create table children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references profiles (id) on delete cascade,
  name text not null,
  birth_year int not null check (birth_year between 1990 and extract(year from now())::int),
  interests text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index children_parent_id_idx on children (parent_id);

-- ───────────────────────────── parent_preferences ────────────────────
create table parent_preferences (
  parent_id uuid primary key references profiles (id) on delete cascade,
  home_suburb text,
  home_postcode text,
  home_city text,
  home_state text,
  budget text not null default 'any' check (budget in ('free', 'under-25', 'under-50', 'under-100', 'any')),
  interests text[] not null default '{}',
  onboarded boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ───────────────────────────── vendors ───────────────────────────────
create type vendor_status as enum ('pending', 'approved', 'suspended');
create type vendor_plan as enum ('free', 'pro', 'business');

create table vendors (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references profiles (id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text not null default '',
  logo_url text,
  website text,
  status vendor_status not null default 'pending',
  plan vendor_plan not null default 'free',
  verified boolean not null default false,
  suburb text not null,
  postcode text not null,
  city text not null,
  city_slug text not null,
  state text not null,
  country text not null default 'Australia',
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index vendors_owner_idx on vendors (owner_user_id);
create index vendors_city_slug_idx on vendors (city_slug);

-- Allows multiple staff accounts per vendor business in future.
create table vendor_users (
  vendor_id uuid not null references vendors (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  primary key (vendor_id, user_id)
);

-- ───────────────────────────── categories ────────────────────────────
create table categories (
  key text primary key,
  label text not null,
  emoji text not null,
  sort_order int not null default 0
);

-- ───────────────────────────── activities ────────────────────────────
create type activity_status as enum ('draft', 'pending', 'approved', 'rejected', 'expired');
create type price_type as enum ('free', 'paid');
create type environment_type as enum ('indoor', 'outdoor', 'both');

create table activities (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors (id) on delete cascade,
  title text not null,
  slug text not null,
  city_slug text not null,
  summary text not null default '',
  description text not null default '',
  what_to_expect text[] not null default '{}',
  parent_notes text[] not null default '{}',
  age_min int not null default 0,
  age_max int not null default 17,
  environment environment_type not null default 'both',
  price_type price_type not null default 'free',
  price_from numeric(8, 2),
  price_to numeric(8, 2),
  currency text not null default 'AUD',
  duration_minutes int,
  suburb text not null,
  postcode text not null,
  city text not null,
  state text not null,
  country text not null default 'Australia',
  lat double precision not null,
  lng double precision not null,
  booking_url text not null,
  accessibility_info text,
  cancellation_info text,
  status activity_status not null default 'draft',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (vendor_id, slug)
);

create index activities_vendor_idx on activities (vendor_id);
create index activities_city_slug_idx on activities (city_slug);
create index activities_status_idx on activities (status);
create index activities_lat_lng_idx on activities (lat, lng);

create table activity_categories (
  activity_id uuid not null references activities (id) on delete cascade,
  category_key text not null references categories (key) on delete cascade,
  primary key (activity_id, category_key)
);

create table activity_images (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities (id) on delete cascade,
  url text not null,
  alt text not null default '',
  sort_order int not null default 0
);

create index activity_images_activity_idx on activity_images (activity_id);

create table activity_dates (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities (id) on delete cascade,
  start_date date not null,
  end_date date not null,
  days_of_week int[],
  start_time time,
  end_time time
);

create index activity_dates_activity_idx on activity_dates (activity_id);
create index activity_dates_range_idx on activity_dates (start_date, end_date);

-- ───────────────────────────── saved activities (favourites) ────────
create table saved_activities (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references profiles (id) on delete cascade,
  activity_id uuid not null references activities (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (parent_id, activity_id)
);

create index saved_activities_parent_idx on saved_activities (parent_id);

-- ───────────────────────────── booking clicks (outbound CTA) ────────
create table booking_clicks (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities (id) on delete cascade,
  parent_id uuid references profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index booking_clicks_activity_idx on booking_clicks (activity_id);

-- ───────────────────────────── subscriptions / payments (future) ────
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors (id) on delete cascade,
  plan vendor_plan not null default 'free',
  status text not null default 'inactive' check (status in ('inactive', 'active', 'past_due', 'cancelled')),
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid references subscriptions (id) on delete set null,
  vendor_id uuid not null references vendors (id) on delete cascade,
  amount numeric(10, 2) not null,
  currency text not null default 'AUD',
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);

-- ───────────────────────────── reviews (real reviews only) ───────────
create table reviews (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities (id) on delete cascade,
  parent_id uuid not null references profiles (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  created_at timestamptz not null default now(),
  unique (activity_id, parent_id)
);

-- ───────────────────────────── reports (trust & safety) ──────────────
create table reports (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities (id) on delete cascade,
  reporter_id uuid references profiles (id) on delete set null,
  reporter_email text,
  reason text not null,
  details text not null default '',
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

-- ───────────────────────────── notifications ──────────────────────────
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_idx on notifications (user_id);

-- ───────────────────────────── audit logs (admin actions) ────────────
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles (id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ───────────────────────────── AI recommendations log ─────────────────
create table ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references profiles (id) on delete set null,
  query text not null,
  structured_filters jsonb not null default '{}',
  result_activity_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ───────────────────────────── analytics_events (incl. search) ────────
create table analytics_events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  user_id uuid references profiles (id) on delete set null,
  properties jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index analytics_events_name_idx on analytics_events (name);
create index analytics_events_created_idx on analytics_events (created_at);

-- updated_at helper
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_set_updated_at before update on profiles
  for each row execute function set_updated_at();
create trigger vendors_set_updated_at before update on vendors
  for each row execute function set_updated_at();
create trigger activities_set_updated_at before update on activities
  for each row execute function set_updated_at();

-- New auth user -> profile row
create or replace function handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce((new.raw_user_meta_data->>'role')::user_role, 'parent'));
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
