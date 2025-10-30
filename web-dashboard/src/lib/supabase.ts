import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface StreamerSettings {
  id: string;
  user_id: string;
  twitch_oauth_token: string;
  youtube_api_key: string;
  twitch_channel: string;
  youtube_channel_id: string;
  booster_timer: number;
  booster_reward_points: number;
  created_at: string;
  updated_at: string;
}

export interface AffiliateLink {
  id: string;
  user_id: string;
  mood_type: string;
  link_url: string;
  display_text: string;
  created_at: string;
}

export interface AdContent {
  id: string;
  user_id: string;
  ad_name: string;
  file_url: string;
  mood_type: string;
  is_active: boolean;
  created_at: string;
}
