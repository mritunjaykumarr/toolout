import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  BLOG_POSTS,
  getEnrichedBlogPostBySlug,
  getEnrichedBlogPosts,
} from "@/lib/blog-posts";
import { TOOLS } from "@/lib/tools";
import { pageMetadata, SITE_ORIGIN } from "@/lib/seo";
import JsonLdScript from "@/components/JsonLdScript";
import { AdSenseTag } from "@/components/AdSenseScript";

export const dynamicParams = false;

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getEnrichedBlogPostBySlug(slug);
  if (!post) return {};

  const fullTitle =
    post.title.length > 56 ? post.title : `${post.title} | ToolOut`;
  const base = pageMetadata(`/blog/${post.slug}`, fullTitle, post.description);

  return {
    ...base,
    keywords: post.keywords,
    authors: [{ name: post.author.name, url: "https://mritify.online" }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      authors: [post.author.name],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getEnrichedBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const pageUrl = `${SITE_ORIGIN}/blog/${post.slug}`;

  const matchingTools = TOOLS.filter(
    (tool) =>
      tool.path === post.relatedTool.href ||
      post.toolPaths?.includes(tool.path)
  ).slice(0, 3);

  // Take the next guides in order, wrapping around, so every guide is linked equally often.
  const guides = getEnrichedBlogPosts();
  const position = guides.findIndex((entry) => entry.slug === post.slug);
  const otherGuides = [1, 2, 3].map((step) => guides[(position + step) % guides.length]);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${pageUrl}#article`,
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": pageUrl,
        },
        url: pageUrl,
        keywords: post.keywords?.join(", "),
        image: `${SITE_ORIGIN}/og-image.png`,
        author: {
          "@type": "Person",
          name: post.author.name,
          url: "https://mritify.online",
        },
        publisher: {
          "@id": `${SITE_ORIGIN}/#organization`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
          {
            "@type": "ListItem",
            position: 2,
            name: "Guides",
            item: `${SITE_ORIGIN}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <AdSenseTag />
      <JsonLdScript data={articleJsonLd} />
      <article className="safe-container py-10 sm:py-14 max-w-3xl mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-text-3 mb-8"
        >
          <Link href="/" className="hover:text-text underline underline-offset-4">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/blog"
            className="hover:text-text underline underline-offset-4"
          >
            Guides
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-text font-medium">{post.category}</span>
        </nav>

        <header className="space-y-4 pb-8 border-b border-border-soft">
          <div className="flex flex-wrap items-center gap-3 text-xs text-text-3">
            <span className="px-2.5 py-0.5 rounded-md bg-accent-soft text-accent font-semibold border border-border-soft">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock size={12} /> {post.readTime}
            </span>
            <time dateTime={post.publishedAt}>{post.publishedAt}</time>
            {post.updatedAt && (
              <span>
                Updated <time dateTime={post.updatedAt}>{post.updatedAt}</time>
              </span>
            )}
          </div>

          <h1
            className="text-3xl sm:text-5xl font-normal tracking-tight text-text leading-[1.12] break-words"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-text-2 leading-relaxed">
            {post.description}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-text-3">
            <span>By</span>
            <span className="font-semibold text-text">{post.author.name}</span>
            <span aria-hidden="true">·</span>
            <span>{post.author.role}</span>
          </div>
        </header>

        {/* Quick Answer & Key Takeaways (GEO / Snippet Ready) */}
        {(post.quickAnswer || post.keyPoints?.length) && (
          <section
            aria-label="Quick answer summary"
            className="my-8 rounded-2xl border-2 border-border bg-surface p-5 sm:p-6 shadow-[var(--shadow-hard-card)] space-y-4"
          >
            {post.quickAnswer && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                  Quick Answer
                </p>
                <p className="text-sm sm:text-base text-text leading-relaxed">
                  {post.quickAnswer}
                </p>
              </div>
            )}

            {post.keyPoints && post.keyPoints.length > 0 && (
              <div className="pt-3 border-t border-border-soft space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-text-3">
                  Key Checklist
                </p>
                <ul className="space-y-2">
                  {post.keyPoints.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-text-2 leading-relaxed"
                    >
                      <CheckCircle2
                        size={16}
                        className="text-accent shrink-0 mt-0.5"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Primary Recommended Tool Callout */}
        <div className="my-8 rounded-2xl border border-border bg-accent-soft p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
              <Wrench size={13} />
              <span>Recommended Free Workspace</span>
            </div>
            <p className="text-base font-bold text-text">
              {post.relatedTool.name}
            </p>
            <p className="text-xs text-text-2 leading-relaxed">
              Run this workflow free directly in your browser without file uploads or sign-up.
            </p>
          </div>
          <Link
            href={post.relatedTool.href}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent text-accent-text-on px-4 py-2.5 text-xs font-semibold border border-border shadow-[var(--shadow-hard-sm)] transition-transform hover:-translate-y-0.5 shrink-0"
          >
            Open Tool <ArrowRight size={13} />
          </Link>
        </div>

        {/* Guide Body */}
        <div className="space-y-5 text-text-2 text-base leading-7 sm:leading-8">
          {post.content.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

          {post.table && (
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
              <table className="w-full min-w-[640px] text-left text-sm leading-6">
                <caption className="caption-top px-4 py-3 text-left text-xs text-text-3">
                  {post.table.caption}
                </caption>
                <thead className="border-y border-border-soft bg-surface-2 text-text">
                  <tr>
                    {post.table.headers.map((header) => (
                      <th key={header} scope="col" className="px-4 py-2.5 font-semibold">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {post.table.rows.map((row) => (
                    <tr key={row[0]} className="border-b border-border-soft last:border-0 align-top">
                      <th scope="row" className="px-4 py-3 font-semibold text-text">
                        {row[0]}
                      </th>
                      {row.slice(1).map((cell, index) => (
                        <td key={index} className="px-4 py-3">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {post.sections?.map((section) => (
            <section key={section.heading} className="space-y-4 pt-4">
              <h2
                className="text-2xl sm:text-3xl font-normal text-text leading-tight"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.steps && (
                <ol className="list-decimal pl-6 space-y-2">
                  {section.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
            </section>
          ))}

          {post.sources && (
            <section className="space-y-3 pt-4">
              <h2 className="text-base font-bold text-text">Official sources</h2>
              <ul className="list-disc pl-6 space-y-1 text-sm">
                {post.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 break-words"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Matching Tools Cluster */}
        {matchingTools.length > 0 && (
          <section className="mt-10 pt-8 border-t border-border-soft space-y-4">
            <h2 className="text-base font-bold text-text">
              Workspaces mentioned in this guide
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {matchingTools.map((tool) => (
                <Link
                  key={tool.id}
                  href={tool.path}
                  prefetch={false}
                  className="min-w-0 rounded-xl border border-border-soft hover:border-border bg-surface p-4 flex flex-col justify-between gap-2 transition-colors"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-accent">
                      {tool.categoryLabel}
                    </p>
                    <p className="text-sm font-bold text-text leading-snug">
                      {tool.title}
                    </p>
                    <p className="text-xs text-text-3 line-clamp-2">
                      {tool.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-text pt-1">
                    Launch <ArrowRight size={12} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* More Guides */}
        {otherGuides.length > 0 && (
          <section className="mt-10 pt-8 border-t border-border-soft space-y-4">
            <h2 className="text-base font-bold text-text">More ToolOut Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {otherGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  prefetch={false}
                  className="min-w-0 rounded-xl border border-border-soft hover:border-border bg-surface p-4 space-y-1.5 transition-colors"
                >
                  <p className="text-[11px] font-semibold text-accent">
                    {guide.category}
                  </p>
                  <p className="text-sm font-bold text-text leading-snug line-clamp-2">
                    {guide.title}
                  </p>
                  <p className="text-xs text-text-3">{guide.readTime}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Author E-E-A-T Card */}
        <footer className="mt-10 pt-8 border-t border-border-soft space-y-6">
          <div className="rounded-2xl border border-border-soft bg-surface-2 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-bold text-text-3 uppercase tracking-wider mb-2">
              <Sparkles size={13} /> About the Author &amp; ToolOut
            </div>
            <p className="text-sm text-text-2 leading-relaxed">
              Written by <strong className="text-text">{post.author.name}</strong>, creator of
              ToolOut. Most ToolOut utilities run locally in your browser via Canvas, WebAssembly,
              and Web Crypto, while features needing network access are disclosed clearly on each
              page and in our{" "}
              <Link href="/privacy" className="underline text-accent underline-offset-4">
                privacy policy
              </Link>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-text-3">
            <Link href="/blog" className="underline underline-offset-4 hover:text-text">
              ← Back to all guides
            </Link>
            <Link href="/tools" className="underline underline-offset-4 hover:text-text">
              Explore all 33 tools →
            </Link>
          </div>
        </footer>
      </article>
    </>
  );
}
