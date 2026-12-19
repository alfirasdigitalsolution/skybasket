/**
 * Centralized environment & store configuration.
 * Only public (VITE_*) variables are exposed to the browser.
 * Never place service_role keys or payment secrets here.
 */
export const APP_CONFIG = {
  brandName: 'Sky Basket',
  tagline: 'Fresh Groceries Delivered Fast',
  mode: import.meta.env.VITE_APP_MODE || 'demo',
  currency: import.meta.env.VITE_CURRENCY || 'AED',
  freeDeliveryThreshold: Number(import.meta.env.VITE_FREE_DELIVERY_THRESHOLD) || 100,
  standardDeliveryFee: 12,
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  
};