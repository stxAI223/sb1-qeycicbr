import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface DatabaseProfile {
  id: number;
  created_at: string;
  title: string;
  description: string;
  section1: string;
  section2: string;
  section3: string;
  is_selected: boolean;
  updated_at: string;
}

// Helper function to convert database profile to app profile
export function convertDatabaseProfile(dbProfile: DatabaseProfile) {
  return {
    id: dbProfile.id.toString(),
    title: dbProfile.title,
    description: dbProfile.description,
    section1: dbProfile.section1,
    section2: dbProfile.section2,
    section3: dbProfile.section3,
    createdAt: new Date(dbProfile.created_at),
    isSelected: dbProfile.is_selected
  };
}