import Link from "next/link";

export default function NotFound() {
  return <div className="safe-container py-20">
    <h1 className="text-3xl font-semibold">Page not found</h1>
    <p className="mt-4">This address does not point to an available ToolOut page.</p>
    <Link className="mt-6 inline-block underline" href="/tools">Browse available tools</Link>
  </div>;
}
