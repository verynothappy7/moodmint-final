import { useEffect, useState } from 'react';
import { Link, Plus, Trash2, ExternalLink } from 'lucide-react';
import { supabase, type AffiliateLink } from '../lib/supabase';

export function AffiliateManager() {
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLink, setNewLink] = useState({
    mood_type: 'positive',
    link_url: '',
    display_text: '',
  });

  useEffect(() => {
    loadLinks();
  }, []);

  const loadLinks = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('affiliate_links')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLinks(data || []);
    } catch (error) {
      console.error('Error loading links:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addLink = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('affiliate_links').insert({
        ...newLink,
        user_id: user.id,
      });

      if (error) throw error;

      setNewLink({ mood_type: 'positive', link_url: '', display_text: '' });
      setShowAddForm(false);
      loadLinks();
    } catch (error) {
      console.error('Error adding link:', error);
      alert('Failed to add affiliate link');
    }
  };

  const deleteLink = async (id: string) => {
    if (!confirm('Are you sure you want to delete this affiliate link?')) return;

    try {
      const { error } = await supabase.from('affiliate_links').delete().eq('id', id);
      if (error) throw error;
      loadLinks();
    } catch (error) {
      console.error('Error deleting link:', error);
    }
  };

  const getLinksByMood = (mood: string) => {
    return links.filter((link) => link.mood_type === mood);
  };

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'positive':
        return 'text-green-400 border-green-500';
      case 'negative':
        return 'text-red-400 border-red-500';
      default:
        return 'text-yellow-400 border-yellow-500';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="h-32 bg-gray-700 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Link className="w-6 h-6" />
          Affiliate Links
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Link
        </button>
      </div>

      {showAddForm && (
        <div className="bg-gray-700 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">New Affiliate Link</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Mood Type</label>
              <select
                value={newLink.mood_type}
                onChange={(e) => setNewLink({ ...newLink, mood_type: e.target.value })}
                className="w-full bg-gray-600 border border-gray-500 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              >
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="negative">Negative</option>
              </select>
              <p className="text-xs text-gray-400 mt-1">
                This link will be shown when chat mood matches this type
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Display Text</label>
              <input
                type="text"
                value={newLink.display_text}
                onChange={(e) => setNewLink({ ...newLink, display_text: e.target.value })}
                className="w-full bg-gray-600 border border-gray-500 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                placeholder="Check out this awesome product!"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Link URL</label>
              <input
                type="url"
                value={newLink.link_url}
                onChange={(e) => setNewLink({ ...newLink, link_url: e.target.value })}
                className="w-full bg-gray-600 border border-gray-500 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                placeholder="https://example.com/affiliate?ref=yourcode"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={addLink}
                disabled={!newLink.link_url || !newLink.display_text}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
              >
                Save Link
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {['positive', 'neutral', 'negative'].map((mood) => (
          <div key={mood}>
            <h3 className={`text-lg font-semibold mb-3 capitalize ${getMoodColor(mood).split(' ')[0]}`}>
              {mood} Mood Links
            </h3>
            <div className="space-y-2">
              {getLinksByMood(mood).length === 0 ? (
                <div className="text-gray-500 text-sm italic">
                  No links for {mood} mood yet
                </div>
              ) : (
                getLinksByMood(mood).map((link) => (
                  <div
                    key={link.id}
                    className={`bg-gray-700 rounded-lg p-3 border-l-4 ${getMoodColor(mood).split(' ')[1]}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-white font-medium">{link.display_text}</div>
                        <a
                          href={link.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-gray-400 hover:text-purple-400 flex items-center gap-1 mt-1"
                        >
                          {link.link_url}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <button
                        onClick={() => deleteLink(link.id)}
                        className="bg-red-600 hover:bg-red-700 text-white p-2 rounded transition-colors ml-4"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {links.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          No affiliate links yet. Click "Add Link" to create your first link.
        </div>
      )}
    </div>
  );
}
