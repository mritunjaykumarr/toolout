import { Suspense } from "react";
import { Metadata } from "next";
import { Container, Card } from "@/components/ui";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Candidate & Employer Sign In",
  description: "Sign in to access your ToolOut Jobs candidate profile or employer hiring desk.",
};

function AuthLoadingFallback() {
  return (
    <Card className="p-8 shadow-xl animate-pulse space-y-6">
      <div className="flex flex-col items-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-4 w-64 bg-slate-100 dark:bg-slate-800/60 rounded" />
      </div>
      <div className="space-y-4">
        <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg" />
        <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg" />
        <div className="h-10 bg-blue-600/30 rounded-lg" />
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="py-12 md:py-20 flex items-center justify-center">
      <Container size="sm">
        <Suspense fallback={<AuthLoadingFallback />}>
          <LoginForm />
        </Suspense>
      </Container>
    </div>
  );
}
