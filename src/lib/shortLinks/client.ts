// Browser-side data layer for the Link Shortener.
//
// Creation goes through the create_short_link security-definer RPC (URL + alias validation,
// reserved-word blocklist, and per-user rate limit run server-side). Listing and deleting a
// user's own links use the browser Supabase client against RLS — a user can only ever touch
// their own rows. Public resolution happens server-side in src/app/s/[code]/page.tsx.
// See supabase/short-links.sql.

import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export interface ShortLinkRow {
  id: string;
  code: string;
  destination: string;
  is_blocked: boolean;
  created_at: string;
}

// Maps the RPC's { error: '<reason>' } codes to friendly, user-facing messages.
const ERROR_MESSAGES: Record<string, string> = {
  auth_required: "Please sign in to create a link.",
  empty_destination: "Enter a URL to shorten.",
  destination_too_long: "That URL is too long (max 2048 characters).",
  invalid_scheme: "Enter a full URL starting with http:// or https://.",
  loop_not_allowed: "You can’t shorten a ToolOut short link.",
  rate_limited: "You’ve created a lot of links in the last hour. Please try again later.",
  invalid_alias:
    "Custom alias must be 3–32 characters using letters, numbers, or hyphens (not starting or ending with a hyphen).",
  reserved_alias: "That alias is reserved. Please pick another.",
  alias_taken: "That alias is already taken. Please pick another.",
  code_generation_failed: "Couldn’t generate a unique link. Please try again.",
};

export function shortLinkErrorMessage(code: string | undefined): string {
  return (code && ERROR_MESSAGES[code]) || "Something went wrong. Please try again.";
}

// Normalizes user input for instant client-side feedback before hitting the RPC. Prepends
// https:// when no scheme is given. Returns null when it is not a usable http(s) URL.
export function normalizeDestination(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function createShortLink(
  destination: string,
  alias?: string,
): Promise<{ code: string; destination: string }> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("create_short_link", {
    p_destination: destination,
    p_alias: alias && alias.trim() ? alias.trim() : null,
  });
  if (error) throw new Error(error.message);
  if (data && typeof data === "object" && "error" in data) {
    throw new Error(shortLinkErrorMessage((data as { error: string }).error));
  }
  return data as { code: string; destination: string };
}

export async function listMyLinks(): Promise<ShortLinkRow[]> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("short_links")
    .select("id, code, destination, is_blocked, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ShortLinkRow[];
}

export async function deleteShortLink(id: string): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("short_links").delete().eq("id", id);
  if (error) throw error;
}
