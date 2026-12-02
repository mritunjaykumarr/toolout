import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Clock, Compass } from "lucide-react";
import { getEnrichedBlogPosts } from "@/lib/blog-posts";
import { pageMetadata, SITE_ORIGIN } from "@/lib/seo";
import JsonLdScript from "@/components/JsonLdScript";

export const metadata: Metadata = pageMetadata(
  "/blog",
  "ToolOut Guides — Practical PDF, Exam, UPI & Dev Playbooks",
  "Step-by-step guides for Indian exam photo resizing, 100–200 KB PDF compression, ATS resumes, UPI QR billing, and safe browser utilities."
);

export default function BlogIndexPage() {
  const posts = getEnrichedBlogPosts();

  const blogIndexJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_ORIGIN}/blog#page`,
        url: `${SITE_ORIGIN}/blog`,
        name: "ToolOut Guides & Practical Playbooks",
        description:
          "Step-by-step tutorials on Indian exam portal sizes, compact document PDFs, ATS resume formatting, UPI QR codes, and client-side developer workflows.",
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        mainEntity: { "@id": `${SITE_ORIGIN}/blog#list` },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_ORIGIN}/blog#list`,
        numberOfItems: posts.length,
        itemListElement: posts.map((post, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_ORIGIN}/blog/${post.slug}`,
          name: post.title,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_ORIGIN}/blog#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_ORIGIN}/blog` },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLdScript data={blogIndexJsonLd} />
      <section className="safe-container py-10 sm:py-14 max-w-5xl mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-text-3 mb-8"
        >
          <Link href="/" className="hover:text-text underline underline-offset-4">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-text">Guides</span>
        </nav>

        <header className="space-y-4 pb-8 mb-10 border-b border-border-soft">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-accent-soft text-accent border border-border-soft">
            <BookOpen size={13} />
            <span>Practical Guides · {posts.length} Playbooks</span>
          </div>

          <h1
            className="text-3xl sm:text-5xl font-normal tracking-tight text-text leading-[1.12]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Practical guides for everyday workflows
          </h1>

          <p className="text-sm sm:text-base text-text-2 max-w-2xl leading-relaxed">
            Clear, no-fluff instructions for government exam image limits, compact A4 PDFs,
            single-column ATS resumes, UPI standee QRs, and browser-based developer utilities.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent text-accent-text-on px-4 py-2 text-xs font-semibold border border-border shadow-[var(--shadow-hard-sm)] transition-transform hover:-translate-y-0.5"
            >
              <Compass size={14} /> Browse All 33 Tools
            </Link>
            <Link
              href="/tools/exam-photo-resizer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface text-text px-3.5 py-2 text-xs font-semibold border border-border-soft hover:border-border transition-colors"
            >
              Exam Photo Resizer
            </Link>
            <Link
              href="/tools/doc-to-pdf"
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface text-text px-3.5 py-2 text-xs font-semibold border border-border-soft hover:border-border transition-colors"
            >
              Doc to 200KB PDF
            </Link>
            <Link
              href="/tools/upi-qr-generator"
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface text-text px-3.5 py-2 text-xs font-semibold border border-border-soft hover:border-border transition-colors"
            >
              UPI QR Generator
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group min-w-0 rounded-2xl border-2 border-border bg-surface p-6 flex flex-col justify-between gap-4 shadow-[var(--shadow-hard-card)] transition-transform hover:-translate-y-0.5"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-text-3">
                  <span className="px-2.5 py-0.5 rounded-md bg-accent-soft text-accent font-semibold border border-border-soft">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> {post.readTime}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-text leading-snug break-words">
                  <Link
                    href={`/blog/${post.slug}`}
                    prefetch={false}
                    className="group-hover:text-accent transition-colors"
                  >
                    {post.title}
                  </Link>
                </h2>

                <p className="text-sm text-text-2 leading-relaxed break-words">
                  {post.description}
                </p>
              </div>

              <div className="pt-4 border-t border-border-soft flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={post.relatedTool.href}
                  prefetch={false}
                  className="text-xs font-medium text-text-3 hover:text-text truncate max-w-[220px]"
                >
                  Tool: {post.relatedTool.name}
                </Link>
                <Link
                  href={`/blog/${post.slug}`}
                  prefetch={false}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline underline-offset-4 shrink-0"
                >
                  Read guide <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
