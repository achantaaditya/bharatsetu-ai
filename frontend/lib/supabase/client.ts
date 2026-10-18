/**
 * BharatSetu AI - Supabase Browser Client
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 */

import { createBrowserClient } from "@supabase/ssr";
import { Database } from "./schema";

function getClientConfig() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_ai_SUPABASE_URL;

  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_ai_SUPABASE_ANON_KEY;

  return { supabaseUrl, supabaseAnonKey };
}

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabaseAnonKey } = getClientConfig();
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith("http") &&
    !supabaseUrl.includes("placeholder")
  );
}

export function createClient() {
  const { supabaseUrl, supabaseAnonKey } = getClientConfig();
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createBrowserClient<Database>(supabaseUrl!, supabaseAnonKey!);
}

let browserClientInstance: ReturnType<typeof createClient> | undefined = undefined;

export function getBrowserClient() {
  if (typeof window === "undefined") {
    return null;
  }
  if (browserClientInstance === undefined) {
    browserClientInstance = createClient();
  }
  return browserClientInstance;
}
