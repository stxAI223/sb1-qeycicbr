import React, { useState, useCallback } from 'react';
import { Upload, Play, Zap, Download, CheckCircle } from 'lucide-react';
import type { UploadedFile, Profile } from '../types';

interface HomeProps {
  profiles: Profile[];
  loading?: boolean;
  error?: string | null;
}

export function Home({ profiles, loading, error }: HomeProps) {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const selectedProfile = profiles.find(p => p.isSelected);
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const handleFileUpload = useCallback((file: File) => {
    if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
      // Simulate CSV parsing
      const preview = [
        { name: 'John Doe', email: 'john@example.com', role: 'Developer' },
        { name: 'Jane Smith', email: 'jane@example.com', role: 'Designer' },
        { name: 'Bob Johnson', email: 'bob@example.com', role: 'Manager' },
      ];
      setUploadedFile({ file, preview });
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const simulateRun = useCallback((isFullRun: boolean) => {
    setIsRunning(true);
    setProgress(0);
    setIsComplete(false);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          setIsComplete(true);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">AI Batch Processing</h1>
        <p className="text-gray-400">Upload your CSV and process data with AI-powered prompts</p>
      </div>

      {/* Upload CSV Card */}
      <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Upload size={20} />
          Upload CSV File
        </h2>
        
        <div 
          className="border-2 border-dashed border-[#18cb96] rounded-xl p-8 text-center hover:border-[#20e5a7] transition-colors duration-200"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <Upload className="mx-auto mb-4 text-[#18cb96]" size={48} />
          <p className="text-white mb-2">Drag & drop your CSV file here</p>
          <p className="text-gray-400 text-sm">or click to browse</p>
          <input 
            type="file" 
            accept=".csv"
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            className="hidden"
          />
        </div>

        {uploadedFile && (
          <div className="mt-4">
            <h3 className="text-white font-medium mb-2">Preview ({uploadedFile.file.name})</h3>
            <div className="overflow-x-auto rounded-lg border border-[#2A2A2A]">
              <table className="w-full">
                <thead className="bg-[#2A2A2A]">
                  <tr>
                    {Object.keys(uploadedFile.preview[0] || {}).map(key => (
                      <th key={key} className="text-left p-3 text-white text-sm font-medium">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {uploadedFile.preview.map((row, index) => (
                    <tr key={index} className={`${index % 2 === 0 ? 'bg-[#1A1A1A]' : 'bg-[#1E1E1E]'}`}>
                      {Object.values(row).map((value, i) => (
                        <td key={i} className="p-3 text-gray-300 text-sm">{value as string}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Choose Profile Card */}
      <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-4">Choose Profile</h2>
        
        {loading ? (
          <div className="w-full bg-[#2A2A2A] rounded-lg px-4 py-3 text-gray-400">
            Loading profiles...
          </div>
        ) : error ? (
          <div className="w-full bg-red-900/20 border border-red-500/50 rounded-lg px-4 py-3 text-red-400">
            Error: {error}
          </div>
        ) : (
          <div className="w-full bg-[#2A2A2A] rounded-lg px-4 py-3 text-white">
            {selectedProfile ? (
              <div>
                <span className="text-[#18cb96]">Selected: </span>
                {selectedProfile.title}
              </div>
            ) : (
              <span className="text-gray-400">No profile selected</span>
            )}
          </div>
        )}
        
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('switchTab', { detail: 'profiles' }))}
          className="mt-3 text-[#18cb96] hover:text-[#20e5a7] text-sm underline transition-colors"
        >
          Manage Profiles
        </button>
      </div>

      {/* Run Options Card */}
      <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
        <h2 className="text-xl font-semibold text-white mb-4">Run Options</h2>
        <div className="flex gap-4">
          <button 
            onClick={() => simulateRun(false)}
            disabled={!uploadedFile || !selectedProfile || isRunning || loading}
            className="flex-1 bg-[#18cb96] hover:bg-[#20e5a7] disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <Play size={20} />
            Test Batch
          </button>
          <button 
            onClick={() => simulateRun(true)}
            disabled={!uploadedFile || !selectedProfile || isRunning || loading}
            className="flex-1 border-2 border-[#18cb96] hover:border-[#20e5a7] hover:bg-[#18cb96] hover:bg-opacity-10 disabled:border-gray-600 disabled:cursor-not-allowed text-[#18cb96] hover:text-[#20e5a7] font-medium py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Zap size={20} />
            Full Run
          </button>
        </div>
      </div>

      {/* Results/Progress Card */}
      {(isRunning || isComplete) && (
        <div className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] shadow-lg">
          <h2 className="text-xl font-semibold text-white mb-4">
            {isRunning ? 'Processing...' : 'Results'}
          </h2>
          
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400">Progress</span>
              <span className="text-white font-medium">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-[#2A2A2A] rounded-full h-2">
              <div 
                className="bg-[#18cb96] h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {isComplete && (
            <div className="flex items-center gap-2">
              <CheckCircle className="text-[#18cb96]" size={20} />
              <span className="text-white">Processing complete!</span>
              <button className="ml-auto bg-[#18cb96] hover:bg-[#20e5a7] text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                <Download size={16} />
                Download CSV
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}