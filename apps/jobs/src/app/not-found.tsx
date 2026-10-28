import Link from "next/link";
import { Container, Button } from "@/components/ui";
import { FileQuestion, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="py-24 flex items-center justify-center">
      <Container size="sm">
        <div className="text-center space-y-4">
          <div className="inline-flex p-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 mb-2">
            <FileQuestion className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">
            404 — Page Not Found
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            The job listing, company profile, or portal page you were looking for doesn&apos;t
            exist or has been relocated.
          </p>
          <div className="pt-4 flex items-center justify-center gap-3">
            <Link href="/">
              <Button>
                <Home className="w-4 h-4 mr-2" />
                Return to Homepage
              </Button>
            </Link>
            <Link href="/jobs">
              <Button variant="outline">Browse Jobs</Button>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
