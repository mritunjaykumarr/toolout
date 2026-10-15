import { NextResponse } from "next/server";
import { lookupDomain, DomainLookupError } from "@/lib/domainLookupCore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const domain = body && typeof body === "object" ? body.domain : undefined;

    if (!domain) {
      return NextResponse.json(
        { error: "Domain parameter is required." },
        { status: 400 }
      );
    }

    const data = await lookupDomain(domain);
    return NextResponse.json(data);
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Send a valid JSON request body." }, { status: 400 });
    }
    if (error instanceof DomainLookupError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { error: "Domain lookup is temporarily unavailable. Please try again." },
      { status: 500 }
    );
  }
}
