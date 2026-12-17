import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "ToolOut Jobs — Coming soon" },
  description: "ToolOut Jobs is being built and is not open yet.",
};

export default function ComingSoonPage() {
  return (
    <section className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg text-center space-y-6">
        <p className="text-lg font-bold tracking-tight">
          Tool<span className="text-[var(--accent)]">Out</span> Jobs
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Coming soon</h1>
        <p className="text-base sm:text-lg leading-relaxed text-[var(--text-muted)]">
          We are still building ToolOut Jobs. There are no job listings here yet, and we are not
          taking applications or sign-ups.
        </p>
        <p className="text-base leading-relaxed text-[var(--text-muted)]">
          Getting ready to apply somewhere else? Our free resume tools are open now.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <a
            href="https://www.toolout.online/tools/resume-builder"
            className="inline-flex justify-center rounded-lg bg-[#1c5fd6] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1547b0]"
          >
            Build a resume
          </a>
          <a
            href="https://www.toolout.online/tools/ats-checker"
            className="inline-flex justify-center rounded-lg border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold"
          >
            Check your resume
          </a>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Already made an account? Email{" "}
          <a className="underline underline-offset-4" href="mailto:support@toolout.online">
            support@toolout.online
          </a>{" "}
          with any question about your data.
        </p>
      </div>
    </section>
  );
}
