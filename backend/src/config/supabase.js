import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

let supabaseClient = null;
let supabaseAdminClient = null;

// Public/Anon client for general operations
export const getSupabaseClient = () => {
  if (!supabaseClient && env.SUPABASE_URL && env.SUPABASE_ANON_KEY) {
    supabaseClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
  }
  return supabaseClient;
};

// Admin Service Role client for privileged backend tasks (e.g. storage signed URLs, administrative verification)
export const getSupabaseAdmin = () => {
  if (!supabaseAdminClient) {
    const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY;
    if (env.SUPABASE_URL && key) {
      supabaseAdminClient = createClient(env.SUPABASE_URL, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
  }
  return supabaseAdminClient;
};
