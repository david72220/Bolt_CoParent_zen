import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Profile = {
  id: string;
  email: string;
  name: string | null;
  language: string;
  is_premium: boolean;
  partner_display_name?: string | null;
  created_at: string;
  updated_at: string;
};

export type Partnership = {
  id: string;
  parent1_id: string;
  parent2_id: string;
  status: 'active' | 'pending' | 'declined';
  created_at: string;
  updated_at: string;
};

export type Invitation = {
  id: string;
  sender_id: string;
  recipient_email: string;
  token: string;
  status: 'pending' | 'accepted' | 'expired';
  expires_at: string;
  created_at: string;
};
