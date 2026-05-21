import { createClient } from '@supabase/supabase-js';

export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) throw new Error('Supabase environment variables are not set.');

  // Service role key bypasses RLS — only used server-side, never exposed to the browser
  return createClient(url, key, {
    auth: { persistSession: false },
  });
}
