import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Sparkles } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog-posts";

export const metadata: Metadata = {
  ...pageMetadata(
    "/blog",
    "Guides, Tutorials & Technology Insights | ToolOut Blog",
    "Expert technical guides and practical tutorials on PDF editing, image compression, ATS resume compliance, and private client-side developer tools."
  ),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Blog",
      "@id": "https://www.toolout.online/blog#blog",
      "name": "ToolOut Engineering & Productivity Blog",
      "description":
        "In-depth guides and technical tutorials on document manipulation, web image optimization, resume parsing, and developer utilities.",
      "url": "https://www.toolout.online/blog",
      "publisher": {
        "@type": "Organization",
        "name": "ToolOut",
        "url": "https://www.toolout.online",
      },
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Blog & Guides", "item": "https://www.toolout.online/blog" },
      ],
    },
  ],
};

export default function BlogIndexPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="safe-container py-12 lg:py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-sky-500/20 bg-sky-500/10 text-xs font-semibold text-sky-400">
              <Sparkles size={13} />
              <span>KNOWLEDGE BASE &amp; TUTORIALS</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Practical guides for everyday work.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
              Deep-dive tutorials, technical benchmarks, and step-by-step optimization strategies for documents, media, career tools, and developer utilities.
            </p>
          </div>

          {/* Articles Grid */}
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {BLOG_POSTS.map((post) => (
              <article
                key={post.slug}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121214] p-6 shadow-xs transition-all hover:border-sky-500/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mb-3">
                    <span className="font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-wider text-[11px]">
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2">
                    <Link href={`/blog/${post.slug}`}>
                      <span className="absolute inset-0" aria-hidden="true" />
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-3 text-sm text-slate-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {post.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-zinc-400">By {post.author.name}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 group-hover:translate-x-1 transition-transform">
                    Read article <ArrowRight size={13} />
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* Directory CTA */}
          <div className="mt-16 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#161618] p-8 text-center space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Looking for a specific web utility?</h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-xl mx-auto">
              Explore ToolOut&apos;s full catalog of 33+ free, in-browser tools for PDFs, image compression, JSON formatting, resumes, and code diffing.
            </p>
            <div className="pt-2">
              <Link
                href="/#tool-directory"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-5 py-3 text-sm font-semibold text-white dark:text-slate-900 shadow hover:opacity-90 transition-opacity"
              >
                <BookOpen size={16} /> Explore All Tools
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

