import { useEffect, useState } from 'react';
import { Film, Plus, Trash2, Upload } from 'lucide-react';
import { supabase, type AdContent } from '../lib/supabase';

export function AdManager() {
  const [ads, setAds] = useState<AdContent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAd, setNewAd] = useState({
    ad_name: '',
    file_url: '',
    mood_type: 'positive',
    is_active: true,
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadAds();
  }, []);

  const loadAds = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('ad_content')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAds(data || []);
    } catch (error) {
      console.error('Error loading ads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('ads')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('ads')
        .getPublicUrl(fileName);

      setNewAd({ ...newAd, file_url: publicUrl });
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const addAd = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('ad_content').insert({
        ...newAd,
        user_id: user.id,
      });

      if (error) throw error;

      setNewAd({ ad_name: '', file_url: '', mood_type: 'positive', is_active: true });
      setShowAddForm(false);
      loadAds();
    } catch (error) {
      console.error('Error adding ad:', error);
      alert('Failed to add ad');
    }
  };

  const deleteAd = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ad?')) return;

    try {
      const { error } = await supabase.from('ad_content').delete().eq('id', id);
      if (error) throw error;
      loadAds();
    } catch (error) {
      console.error('Error deleting ad:', error);
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('ad_content')
        .update({ is_active: !isActive })
        .eq('id', id);

      if (error) throw error;
      loadAds();
    } catch (error) {
      console.error('Error updating ad:', error);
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
          <Film className="w-6 h-6" />
          Ad Management
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Ad
        </button>
      </div>

      {showAddForm && (
        <div className="bg-gray-700 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">New Ad</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Ad Name</label>
              <input
                type="text"
                value={newAd.ad_name}
                onChange={(e) => setNewAd({ ...newAd, ad_name: e.target.value })}
                className="w-full bg-gray-600 border border-gray-500 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                placeholder="My Ad Campaign"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Mood Type</label>
              <select
                value={newAd.mood_type}
                onChange={(e) => setNewAd({ ...newAd, mood_type: e.target.value })}
                className="w-full bg-gray-600 border border-gray-500 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              >
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="negative">Negative</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Upload File</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="flex-1 bg-gray-600 border border-gray-500 rounded px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  accept="image/*,video/*"
                />
                {uploading && <span className="text-gray-400">Uploading...</span>}
              </div>
              {newAd.file_url && (
                <p className="text-xs text-green-400 mt-1">File uploaded successfully!</p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={addAd}
                disabled={!newAd.ad_name || !newAd.file_url}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4" />
                Save Ad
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

      <div className="space-y-3">
        {ads.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No ads yet. Click "Add Ad" to create your first ad.
          </div>
        ) : (
          ads.map((ad) => (
            <div
              key={ad.id}
              className="bg-gray-700 rounded-lg p-4 flex items-center justify-between"
            >
              <div className="flex-1">
                <h4 className="text-white font-semibold">{ad.ad_name}</h4>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-sm text-gray-400">
                    Mood: <span className="capitalize">{ad.mood_type}</span>
                  </span>
                  <span
                    className={`text-sm ${ad.is_active ? 'text-green-400' : 'text-gray-500'}`}
                  >
                    {ad.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleActive(ad.id, ad.is_active)}
                  className={`px-3 py-1 rounded text-sm ${
                    ad.is_active
                      ? 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  } transition-colors`}
                >
                  {ad.is_active ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => deleteAd(ad.id)}
                  className="bg-red-600 hover:bg-red-700 text-white p-2 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
