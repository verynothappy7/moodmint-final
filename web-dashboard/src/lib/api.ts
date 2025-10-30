const FLASK_API_URL = import.meta.env.VITE_FLASK_API_URL || 'http://localhost:5000';

export interface MoodData {
  positive: number;
  negative: number;
  neutral: number;
  compound: number;
  timestamp?: string;
}

export interface BoosterData {
  option1: { name: string; percentage: number; votes: number };
  option2: { name: string; percentage: number; votes: number };
  active: boolean;
  time_remaining?: number;
}

export const api = {
  async getMood(): Promise<MoodData> {
    const response = await fetch(`${FLASK_API_URL}/mood`);
    if (!response.ok) throw new Error('Failed to fetch mood data');
    return response.json();
  },

  async getBooster(): Promise<BoosterData> {
    const response = await fetch(`${FLASK_API_URL}/booster`);
    if (!response.ok) throw new Error('Failed to fetch booster data');
    return response.json();
  },

  async setConfig(config: {
    twitch_channel?: string;
    youtube_channel_id?: string;
    booster_timer?: number;
    booster_reward_points?: number;
  }): Promise<{ success: boolean }> {
    const response = await fetch(`${FLASK_API_URL}/setconfig`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!response.ok) throw new Error('Failed to set config');
    return response.json();
  },

  async startBooster(option1: string, option2: string): Promise<{ success: boolean }> {
    const response = await fetch(`${FLASK_API_URL}/start_booster`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ option1, option2 }),
    });
    if (!response.ok) throw new Error('Failed to start booster');
    return response.json();
  },

  async vote(option: string): Promise<{ success: boolean }> {
    const response = await fetch(`${FLASK_API_URL}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ option }),
    });
    if (!response.ok) throw new Error('Failed to vote');
    return response.json();
  },
};
