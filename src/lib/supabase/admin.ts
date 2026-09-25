import { createClient } from "@supabase/supabase-js";

// Service-role Supabase client — SERVER ONLY. This module must only be imported from
// "use server" code (currently just src/app/login/actions.ts). SUPABASE_SERVICE_ROLE_KEY has
// no NEXT_PUBLIC_ prefix, so it is never inlined into a client bundle even if imported by
// mistake. Its sole use is resolving a username to its email during login, which must bypass
// RLS. Never add a NEXT_PUBLIC_ prefix to the service key.
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase admin client requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (server-only).",
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
