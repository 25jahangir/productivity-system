import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Browser-safe credentials: Supabase publishable key + Row Level Security.
export const SUPABASE_URL = 'https://pavbepeegpxqlmyhzewn.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_hFFcbLMTBlqCrw2FWi7onw_8gS6Hqva';
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
