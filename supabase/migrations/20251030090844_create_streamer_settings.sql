/*
  # Create Streamer Settings Schema

  1. New Tables
    - `streamer_settings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `twitch_oauth_token` (text, encrypted API token)
      - `youtube_api_key` (text, encrypted API key)
      - `twitch_channel` (text, channel name)
      - `youtube_channel_id` (text, channel ID)
      - `booster_timer` (integer, seconds between boosters)
      - `booster_reward_points` (integer, points awarded)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `affiliate_links`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `mood_type` (text, e.g., 'positive', 'neutral', 'negative')
      - `link_url` (text)
      - `display_text` (text)
      - `created_at` (timestamptz)
    
    - `ad_content`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `ad_name` (text)
      - `file_url` (text)
      - `mood_type` (text)
      - `is_active` (boolean)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

CREATE TABLE IF NOT EXISTS streamer_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL UNIQUE,
  twitch_oauth_token text DEFAULT '',
  youtube_api_key text DEFAULT '',
  twitch_channel text DEFAULT '',
  youtube_channel_id text DEFAULT '',
  booster_timer integer DEFAULT 300,
  booster_reward_points integer DEFAULT 100,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS affiliate_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  mood_type text NOT NULL,
  link_url text NOT NULL,
  display_text text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ad_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  ad_name text NOT NULL,
  file_url text NOT NULL,
  mood_type text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE streamer_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own settings"
  ON streamer_settings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings"
  ON streamer_settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings"
  ON streamer_settings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own affiliate links"
  ON affiliate_links FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own affiliate links"
  ON affiliate_links FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own affiliate links"
  ON affiliate_links FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own affiliate links"
  ON affiliate_links FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own ad content"
  ON ad_content FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own ad content"
  ON ad_content FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ad content"
  ON ad_content FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own ad content"
  ON ad_content FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);