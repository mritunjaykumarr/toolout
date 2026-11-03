import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/ai-humanizer",
    "Free AI Text Humanizer & Writing Assistant Online | ToolOut",
    "Humanize AI-generated text into clear, natural prose. Analyze writing patterns, check documents page-by-page, and improve flow with 100% private in-browser analysis."
  ),
  keywords: [
    "ai humanizer",
    "humanize ai text",
    "ai text converter",
    "natural text rewriter",
    "ai writing assistant",
    "improve ai writing",
    "free ai humanizer",
    "toolout ai humanizer",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/ai-humanizer#software",
      "name": "ToolOut AI Text Humanizer & Writing Assistant",
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description":
        "Improve readability and flow of drafts into natural, engaging human-written prose with customizable writing levels.",
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "AI Text Humanizer", "item": "https://www.toolout.online/tools/ai-humanizer" },
      ],
    },
  ],
};

export default function AiHumanizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
      <section className="safe-container py-12 text-zinc-300" aria-label="AI Humanizer Guide and FAQ">
        <div className="max-w-4xl mx-auto space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-white">How the AI Text Humanizer Works</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              ToolOut&apos;s AI Humanizer analyzes machine-generated text for repetitive syntactic rhythms, unnatural sentence lengths, and stereotypical transitions. It offers adjustable rewriting modes to introduce natural vocabulary variation, smoother transitions, and human conversational cadences.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-sm">1. Paste or Upload</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Paste your written text or upload DOCX and PDF documents to review writing patterns page by page.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-sm">2. Choose Intensity</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Select your preferred rewriting variation from light polish to heavy structural restructuring.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-sm">3. Review &amp; Export</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Inspect rewritten sections, compare side-by-side estimates, and copy your polished draft.
              </p>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-8">
            <h2 className="text-xl font-semibold text-white">Frequently Asked Questions</h2>
            <div className="mt-4 space-y-4">
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Does this tool guarantee passing all third-party AI detectors?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  No. AI detection tools rely on heuristic probability scores and frequently generate false positives and false negatives. ToolOut focuses on improving prose quality, natural variation, and syntactic readability rather than guaranteeing a specific score.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Are my uploaded documents stored on ToolOut servers?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Uploaded files are parsed only for your active session to extract text for analysis. ToolOut does not sell, retain, or train AI models on user submissions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

