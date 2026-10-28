import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client (auth + database).
 * Reuses the existing ToolOut Supabase project.
 * Uses public publishable key only — safe to ship to client browser.
 * Singleton pattern prevents redundant instances across renders.
 */
let client: ReturnType<typeof createBrowserClient> | undefined;

export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[ToolOut Jobs] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Running in disconnected/mock mode."
      );
    }
    return null;
  }

  if (!client) {
    client = createBrowserClient(url, key);
  }
  return client;
}
