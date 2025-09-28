import React, { useState } from 'react';
import { Plus, CreditCard as Edit3, Trash2, Save, X, Check, Eye } from 'lucide-react';
import { supabase, convertDatabaseProfile } from '../lib/supabase';
import type { Profile } from '../types';

interface ProfileManagementProps {
  profiles: Profile[];
  onRefreshProfiles: () => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

export function ProfileManagement({ profiles, onRefreshProfiles, loading, error }: ProfileManagementProps) {
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    section1: '',
    section2: '',
    section3: '',
    description: ''
  });

  const handleCreateNew = () => {
    setIsCreating(true);
    setFormData({ title: '', section1: '', section2: '', section3: '', description: '' });
    setEditingProfile(null);
    setShowModal(true);
    setShowPreview(false);
  };

  const handleEdit = (profile: Profile) => {
    setEditingProfile(profile);
    setFormData({
      title: profile.title,
      section1: profile.section1,
      section2: profile.section2,
      section3: profile.section3,
      description: profile.description
    });
    setIsCreating(false);
    setShowModal(true);
    setShowPreview(false);
  };

const handleSave = async () => {
    try {
      setSaving(true);
      
      if (isCreating) {
        // Insert new profile
        const { error: insertError } = await supabase
          .from('Profiles')
          .insert({
            title: formData.title,
            section1: formData.section1,
            section2: formData.section2,
            section3: formData.section3,
            description: formData.description,
            is_selected: profiles.length === 0 // Auto-select if first profile
          });

        if (insertError) {
          throw insertError;
        }
      } else if (editingProfile) {
        // Update existing profile
        const { error: updateError } = await supabase
          .from('Profiles')
          .update({
            title: formData.title,
            section1: formData.section1,
            section2: formData.section2,
            section3: formData.section3,
            description: formData.description
          })
          .eq('id', parseInt(editingProfile.id));

        if (updateError) {
          throw updateError;
        }
      }

      // Refresh profiles from database
      await onRefreshProfiles();
      handleCloseModal();
    } catch (err) {
      console.error('Error saving profile:', err);
      alert('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCloseModal = () => {
    setIsCreating(false);
    setEditingProfile(null);
    setShowModal(false);
    setShowPreview(false);
    setFormData({ title: '', section1: '', section2: '', section3: '', description: '' });
  };

  const handleDelete = async (profileId: string) => {
    if (!window.confirm('Are you sure you want to delete this profile?')) {
      return;
    }

    try {
      const profileToDelete = profiles.find(p => p.id === profileId);
      
      // Delete the profile
      const { error: deleteError } = await supabase
        .from('Profiles')
        .delete()
        .eq('id', parseInt(profileId));

      if (deleteError) {
        throw deleteError;
      }

      // If deleted profile was selected, select the first remaining one
      if (profileToDelete?.isSelected) {
        const remainingProfiles = profiles.filter(p => p.id !== profileId);
        if (remainingProfiles.length > 0) {
          await supabase
            .from('Profiles')
            .update({ is_selected: true })
            .eq('id', parseInt(remainingProfiles[0].id));
        }
      }

      // Refresh profiles from database
      await onRefreshProfiles();
    } catch (err) {
      console.error('Error deleting profile:', err);
      alert('Failed to delete profile. Please try again.');
    }
  };

  const handleSelect = async (profileId: string) => {
    try {
      // First, unselect all profiles
      await supabase
        .from('Profiles')
        .update({ is_selected: false });

      // Then select the chosen profile
      const { error: selectError } = await supabase
        .from('Profiles')
        .update({ is_selected: true })
        .eq('id', parseInt(profileId));

      if (selectError) {
        throw selectError;
      }

      // Refresh profiles from database
      await onRefreshProfiles();
    } catch (err) {
      console.error('Error selecting profile:', err);
      alert('Failed to select profile. Please try again.');
    }
  };

  const getPreviewText = (text: string) => {
    const firstLine = text.split('\n')[0];
    return firstLine.length > 60 ? firstLine.substring(0, 60) + '...' : firstLine;
  };

  const getFullPrompt = () => {
    return `What AI should return:\n${formData.section1}\n\nRules:\n${formData.section2}\n\nOther Instructions:\n${formData.section3}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Prompt Profiles</h1>
          <p className="text-[#B0B0B0]">Create reusable AI prompt templates to generate personalized icebreakers.</p>
        </div>
        <button
          onClick={handleCreateNew}
          disabled={loading}
          className="bg-[#18cb96] hover:bg-[#20e5a7] text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors font-medium"
        >
          <Plus size={20} />
          New Profile
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-[#1E1E1E] rounded-xl p-12 border border-[#2A2A2A] shadow-lg text-center">
          <p className="text-[#B0B0B0]">Loading profiles...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-900/20 border border-red-500/50 rounded-xl p-6 shadow-lg">
          <p className="text-red-400">Error: {error}</p>
          <button 
            onClick={onRefreshProfiles}
            className="mt-3 text-red-400 hover:text-red-300 text-sm underline transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Profile Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {profiles.map(profile => (
            <div 
              key={profile.id} 
              className={`bg-[#1E1E1E] rounded-xl p-6 shadow-lg transition-all duration-200 cursor-pointer ${
                profile.isSelected 
                  ? 'border-2 border-[#18cb96] shadow-[#18cb96]/20' 
                  : 'border border-[#2A2A2A] hover:border-[#18cb96]/50'
              }`}
              onClick={() => !profile.isSelected && handleSelect(profile.id)}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-semibold text-white">{profile.title}</h3>
                    {profile.isSelected && (
                      <Check className="text-[#18cb96]" size={20} />
                    )}
                  </div>
                  <p className="text-[#B0B0B0] text-sm mb-3">{profile.description}</p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(profile);
                    }}
                    className="p-2 text-[#B0B0B0] hover:text-[#18cb96] hover:bg-[#18cb96]/10 rounded-lg transition-all duration-200"
                    title="Edit profile"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(profile.id);
                    }}
                    className="p-2 text-[#B0B0B0] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all duration-200"
                    title="Delete profile"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Section Previews */}
              <div className="space-y-3">
                <div>
                  <p className="text-white text-sm font-medium mb-1">What AI should return:</p>
                  <p className="text-[#B0B0B0] text-sm">{getPreviewText(profile.section1) || 'No content'}</p>
                </div>
                <div>
                  <p className="text-white text-sm font-medium mb-1">Rules:</p>
                  <p className="text-[#B0B0B0] text-sm">{getPreviewText(profile.section2) || 'No content'}</p>
                </div>
                <div>
                  <p className="text-white text-sm font-medium mb-1">Other Instructions:</p>
                  <p className="text-[#B0B0B0] text-sm">{getPreviewText(profile.section3) || 'No content'}</p>
                </div>
              </div>

              <p className="text-[#B0B0B0] text-xs mt-4 pt-3 border-t border-[#2A2A2A]">
                Created {profile.createdAt.toLocaleDateString()}
              </p>
            </div>
          ))}

          {profiles.length === 0 && !loading && !error && (
            <div className="col-span-full bg-[#1E1E1E] rounded-xl p-12 border border-[#2A2A2A] shadow-lg text-center">
              <p className="text-[#B0B0B0] mb-4">No profiles created yet</p>
              <button
                onClick={handleCreateNew}
                className="bg-[#18cb96] hover:bg-[#20e5a7] text-white px-6 py-3 rounded-lg transition-colors font-medium"
              >
                Create Your First Profile
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1E1E1E] rounded-xl border border-[#2A2A2A] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#2A2A2A]">
              <h2 className="text-2xl font-semibold text-white">
                {isCreating ? 'Create New Profile' : 'Edit Profile'}
              </h2>
            </div>
            
            <div className="p-6">
              {!showPreview ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-[#B0B0B0] text-sm font-medium mb-2">
                      Profile Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-4 py-3 text-white focus:border-[#18cb96] focus:outline-none focus:ring-1 focus:ring-[#18cb96] transition-colors"
                      placeholder="Enter profile title..."
                    />
                  </div>

                  <div>
                    <label className="block text-[#B0B0B0] text-sm font-medium mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-4 py-3 text-white focus:border-[#18cb96] focus:outline-none focus:ring-1 focus:ring-[#18cb96] transition-colors"
                      placeholder="Brief description of this profile..."
                    />
                  </div>

                  <div>
                    <label className="block text-[#B0B0B0] text-sm font-medium mb-2">
                      Section 1 - What AI should return
                    </label>
                    <textarea
                      value={formData.section1}
                      onChange={(e) => setFormData(prev => ({ ...prev, section1: e.target.value }))}
                      rows={4}
                      className="w-full bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-4 py-3 text-white focus:border-[#18cb96] focus:outline-none focus:ring-1 focus:ring-[#18cb96] transition-colors"
                      placeholder="Describe what the AI should return..."
                    />
                  </div>

                  <div>
                    <label className="block text-[#B0B0B0] text-sm font-medium mb-2">
                      Section 2 - Rules
                    </label>
                    <textarea
                      value={formData.section2}
                      onChange={(e) => setFormData(prev => ({ ...prev, section2: e.target.value }))}
                      rows={4}
                      className="w-full bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-4 py-3 text-white focus:border-[#18cb96] focus:outline-none focus:ring-1 focus:ring-[#18cb96] transition-colors"
                      placeholder="Define rules and constraints..."
                    />
                  </div>

                  <div>
                    <label className="block text-[#B0B0B0] text-sm font-medium mb-2">
                      Section 3 - Other Instructions
                    </label>
                    <textarea
                      value={formData.section3}
                      onChange={(e) => setFormData(prev => ({ ...prev, section3: e.target.value }))}
                      rows={4}
                      className="w-full bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg px-4 py-3 text-white focus:border-[#18cb96] focus:outline-none focus:ring-1 focus:ring-[#18cb96] transition-colors"
                      placeholder="Additional instructions..."
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-white font-medium mb-4">Full Prompt Preview</h3>
                  <div className="bg-[#2A2A2A] rounded-lg p-4">
                    <pre className="text-[#B0B0B0] text-sm whitespace-pre-wrap font-mono">
                      {getFullPrompt()}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#2A2A2A] flex justify-between">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="border border-[#2A2A2A] hover:border-[#18cb96] text-[#B0B0B0] hover:text-[#18cb96] px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Eye size={16} />
                {showPreview ? 'Edit' : 'Preview'}
              </button>
              
              <div className="flex gap-3">
                <button
                  onClick={handleCloseModal}
                  className="border border-[#2A2A2A] hover:border-[#B0B0B0] text-[#B0B0B0] hover:text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <X size={16} />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!formData.title || !formData.section1 || saving}
                  className="bg-[#18cb96] hover:bg-[#20e5a7] disabled:bg-[#2A2A2A] disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}