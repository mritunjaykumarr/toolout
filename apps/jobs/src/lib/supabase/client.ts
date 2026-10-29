import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client (auth + database).
 * Reuses the existing ToolOut Supabase project.
 * Uses public publishable / anon key only — safe to ship to client browser.
 * Supports both NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_SUPABASE_ANON_KEY.
 * Singleton pattern prevents redundant instances across renders.
 */
let client: ReturnType<typeof createBrowserClient> | undefined;

export function getSupabaseBrowserClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL;

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[ToolOut Jobs] Missing Supabase URL or Anon/Publishable key. Running in disconnected/mock mode."
      );
    }
    return null;
  }

  if (!client) {
    client = createBrowserClient(url, key);
  }
  return client;
}
