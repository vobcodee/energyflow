import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("your_supabase")) {
  console.warn("Supabase environment variables are missing or invalid. Check your .env.local file.");
}

export const supabase = (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes("your_supabase"))
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null as any;
