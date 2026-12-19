import { createClient } from '@supabase/supabase-js';
import { APP_CONFIG } from '../config/env.js';

/**
 * Determines whether valid Supabase credentials are present in .env
 * and the app is explicitly set to "live" mode.
 */
export const isSupabaseConfigured =
  APP_CONFIG.mode === 'live' &&
  Boolean(APP_CONFIG.supabaseUrl) &&
  Boolean(APP_CONFIG.supabaseAnonKey) &&
  !APP_CONFIG.supabaseUrl.includes('your-project-id');

/**
 * Shared Supabase client instance.
 * Remains null in demo mode so LocalStorage persistence runs cleanly
 * without console errors until Phase 9 backend connection.
 */
export const supabase = isSupabaseConfigured
  ? createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    })
  : null;

/**
 * Returns the active data driver name for status indicators & debugging.
 * @returns {'supabase' | 'local-demo'}
 */
export function getActiveDriver() {
  return isSupabaseConfigured ? 'supabase' : 'local-demo';
}