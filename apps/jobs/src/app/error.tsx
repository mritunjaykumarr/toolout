"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Container, Button } from "@/components/ui";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error("[ToolOut Jobs Error]", error);
  }, [error]);

  return (
    <div className="py-24 flex items-center justify-center">
      <Container size="sm">
        <div className="text-center space-y-4">
          <div className="inline-flex p-4 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 mb-2">
            <AlertTriangle className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Application Encountered an Error
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            We encountered an unexpected issue while loading this page. You can try refreshing
            or navigating back to the jobs catalog.
          </p>
          <div className="pt-4 flex items-center justify-center gap-3">
            <Button onClick={() => reset()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
            <Button variant="outline" onClick={() => router.push("/")}>
              Go to Home
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
