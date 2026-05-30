-- Parking Fixer - Supabase Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Parking spots table
CREATE TABLE parking_spots (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  area_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spot updates (crowdsourced)
CREATE TABLE spot_updates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  type TEXT CHECK (type IN ('available', 'full', 'cleared')) NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Premium users table
CREATE TABLE premium_users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'inactive',
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payment records (for manual verification)
CREATE TABLE payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  currency TEXT NOT NULL,
  amount DECIMAL(10, 2),
  tx_hash TEXT,
  status TEXT DEFAULT 'pending',
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE parking_spots ENABLE ROW LEVEL SECURITY;
ALTER TABLE spot_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE premium_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Parking spots: users can only access their own
CREATE POLICY "Users can view own parking spots"
  ON parking_spots FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own parking spots"
  ON parking_spots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own parking spots"
  ON parking_spots FOR DELETE
  USING (auth.uid() = user_id);

-- Spot updates: anyone can view recent updates
CREATE POLICY "Anyone can view recent spot updates"
  ON spot_updates FOR SELECT
  USING (created_at > NOW() - INTERVAL '2 hours');

-- Users can insert spot updates
CREATE POLICY "Users can insert spot updates"
  ON spot_updates FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Premium users: users can only view their own status
CREATE POLICY "Users can view own premium status"
  ON premium_users FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage premium users"
  ON premium_users FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- Payments: users can only view their own
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage payments"
  ON payments FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- Indexes for performance
CREATE INDEX idx_parking_spots_user_id ON parking_spots(user_id);
CREATE INDEX idx_parking_spots_location ON parking_spots(latitude, longitude);
CREATE INDEX idx_spot_updates_created ON spot_updates(created_at DESC);
CREATE INDEX idx_spot_updates_location ON spot_updates(latitude, longitude);
CREATE INDEX idx_premium_users_user_id ON premium_users(user_id);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_parking_spots_updated_at
  BEFORE UPDATE ON parking_spots
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_premium_users_updated_at
  BEFORE UPDATE ON premium_users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create profile on signup (optional)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- You could create additional user metadata here
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();