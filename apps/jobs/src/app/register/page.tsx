import { Suspense } from "react";
import { Metadata } from "next";
import { Container, Card } from "@/components/ui";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account | Candidate & Employer Registration",
  description: "Register for ToolOut Jobs to apply to opportunities or publish listings.",
};

function RegisterLoadingFallback() {
  return (
    <Card className="p-8 shadow-xl animate-pulse space-y-6">
      <div className="flex flex-col items-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-4 w-64 bg-slate-100 dark:bg-slate-800/60 rounded" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl" />
        <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl" />
      </div>
      <div className="space-y-4">
        <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg" />
        <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg" />
        <div className="h-10 bg-blue-600/30 rounded-lg" />
      </div>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="py-12 md:py-20 flex items-center justify-center">
      <Container size="sm">
        <Suspense fallback={<RegisterLoadingFallback />}>
          <RegisterForm />
        </Suspense>
      </Container>
    </div>
  );
}
