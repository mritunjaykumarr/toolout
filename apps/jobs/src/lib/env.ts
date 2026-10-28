/**
 * Environment configuration and safe validator for ToolOut Jobs.
 * Reuses the existing ToolOut Supabase project.
 */

export interface EnvConfig {
  supabaseUrl: string | undefined;
  supabasePublishableKey: string | undefined;
  appUrl: string;
  isConfigured: boolean;
}

export function getEnvConfig(): EnvConfig {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://jobs.toolout.online";

  const isConfigured = Boolean(
    supabaseUrl &&
    supabasePublishableKey &&
    !supabaseUrl.includes("your-project.supabase.co") &&
    !supabasePublishableKey.includes("your-supabase-publishable-key")
  );

  return {
    supabaseUrl,
    supabasePublishableKey,
    appUrl,
    isConfigured,
  };
}
