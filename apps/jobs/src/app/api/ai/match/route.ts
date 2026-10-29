import { NextRequest, NextResponse } from "next/server";
import { evaluateJobMatch } from "@/lib/ai/matcher";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const candidateSkills = Array.isArray(body.candidateSkills) ? body.candidateSkills : [];
    const jobSkills = Array.isArray(body.jobSkills) ? body.jobSkills : [];
    const jobTitle = String(body.jobTitle || "");
    const jobDescription = String(body.jobDescription || "");

    const match = await evaluateJobMatch({
      candidateSkills,
      jobTitle,
      jobSkills,
      jobDescription,
    });

    return NextResponse.json(match);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("[API AI Match] Error:", errorMsg);
    return NextResponse.json(
      { error: "Could not evaluate role alignment." },
      { status: 500 }
    );
  }
}

