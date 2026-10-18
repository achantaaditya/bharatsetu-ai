/**
 * BharatSetu AI - Supabase Server Client & Service Role Client
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 */

import { createServerClient as createSSRServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { Database } from "./schema";

export function getServerSupabaseConfig() {
  const supabaseUrl =
    process.env.ai_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_ai_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL;

  const supabaseAnonKey =
    process.env.ai_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_ai_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;

  const supabaseServiceRoleKey =
    process.env.ai_SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  return { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey };
}

export function isServerSupabaseConfigured(): boolean {
  const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey } = getServerSupabaseConfig();
  return Boolean(
    supabaseUrl &&
    (supabaseAnonKey || supabaseServiceRoleKey) &&
    supabaseUrl.startsWith("http") &&
    !supabaseUrl.includes("placeholder")
  );
}

/**
 * Creates a server client with user cookie session awareness.
 * Used in Server Components and Route Handlers when acting on behalf of an authenticated user.
 */
export async function createServerClient() {
  const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey } = getServerSupabaseConfig();
  if (!isServerSupabaseConfigured()) {
    return null;
  }

  const cookieStore = cookies();

  return createSSRServerClient<Database>(
    supabaseUrl!,
    supabaseAnonKey || supabaseServiceRoleKey!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Can happen in Server Components where headers cannot be mutated
          }
        }
      }
    }
  );
}

/**
 * Creates an admin client using the Service Role Key.
 * Bypasses RLS for system operations (audit logging, priority calculation, OTP record management).
 */
export function createAdminClient() {
  const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey } = getServerSupabaseConfig();
  if (!isServerSupabaseConfigured()) {
    return null;
  }

  const isValidServiceRole = Boolean(
    supabaseServiceRoleKey &&
    supabaseServiceRoleKey !== "[SENSITIVE]" &&
    supabaseServiceRoleKey.length > 20
  );

  const key = isValidServiceRole ? supabaseServiceRoleKey : supabaseAnonKey;
  if (!key || key === "[SENSITIVE]") return null;

  return createSupabaseClient<any>(supabaseUrl!, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}
