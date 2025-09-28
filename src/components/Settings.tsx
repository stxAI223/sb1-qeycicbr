import React, { useState } from 'react';
import { Crown, Settings as SettingsIcon, Bell, Moon, Clock, Check, Key, Eye, EyeOff } from 'lucide-react';
import type { Settings, Plan } from '../types';

export function Settings() {
  const [settings, setSettings] = useState<Settings>({
    autoSave: true,
    notifications: true,
    darkMode: true,
    apiTimeout: 30,
    apiKey: ''
  });
  const [showApiKey, setShowApiKey] = useState(false);

  const [currentPlan] = useState<Plan>({
    name: 'Pro Plan',
    type: 'Pro',
    features: [
      'Unlimited CSV processing',
      'Advanced AI models',
      'Priority support',
      'Custom prompt templates',
      'API access'
    ],
    price: '$29/month'
  });

  const handleSettingChange = (key: keyof Settings, value: boolean | number) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean; onChange: (value: boolean) => void }) => (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        enabled ? 'bg-[#18cb96]' : 'bg-[#2A2A2A]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Settings & Plan</h1>
        <p className="text-gray-400">Manage your account settings and subscription</p>
      </div>

      {/* Plan Card */}
      <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Crown className="text-[#18cb96]" size={24} />
            <div>
              <h2 className="text-xl font-semibold text-white">{currentPlan.name}</h2>
              <p className="text-[#18cb96] font-medium">{currentPlan.type}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">{currentPlan.price}</p>
            <button className="mt-2 bg-[#18cb96] hover:bg-[#20e5a7] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              Manage Subscription
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {currentPlan.features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <Check className="text-[#18cb96]" size={16} />
              <span className="text-gray-300 text-sm">{feature}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-[#2A2A2A] rounded-lg">
          <p className="text-gray-400 text-sm mb-2">Usage This Month</p>
          <div className="flex justify-between items-center mb-1">
            <span className="text-white text-sm">CSV Processing</span>
            <span className="text-gray-400 text-sm">1,247 / Unlimited</span>
          </div>
          <div className="w-full bg-[#1E1E1E] rounded-full h-2">
            <div className="bg-[#18cb96] h-2 rounded-full" style={{ width: '23%' }}></div>
          </div>
        </div>
      </div>

      {/* General Settings */}
      <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <SettingsIcon size={20} />
          General Settings
        </h2>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="text-gray-400" size={20} />
              <div>
                <h3 className="text-white font-medium">Notifications</h3>
                <p className="text-gray-400 text-sm">Receive email notifications for processing updates</p>
              </div>
            </div>
            <ToggleSwitch 
              enabled={settings.notifications} 
              onChange={(value) => handleSettingChange('notifications', value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Moon className="text-gray-400" size={20} />
              <div>
                <h3 className="text-white font-medium">Dark Mode</h3>
                <p className="text-gray-400 text-sm">Use dark theme across the application</p>
              </div>
            </div>
            <ToggleSwitch 
              enabled={settings.darkMode} 
              onChange={(value) => handleSettingChange('darkMode', value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SettingsIcon className="text-gray-400" size={20} />
              <div>
                <h3 className="text-white font-medium">Auto-save</h3>
                <p className="text-gray-400 text-sm">Automatically save changes to profiles</p>
              </div>
            </div>
            <ToggleSwitch 
              enabled={settings.autoSave} 
              onChange={(value) => handleSettingChange('autoSave', value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="text-gray-400" size={20} />
              <div>
                <h3 className="text-white font-medium">API Timeout</h3>
                <p className="text-gray-400 text-sm">Maximum time to wait for API responses (seconds)</p>
              </div>
            </div>
            <select 
              value={settings.apiTimeout}
              onChange={(e) => handleSettingChange('apiTimeout', parseInt(e.target.value))}
              className="bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white focus:border-[#18cb96] focus:outline-none focus:ring-1 focus:ring-[#18cb96] transition-colors"
            >
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>60 seconds</option>
              <option value={120}>2 minutes</option>
            </select>
          </div>
        </div>
      </div>

      {/* API Configuration */}
      <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <Key size={20} />
          API Configuration
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">OpenAI API Key</label>
            <div className="relative">
              <input
                type={showApiKey ? "text" : "password"}
                value={settings.apiKey}
                onChange={(e) => handleSettingChange('apiKey', e.target.value)}
                placeholder="sk-..."
                className="w-full bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-4 py-3 pr-12 text-white focus:border-[#18cb96] focus:outline-none focus:ring-1 focus:ring-[#18cb96] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="text-gray-500 text-xs mt-2">
              Your API key is stored locally and never shared. Get your key from{' '}
              <a 
                href="https://platform.openai.com/api-keys" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[#18cb96] hover:text-[#20e5a7] underline"
              >
                OpenAI Platform
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Account Settings */}
      <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-6">Account</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value="user@example.com"
              disabled
              className="w-full bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-4 py-3 text-gray-400 cursor-not-allowed"
            />
          </div>
          
          <div className="flex gap-3">
            <button className="bg-[#18cb96] hover:bg-[#20e5a7] text-white px-4 py-2 rounded-lg font-medium transition-colors">
              Change Password
            </button>
            <button className="border border-[#2A2A2A] hover:border-red-400 text-red-400 hover:text-red-300 px-4 py-2 rounded-lg font-medium transition-colors">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}