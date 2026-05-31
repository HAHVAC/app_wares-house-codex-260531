import { createClient } from "@supabase/supabase-js";

const fallbackSupabaseUrl = "https://xngbtowioqwryxphhqep.supabase.co";
const fallbackPublishableKey = "sb_publishable_iIz1mlAqWcv4Rbk3fMQgqA_6P5_Guu2";

export function createSupabaseBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? fallbackSupabaseUrl;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    fallbackPublishableKey;

  if (!supabaseUrl || !supabasePublishableKey) {
    return null;
  }

  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true
    }
  });
}
