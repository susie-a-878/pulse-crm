import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** `null` when no Supabase project is configured: the app then runs in local demo mode. */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;

export const isDemoMode = supabase === null;
