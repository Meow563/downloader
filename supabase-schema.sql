-- Supabase Database Schema for FreelanceMatch
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT UNIQUE NOT NULL, -- Clerk user ID
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('FREELANCER', 'CLIENT')),
  avatar TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profile Cards Table (Jobs/Freelancers from Make.com)
CREATE TABLE IF NOT EXISTS profile_cards (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('JOB', 'FREELANCER')),
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT NOT NULL,
  image TEXT,
  tags TEXT[] DEFAULT '{}',
  rate_or_budget TEXT,
  location TEXT,
  source TEXT DEFAULT 'make.com',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Swipes Table
CREATE TABLE IF NOT EXISTS swipes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  card_id TEXT NOT NULL REFERENCES profile_cards(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('left', 'right', 'super')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, card_id)
);

-- Matches Table
CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id_1 TEXT NOT NULL,
  user_id_2 TEXT, -- Can be null if matching with a job/freelancer card
  matched_card_id TEXT REFERENCES profile_cards(id) ON DELETE SET NULL,
  last_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_swipes_user_id ON swipes(user_id);
CREATE INDEX IF NOT EXISTS idx_swipes_card_id ON swipes(card_id);
CREATE INDEX IF NOT EXISTS idx_matches_user_id_1 ON matches(user_id_1);
CREATE INDEX IF NOT EXISTS idx_matches_user_id_2 ON matches(user_id_2);
CREATE INDEX IF NOT EXISTS idx_messages_match_id ON messages(match_id);
CREATE INDEX IF NOT EXISTS idx_profile_cards_type ON profile_cards(type);
CREATE INDEX IF NOT EXISTS idx_profile_cards_created_at ON profile_cards(created_at DESC);

-- Row Level Security (RLS) Policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read all profile cards
CREATE POLICY "Profile cards are viewable by everyone"
  ON profile_cards FOR SELECT
  USING (true);

-- Policy: Only authenticated users can insert profile cards (via webhook with service role)
-- In production, use service role key for webhook, not anon key
CREATE POLICY "Service role can insert profile cards"
  ON profile_cards FOR INSERT
  WITH CHECK (true); -- Adjust based on your auth setup

-- Policy: Users can only see their own swipes
-- Note: Since we're using Clerk, we'll validate user_id in application code
-- RLS is enabled but policies allow access - security handled in app layer
CREATE POLICY "Users can view own swipes"
  ON swipes FOR SELECT
  USING (true);

-- Policy: Users can insert their own swipes
CREATE POLICY "Users can insert own swipes"
  ON swipes FOR INSERT
  WITH CHECK (true);

-- Policy: Users can view their own matches
CREATE POLICY "Users can view own matches"
  ON matches FOR SELECT
  USING (true);

-- Policy: Users can insert their own matches
CREATE POLICY "Users can insert own matches"
  ON matches FOR INSERT
  WITH CHECK (true);

-- Policy: Users can view messages in their matches
CREATE POLICY "Users can view messages in own matches"
  ON messages FOR SELECT
  USING (true);

-- Policy: Users can send messages in their matches
CREATE POLICY "Users can insert messages in own matches"
  ON messages FOR INSERT
  WITH CHECK (true);

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (true);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (true);

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profile_cards_updated_at BEFORE UPDATE ON profile_cards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

