import React, { useState } from 'react';
import { Home as HomeIcon, User, Settings as SettingsIcon } from 'lucide-react';
import { Home } from './components/Home';
import { ProfileManagement } from './components/ProfileManagement';
import { Settings } from './components/Settings';
import { supabase, convertDatabaseProfile } from './lib/supabase';
import type { TabType, Profile } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch profiles from Supabase
  const fetchProfiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('Profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      const convertedProfiles = data?.map(convertDatabaseProfile) || [];
      setProfiles(convertedProfiles);
    } catch (err) {
      console.error('Error fetching profiles:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch profiles');
    } finally {
      setLoading(false);
    }
  };

  // Load profiles on component mount
  React.useEffect(() => {
    fetchProfiles();
  }, []);

  const tabs = [
    { id: 'home' as const, name: 'Home', icon: HomeIcon },
    { id: 'profiles' as const, name: 'Profiles', icon: User },
    { id: 'settings' as const, name: 'Settings', icon: SettingsIcon },
  ];

  // Listen for tab switching from other components
  React.useEffect(() => {
    const handleSwitchTab = (event: CustomEvent) => {
      setActiveTab(event.detail);
    };
    
    window.addEventListener('switchTab', handleSwitchTab as EventListener);
    return () => window.removeEventListener('switchTab', handleSwitchTab as EventListener);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home profiles={profiles} loading={loading} error={error} />;
      case 'profiles':
        return <ProfileManagement 
          profiles={profiles} 
          onRefreshProfiles={fetchProfiles}
          loading={loading}
          error={error}
        />;
      case 'settings':
        return <Settings />;
      default:
        return <Home profiles={profiles} loading={loading} error={error} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#121212]">
      {/* Navigation Tabs */}
      <nav className="border-b border-[#2A2A2A] bg-[#1E1E1E] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-[#18cb96] text-[#18cb96]'
                      : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
                  }`}
                >
                  <Icon size={18} />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;