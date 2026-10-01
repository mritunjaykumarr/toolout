// Public resolver for /s/<code>. Server component: looks up the destination via the
// resolve_short_link security-definer RPC (granted to anon, so logged-out visitors can follow a
// link) and redirects. A temporary redirect (redirect() issues 307) plus force-dynamic means the
// is_blocked kill switch and any destination change always take effect — nothing is cached hard.
// Unknown or blocked codes render the sibling not-found.tsx.

import { redirect, notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ShortLinkRedirect({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("resolve_short_link", { p_code: code });

  const destination = typeof data === "string" ? data : null;
  if (error || !destination) notFound();

  redirect(destination);
}
