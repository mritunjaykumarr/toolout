import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { COMING_SOON } from "@/lib/siteStatus";

/**
 * Session refresh layer for Next.js App Router.
 * In Next 16 the middleware convention is `proxy` (Node.js runtime by default).
 *
 * This keeps Supabase auth cookies refreshed so an authenticated user's session
 * does not expire or desync between the browser client and server-side components.
 * Writes updated tokens to both the incoming request headers and outgoing response cookies.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname === "/api" || pathname.startsWith("/api/");
  if (COMING_SOON) {
    if (isApi) {
      return NextResponse.json({ error: "ToolOut Jobs is not open yet." }, { status: 503 });
    }
    return NextResponse.rewrite(new URL("/coming-soon", request.url));
  }
  if (isApi) return NextResponse.next();

  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  // Unauthenticated requests with no Supabase auth token cookie skip network calls
  const cookies = request.cookies.getAll();
  const hasAuthCookie = cookies.some(
    (c) => c.name.startsWith("sb-") && c.name.includes("auth-token")
  );
  if (!hasAuthCookie) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
        if (headers) {
          Object.entries(headers).forEach(([name, value]) =>
            response.headers.set(name, value)
          );
        }
      },
    },
  });

  // Refreshes the session if needed before any Server Component runs
  await supabase.auth.getUser();

  // Ensure authenticated responses are never cached by public caches/CDNs
  response.headers.set("Cache-Control", "private, no-store");

  return response;
}

export const config = {
  matcher: [
    // Run on all routes except static assets, internal Next.js paths, and favicon
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
