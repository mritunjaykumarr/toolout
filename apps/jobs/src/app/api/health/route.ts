import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Health check endpoint for uptime monitors, load balancers, and release gates.
 * Verifies Supabase connection and server environment.
 */
export async function GET() {
  const startTime = Date.now();
  let dbStatus = "disconnected";
  let dbLatencyMs = 0;

  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const dbCheckStart = Date.now();
      const { error } = await supabase.from("user_roles").select("id").limit(1);
      dbLatencyMs = Date.now() - dbCheckStart;
      dbStatus = error ? `degraded: ${error.message}` : "healthy";
    }
  } catch (err: unknown) {
    dbStatus = `error: ${err instanceof Error ? err.message : String(err)}`;
  }

  const isHealthy = dbStatus === "healthy";
  const totalResponseMs = Date.now() - startTime;

  return NextResponse.json(
    {
      status: isHealthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      service: "toolout-jobs",
      environment: process.env.NODE_ENV,
      checks: {
        database: {
          status: dbStatus,
          latencyMs: dbLatencyMs,
        },
      },
      responseTimeMs: totalResponseMs,
    },
    { status: isHealthy ? 200 : 503 }
  );
}

