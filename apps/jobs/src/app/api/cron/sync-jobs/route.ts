import { NextRequest, NextResponse } from "next/server";
import { syncAggregatedJobs } from "@/lib/jobs/repository";

export const dynamic = "force-dynamic";

/**
 * Scheduled Cron / Webhook Endpoint for Phase 10 External Job Ingestion.
 * Fetches latest external listings from authorized providers (Arbeitnow, RemoteOK, Remotive),
 * deduplicates entries, and updates the jobs directory.
 *
 * Can be protected with CRON_SECRET or run on an hourly schedule via Vercel Cron.
 */
export async function GET(req: NextRequest) {
  // Optional cron authorization
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized cron trigger." }, { status: 401 });
  }

  const startTime = Date.now();

  try {
    const result = await syncAggregatedJobs();
    const durationMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      durationMs,
      importedCount: result.totalFetched,
      activeDirectoryTotal: result.totalJobs,
      providers: ["CorporateMnc", "Arbeitnow", "RemoteOK", "Remotive"],
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("[CronSync] Job feed sync failed:", errorMsg);
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: 500 }
    );
  }
}

