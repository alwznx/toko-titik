import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export function isSupabaseConfigured() {
  if (!supabaseUrl) {
    return false;
  } else if (!supabaseAnonKey) {
    return false;
  } else if (supabaseUrl.includes('placeholder') || supabaseUrl.length < 10) {
    return false;
  } else {
    return true;
  }
}

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createClient(
      'https://placeholder-toko-titik.supabase.co',
      'placeholder-anon-key'
    );
