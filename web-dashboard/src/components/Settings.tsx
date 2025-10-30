import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Save, Key, Youtube } from 'lucide-react';
import { supabase, type StreamerSettings } from '../lib/supabase';
import { api } from '../lib/api';

export function Settings() {
  const [settings, setSettings] = useState<Partial<StreamerSettings>>({
    twitch_oauth_token: '',
    youtube_api_key: '',
    twitch_channel: '',
    youtube_channel_id: '',
    booster_timer: 300,
    booster_reward_points: 100,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setMessage({ type: 'error', text: 'Please log in to manage settings' });
        return;
      }
      setUserId(user.id);

      const { data, error } = await supabase
        .from('streamer_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setSettings(data);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    if (!userId) {
      setMessage({ type: 'error', text: 'Please log in to save settings' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const { data: existing } = await supabase
        .from('streamer_settings')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('streamer_settings')
          .update({ ...settings, updated_at: new Date().toISOString() })
          .eq('user_id', userId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('streamer_settings')
          .insert({ ...settings, user_id: userId });
        if (error) throw error;
      }

      if (settings.twitch_channel || settings.youtube_channel_id) {
        await api.setConfig({
          twitch_channel: settings.twitch_channel,
          youtube_channel_id: settings.youtube_channel_id,
          booster_timer: settings.booster_timer,
          booster_reward_points: settings.booster_reward_points,
        });
      }

      setMessage({ type: 'success', text: 'Settings saved successfully!' });
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
        <SettingsIcon className="w-6 h-6" />
        Settings
      </h2>

      {message && (
        <div
          className={`mb-4 p-3 rounded ${
            message.type === 'success' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-6">
        <div className="border-b border-gray-700 pb-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Key className="w-5 h-5 text-purple-400" />
            Twitch Integration
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Twitch OAuth Token
              </label>
              <input
                type="password"
                value={settings.twitch_oauth_token}
                onChange={(e) => setSettings({ ...settings, twitch_oauth_token: e.target.value })}
                placeholder="oauth:your_token_here"
                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              />
              <p className="text-xs text-gray-400 mt-1">
                Get your token from{' '}
                <a
                  href="https://twitchapps.com/tmi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:underline"
                >
                  twitchapps.com/tmi
                </a>
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Twitch Channel Name
              </label>
              <input
                type="text"
                value={settings.twitch_channel}
                onChange={(e) => setSettings({ ...settings, twitch_channel: e.target.value })}
                placeholder="your_channel_name"
                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        <div className="border-b border-gray-700 pb-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Youtube className="w-5 h-5 text-red-500" />
            YouTube Integration
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                YouTube API Key
              </label>
              <input
                type="password"
                value={settings.youtube_api_key}
                onChange={(e) => setSettings({ ...settings, youtube_api_key: e.target.value })}
                placeholder="your_api_key_here"
                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              />
              <p className="text-xs text-gray-400 mt-1">
                Get your API key from{' '}
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-400 hover:underline"
                >
                  Google Cloud Console
                </a>
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                YouTube Live Chat ID
              </label>
              <input
                type="text"
                value={settings.youtube_channel_id}
                onChange={(e) => setSettings({ ...settings, youtube_channel_id: e.target.value })}
                placeholder="your_live_chat_id"
                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Booster Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Booster Timer (seconds)
              </label>
              <input
                type="number"
                value={settings.booster_timer}
                onChange={(e) => setSettings({ ...settings, booster_timer: parseInt(e.target.value) })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Reward Points
              </label>
              <input
                type="number"
                value={settings.booster_reward_points}
                onChange={(e) => setSettings({ ...settings, booster_reward_points: parseInt(e.target.value) })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        <button
          onClick={saveSettings}
          disabled={isSaving}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold py-3 px-4 rounded flex items-center justify-center gap-2 transition-colors"
        >
          <Save className="w-5 h-5" />
          {isSaving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
