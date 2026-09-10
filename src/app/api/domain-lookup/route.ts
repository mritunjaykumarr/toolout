import { NextResponse } from "next/server";
import { lookupDomain, DomainLookupError } from "@/lib/domainLookupCore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain } = body;

    if (!domain) {
      return NextResponse.json(
        { error: "Domain parameter is required." },
        { status: 400 }
      );
    }

    const data = await lookupDomain(domain);
    return NextResponse.json(data);
  } catch (error: any) {
    if (error instanceof DomainLookupError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { error: error.message || "Failed to lookup domain." },
      { status: 500 }
    );
  }
}
