import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PDF_TAB_PAGES: Record<string, string | undefined> = {
  compress: "/tools/pdf-compressor",
  "word-to-pdf": "/tools/word-to-pdf",
  "pdf-to-word": "/tools/pdf-to-word",
};

// Session refresh layer. In Next 16 the `middleware` convention is renamed to `proxy`
// (Node.js runtime by default — do NOT set a `runtime` config here). This keeps Supabase
// auth cookies fresh so a logged-in user's session doesn't silently expire while browsing.
// Anonymous requests write no cookies, so static/CDN caching for logged-out traffic is
// untouched. If Supabase env isn't configured, this is a no-op.
export async function proxy(request: NextRequest) {
  const rawHost = request.headers.get("host")?.split(":")[0]?.toLowerCase();
  if (process.env.NODE_ENV === "production" && rawHost === "toolout.online") {
    const target = new URL(`https://www.toolout.online${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(target, 308);
  }

  // These tabs have their own pages. Send old tab links there so search engines see one address.
  if (request.nextUrl.pathname === "/tools/pdf-suite") {
    const page = PDF_TAB_PAGES[request.nextUrl.searchParams.get("tab") ?? ""];
    if (page) {
      const target = request.nextUrl.clone();
      target.pathname = page;
      target.searchParams.delete("tab");
      return NextResponse.redirect(target, 308);
    }
  }

  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  // Public crawls and anonymous tool visits do not need an auth network request.
  if (!request.cookies.getAll().some(cookie => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"))) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // @supabase/ssr passes cache-control headers alongside auth-cookie writes so the
        // response is never cached with one user's token; forward them onto the response.
        if (headers) {
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
        }
      },
    },
  });

  // Must run before the response is generated so a refreshed token is written back.
  await supabase.auth.getUser();

  // Never share responses to session-bearing requests through a public cache.
  response.headers.set("Cache-Control", "private, no-store");

  return response;
}

export const config = {
  matcher: [
    // Run on everything except API routes, Next internals, and static assets.
    "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|sitemap.xml|robots.txt|ads.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
