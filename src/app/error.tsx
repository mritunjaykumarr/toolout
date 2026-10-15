"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <div className="safe-container py-20" role="alert">
    <h1 className="text-3xl font-semibold">This workspace could not load</h1>
    <p className="mt-4">Try again. If the problem continues, use another tool or contact us.</p>
    <button className="mt-6 rounded-lg border px-4 py-2" onClick={retry}>Try again</button>
    <Link className="ml-4 underline" href="/contact">Contact ToolOut</Link>
  </div>;
}
