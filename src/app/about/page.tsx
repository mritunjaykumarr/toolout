import { pageMetadata, SITE_ORIGIN } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import JsonLdScript from "@/components/JsonLdScript";

export const metadata: Metadata = {
  ...pageMetadata(
    "/about",
    "About ToolOut — Privacy-First Tools for Everyday Work",
    "Meet ToolOut, a free collection of 33 tools for documents, govt exam photos, resumes, UPI QRs, and code, built by Mritunjay Kumar in India."
  ),
};

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${SITE_ORIGIN}/about#page`,
      url: `${SITE_ORIGIN}/about`,
      name: "About ToolOut — Privacy-First Tools for Everyday Work",
      isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      about: { "@id": `${SITE_ORIGIN}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_ORIGIN}/about#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
        { "@type": "ListItem", position: 2, name: "About", item: `${SITE_ORIGIN}/about` },
      ],
    },
  ],
};

export default function AboutPage() {
  return (
    <>
      <JsonLdScript data={aboutJsonLd} />
      <article className="info-page safe-container">
        <Link href="/">← Back to tools</Link>
        <span className="label-kicker">OUR STORY</span>
        <h1>
          Small tools.
          <br />
          More room for real work.
        </h1>
        <p className="info-intro">
          ToolOut is built by{" "}
          <a href="https://mritify.online" target="_blank" rel="noopener noreferrer">
            Mritunjay Kumar
          </a>{" "}
          in India, for the everyday tasks that shouldn’t need a complicated app.
        </p>
        <section>
          <h2>One useful place to start</h2>
          <p>
            A smaller image for a government exam application. A clean single-column resume. A PDF
            that needs a quick edit or Aadhaar pages merged under 200 KB. ToolOut brings these 33
            jobs together across documents, career workflows, business billing, and developer
            utilities.
          </p>
        </section>
        <section>
          <h2>Simple, with room to explore</h2>
          <p>
            You can search by task from the top bar, switch categories inside the homepage toolbox,
            or save favorite tools in your browser for one-click access next time.
          </p>
        </section>
        <section>
          <h2>Clear about what happens to your data</h2>
          <p>
            Most tools run locally on your device using browser Canvas, Web Crypto, and WebAssembly.
            Features such as AI assistance, domain RDAP/DNS lookups, hosted quizzes, short links, and
            Gmail bulk sending rely on server endpoints. We explain that distinction on each tool
            and in the <Link href="/privacy">privacy policy</Link> so you never have to guess.
          </p>
        </section>
        <section>
          <h2>Help shape what comes next</h2>
          <p>
            If a tool feels confusing, doesn’t work on your device, or could save you another step,{" "}
            <Link href="/contact">send feedback</Link>. Include the tool name and what you were
            trying to achieve. Useful feedback helps decide what gets improved next.
          </p>
        </section>
        <Link href="/#tool-directory" className="primary-action">
          Explore the toolbox →
        </Link>
      </article>
    </>
  );
}
