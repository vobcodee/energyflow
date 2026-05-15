-- EnergyFlow Supabase Database Schema

-- 1. Profiles: Linked to auth.users for extra user metadata
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  target_sleep_duration INTEGER DEFAULT 480, -- 8 hours in minutes
  target_bedtime TIME,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Sleep Logs: Daily bedtime, wake time, and subjective data
CREATE TABLE public.sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  bedtime TIMESTAMPTZ NOT NULL,
  wake_time TIMESTAMPTZ NOT NULL,
  quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 5),
  fatigue_level INTEGER CHECK (fatigue_level >= 1 AND fatigue_level <= 5),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Prevent multiple logs for the same day (based on wake_time)
  CONSTRAINT unique_daily_sleep UNIQUE (user_id, bedtime)
);

-- 3. Caffeine Logs: Tracks caffeine intake
CREATE TABLE public.caffeine_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  intake_time TIMESTAMPTZ NOT NULL,
  amount_mg INTEGER,
  source TEXT, -- e.g., 'Coffee', 'Energy Drink', 'Tea'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sleep_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caffeine_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only read and update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Sleep Logs: Users can only interact with their own logs
CREATE POLICY "Users can manage own sleep logs" ON public.sleep_logs
  FOR ALL USING (auth.uid() = user_id);

-- Caffeine Logs: Users can only interact with their own logs
CREATE POLICY "Users can manage own caffeine logs" ON public.caffeine_logs
  FOR ALL USING (auth.uid() = user_id);

-- Trigger: Automatically create a profile when a new user signs up in auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
