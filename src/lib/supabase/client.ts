import { createBrowserClient } from "@supabase/ssr";

// Browser Supabase client (auth + database). Uses the public publishable key only —
// safe to ship to the browser. Singleton so we don't spin up a new client per render,
// mirroring the getApps() guard in src/lib/firebase.ts.
let client: ReturnType<typeof createBrowserClient> | undefined;

export function getSupabaseBrowserClient() {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
  }
  return client;
}
