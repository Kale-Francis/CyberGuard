-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles Table (Linked to Auth)
create table profiles (
  id uuid references auth.users not null primary key,
  email text unique,
  username text unique,        -- Enforces one account per username
  full_name text,
  subscription_tier text default 'free' check (subscription_tier in ('free', 'pro', 'enterprise')),
  subscription_status text default 'inactive' check (subscription_status in ('inactive', 'pending', 'active')),
  pending_payment_ref text,    -- Saved before Paystack opens for recovery
  last_payment_ref text,       -- Set after successful verification
  api_key text unique,         -- User's secret key for SDK/API
  github_token text,           -- Persisted GitHub OAuth token
  credits int default 10,
  subscription_end_date timestamp with time zone, -- Added for expiry tracking
  last_credit_reset timestamp with time zone default timezone('utc'::text, now()), -- Track last reset
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies for Profiles
alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Scans Table
create table scans (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) not null,
  repo_url text not null,
  status text default 'pending' check (status in ('pending', 'scanning', 'completed', 'failed')),
  risk_score int default 0,
  summary text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies for Scans
alter table scans enable row level security;
create policy "Users can view own scans" on scans for select using (auth.uid() = user_id);
create policy "Users can create scans" on scans for insert with check (auth.uid() = user_id);

-- Vulnerabilities Table (Detailed findings)
create table vulnerabilities (
  id uuid default uuid_generate_v4() primary key,
  scan_id uuid references scans(id) not null,
  file_path text,
  line_number int,
  severity text check (severity in ('low', 'medium', 'high', 'critical')),
  type text default 'security', -- 'security' or 'production_readiness'
  description text,
  ai_suggestion text, -- Gemini's fix suggestion
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies for Vulnerabilities
alter table vulnerabilities enable row level security;
create policy "Users can view vulnerabilities for own scans" on vulnerabilities 
  for select using (
    exists (
      select 1 from scans 
      where scans.id = vulnerabilities.scan_id 
      and scans.user_id = auth.uid()
    )
  );

-- Trigger to create profile on signup
create or replace function public.handle_new_user() 
returns trigger as $$
declare
  initial_tier text := 'free';
  initial_credits int := 100; -- Default for free
begin
  -- Special case for primary operative emails / pro domains
  if (new.email ilike '%.pro' or new.email ilike '%@cyberguard.pro' or new.email = 'nexonicindustries@gmail.com') then
    initial_tier := 'enterprise';
    initial_credits := 5000; -- Pro Plus credits
  end if;

  insert into public.profiles (id, email, username, full_name, api_key, subscription_tier, credits, subscription_end_date)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'username',
    new.raw_user_meta_data->>'full_name',
    'cg_sk_' || encode(gen_random_bytes(24), 'hex'),
    initial_tier,
    initial_credits,
    case when initial_tier <> 'free' then now() + interval '30 days' else null end
  );

  -- If we assigned enterprise, update the user metadata immediately so the session reflects it
  if initial_tier = 'enterprise' then
    update auth.users 
    set raw_user_meta_data = raw_user_meta_data || jsonb_build_object('tier', 'enterprise')
    where id = new.id;
  end if;

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to sync profile tier back to auth metadata
create or replace function public.sync_profile_tier_to_auth()
returns trigger as $$
begin
  if (old.subscription_tier is distinct from new.subscription_tier) then
    update auth.users
    set raw_user_meta_data = raw_user_meta_data || jsonb_build_object('tier', new.subscription_tier)
    where id = new.id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_profile_tier_update
  after update on public.profiles
  for each row execute procedure public.sync_profile_tier_to_auth();

-- Function to reset credits monthly
create or replace function public.reset_monthly_credits()
returns void as $$
begin
  update public.profiles
  set 
    credits = case 
      when subscription_tier = 'enterprise' then 5000
      when subscription_tier = 'pro' then 5000
      else 100 -- Default for operative/free
    end,
    last_credit_reset = now()
  where last_credit_reset < now() - interval '30 days';
end;
$$ language plpgsql security definer;
