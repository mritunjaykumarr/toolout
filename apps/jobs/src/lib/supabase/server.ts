import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Server Supabase client for Route Handlers / Server Actions / Server Components.
 * Reuses the existing ToolOut Supabase project.
 * Next.js 15/16 async cookies() handler compliant.
 */
export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component render — safe to swallow.
        }
      },
    },
  });
}

// Re-export convenience alias
export const createServerClient_custom = createSupabaseServerClient;
export { createSupabaseServerClient as createServerClient };
