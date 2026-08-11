import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Get env values
const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Also check custom stored values for dynamic runtime configuration testing
const storedUrl = typeof localStorage !== 'undefined' ? localStorage.getItem('CUSTOM_SUPABASE_URL') || '' : '';
const storedKey = typeof localStorage !== 'undefined' ? localStorage.getItem('CUSTOM_SUPABASE_KEY') || '' : '';

export const supabaseUrl = storedUrl || envUrl;
export const supabaseAnonKey = storedKey || envKey;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.startsWith('https://') && 
  supabaseUrl.includes('.supabase.co')
);

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.error('Erro ao inicializar Supabase:', err);
    client = null;
  }
}

export const supabase = client;

export function updateCustomSupabaseCredentials(url: string, key: string) {
  if (url && key) {
    localStorage.setItem('CUSTOM_SUPABASE_URL', url.trim());
    localStorage.setItem('CUSTOM_SUPABASE_KEY', key.trim());
  } else {
    localStorage.removeItem('CUSTOM_SUPABASE_URL');
    localStorage.removeItem('CUSTOM_SUPABASE_KEY');
  }
  window.location.reload();
}
