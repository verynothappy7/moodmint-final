import { useEffect, useState } from 'react';
import { BarChart3, Settings as SettingsIcon, Link, Film, LogOut, Menu, X } from 'lucide-react';
import { supabase } from './lib/supabase';
import { Auth } from './components/Auth';
import { MoodMeter } from './components/MoodMeter';
import { PredictionMeter } from './components/PredictionMeter';
import { Analytics } from './components/Analytics';
import { Settings } from './components/Settings';
import { AdManager } from './components/AdManager';
import { AffiliateManager } from './components/AffiliateManager';

type TabType = 'dashboard' | 'analytics' | 'settings' | 'ads' | 'affiliates';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((async () => {
      await checkUser();
    }) as any);

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    setLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuth={checkUser} />;
  }

  const tabs = [
    { id: 'dashboard' as TabType, name: 'Dashboard', icon: BarChart3 },
    { id: 'analytics' as TabType, name: 'Analytics', icon: BarChart3 },
    { id: 'ads' as TabType, name: 'Ads', icon: Film },
    { id: 'affiliates' as TabType, name: 'Affiliates', icon: Link },
    { id: 'settings' as TabType, name: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white">Mood Minter</h1>
            </div>

            <div className="hidden md:flex items-center space-x-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded flex items-center gap-2 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.name}
                </button>
              ))}
              <button
                onClick={handleSignOut}
                className="ml-4 px-4 py-2 text-gray-300 hover:bg-gray-700 rounded flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-gray-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2 rounded flex items-center gap-2 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.name}
                </button>
              ))}
              <button
                onClick={handleSignOut}
                className="w-full px-4 py-2 text-gray-300 hover:bg-gray-700 rounded flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MoodMeter />
            <PredictionMeter />
          </div>
        )}

        {activeTab === 'analytics' && <Analytics />}

        {activeTab === 'settings' && <Settings />}

        {activeTab === 'ads' && <AdManager />}

        {activeTab === 'affiliates' && <AffiliateManager />}
      </main>
    </div>
  );
}

export default App;
