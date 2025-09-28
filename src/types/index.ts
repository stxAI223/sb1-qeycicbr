export interface Profile {
  id: string; // Will be converted from bigint to string
  title: string;
  section1: string; // What AI should return
  section2: string; // Rules
  section3: string; // Other Instructions
  description: string;
  createdAt: Date;
  isSelected?: boolean;
}

export interface UploadedFile {
  file: File;
  preview: Array<Record<string, any>>;
}

export interface Settings {
  autoSave: boolean;
  notifications: boolean;
  darkMode: boolean;
  apiTimeout: number;
  apiKey: string;
}

export interface Plan {
  name: string;
  type: 'Free' | 'Pro' | 'Enterprise';
  features: string[];
  price: string;
}

export type TabType = 'home' | 'profiles' | 'settings';