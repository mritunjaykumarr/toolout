import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/playground",
    "Free Frontend Code Playground — HTML, CSS & JS Sandbox | ToolOut",
    "Live interactive web prototyping canvas. Write and execute HTML5, CSS3, and modern JavaScript with real-time rendered preview in an isolated client sandbox."
  ),
  keywords: [
    "html css js sandbox",
    "online code playground",
    "frontend prototyping tool",
    "live html editor",
    "codepen alternative free",
    "js fiddle free",
    "toolout code playground",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/playground#software",
      "name": "ToolOut Interactive Code Playground & Web Sandbox",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description":
        "In-browser frontend development sandbox executing HTML, CSS, and modern JavaScript in an isolated iframe environment.",
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Code Playground", "item": "https://www.toolout.online/tools/playground" },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How does the in-browser code execution sandbox work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The playground embeds an isolated iframe with restricted sandbox attributes (allow-scripts). Your HTML, CSS styles, and JavaScript scripts are synthesized and rendered in real time without executing arbitrary server-side code.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I test modern CSS features like Flexbox and CSS Grid?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. The preview uses your native browser engine, supporting CSS Grid, Flexbox, CSS Variables (Custom Properties), animations, media queries, and Container Queries.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I import external CSS or JavaScript libraries?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. You can include CDN <link> or <script> tags (such as Tailwind CDN, Bootstrap, FontAwesome, or Lucide icons) directly inside the HTML pane.",
          },
        },
        {
          "@type": "Question",
          "name": "Is my prototype code saved across browser refreshes?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Your code is automatically saved to your browser local storage so you do not lose your work when refreshing the tab or navigating away.",
          },
        },
      ],
    },
  ],
};

export default function PlaygroundLayout({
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
      <section className="safe-container py-12 text-zinc-300" aria-label="Code Playground Guide and Documentation">
        <div className="max-w-4xl mx-auto space-y-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Interactive Frontend Web Prototyping</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Testing UI ideas, validating layout responsiveness, or debugging isolated JavaScript algorithms should not require launching heavy local bundlers like Vite or Webpack. ToolOut&apos;s Code Playground provides an instant, zero-setup scratchpad for frontend experimentation.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Real-Time Hot Rendering</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Changes made to the HTML, CSS, or JavaScript editor panes immediately update the live sandboxed viewport without full page refreshes, providing instant visual feedback.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Isolated Client Sandbox</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Execution is safely scoped inside an HTML5 iframe sandbox. Your host session cookies, local storage tokens, and credentials remain protected from prototype execution.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Zero Dependencies</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Pure standard web technologies (HTML5 DOM, CSS3 specification, and ECMAScript standard) work directly without requiring Node.js installations or npm configuration files.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-[#111113] p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Ideal Engineering Workflows</h3>
            <ul className="list-disc pl-5 space-y-2 text-xs leading-5 text-zinc-400">
              <li><strong>CSS UI Component Sandboxing:</strong> Perfect for fine-tuning complex button hover micro-interactions, modal backdrops, gradient cards, and dropdown animations.</li>
              <li><strong>JavaScript Algorithm Verification:</strong> Test string parsing routines, regular expressions, and array transformation pipelines in a clean console environment.</li>
              <li><strong>Technical Interview Preparation:</strong> Practice coding classic frontend interview problems and DOM manipulation tasks in a distraction-free IDE interface.</li>
            </ul>
          </div>

          <div className="border-t border-zinc-800 pt-8">
            <h2 className="text-xl font-semibold text-white">Frequently Asked Questions</h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">How does the in-browser code execution sandbox work?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  The playground embeds an isolated iframe with restricted sandbox attributes (<code className="text-zinc-300">allow-scripts</code>). Your HTML, CSS styles, and JavaScript scripts are synthesized and rendered in real time without executing arbitrary server-side code.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Can I test modern CSS features like Flexbox and CSS Grid?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Yes. The preview uses your native browser engine, supporting CSS Grid, Flexbox, CSS Variables (Custom Properties), animations, media queries, and Container Queries.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Can I import external CSS or JavaScript libraries?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Yes. You can include CDN <code className="text-zinc-300">&lt;link&gt;</code> or <code className="text-zinc-300">&lt;script&gt;</code> tags (such as Tailwind CDN, Bootstrap, FontAwesome, or Lucide icons) directly inside the HTML pane.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Is my prototype code saved across browser refreshes?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Your code is automatically saved to your browser local storage so you do not lose your work when refreshing the tab or navigating away.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
            <span>Explore related developer workspaces:</span>
            <div className="flex gap-4">
              <Link href="/tools/dev-utils" className="underline hover:text-white">Developer Utilities</Link>
              <Link href="/tools/json-to-ts" className="underline hover:text-white">JSON to TS</Link>
              <Link href="/tools/diff-checker" className="underline hover:text-white">Diff Checker</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
