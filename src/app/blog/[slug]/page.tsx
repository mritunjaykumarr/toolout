import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Calendar, Clock, ExternalLink, Sparkles, User, Wrench } from "lucide-react";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog-posts";
import { pageMetadata } from "@/lib/seo";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  if (!post) return {};

  return {
    ...pageMetadata(`/blog/${post.slug}`, `${post.title} | ToolOut`, post.description),
    openGraph: {
      title: `${post.title} | ToolOut`,
      description: post.description,
      type: "article",
      publishedTime: post.publishedAt,
      authors: [post.author.name],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((item) => item.slug === slug);

  if (!post) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `https://www.toolout.online/blog/${post.slug}#article`,
        "headline": post.title,
        "description": post.description,
        "datePublished": post.publishedAt,
        "dateModified": post.publishedAt,
        "author": {
          "@type": "Person",
          "name": post.author.name,
          "jobTitle": post.author.role,
        },
        "publisher": {
          "@type": "Organization",
          "name": "ToolOut",
          "url": "https://www.toolout.online",
          "logo": {
            "@type": "ImageObject",
            "url": "https://www.toolout.online/icon.svg",
          },
        },
        "mainEntityOfPage": `https://www.toolout.online/blog/${post.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
          { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://www.toolout.online/blog" },
          { "@type": "ListItem", "position": 3, "name": post.title, "item": `https://www.toolout.online/blog/${post.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="safe-container py-12 lg:py-16">
        <article className="max-w-3xl mx-auto">
          {/* Navigation */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-sky-600 dark:hover:text-white transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Back to all guides
          </Link>

          {/* Article Header */}
          <header className="space-y-4 border-b border-slate-200 dark:border-zinc-800 pb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="px-2.5 py-1 rounded-full border border-sky-500/20 bg-sky-500/10 font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-wider text-[11px]">
                {post.category}
              </span>
              <span className="flex items-center gap-1 text-slate-500 dark:text-zinc-400">
                <Calendar size={13} /> {post.publishedAt}
              </span>
              <span className="text-slate-300 dark:text-zinc-700">·</span>
              <span className="flex items-center gap-1 text-slate-500 dark:text-zinc-400">
                <Clock size={13} /> {post.readTime}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              {post.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-300 leading-relaxed">
              {post.description}
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <User size={14} /> {post.author.name}
              </span>
              <span>—</span>
              <span>{post.author.role}</span>
            </div>
          </header>

          {/* Tool Recommendation Callout */}
          <div className="my-8 rounded-2xl border border-sky-500/20 bg-sky-50/50 dark:bg-sky-950/20 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <Wrench size={14} />
                <span>RECOMMENDED FREE TOOL</span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {post.relatedTool.name}
              </p>
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                Run this workflow directly in your web browser with zero server uploads.
              </p>
            </div>
            <Link
              href={post.relatedTool.href}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors shrink-0 shadow-xs"
            >
              Open Tool <ArrowRight size={13} />
            </Link>
          </div>

          {/* Body Content */}
          <div className="space-y-6 text-slate-700 dark:text-zinc-300 text-base leading-8 font-normal">
            {post.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {/* Author Card & Editorial Disclosure */}
          <footer className="mt-12 pt-8 border-t border-slate-200 dark:border-zinc-800 space-y-6">
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#151518] p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                <Sparkles size={13} /> About the Author &amp; Platform
              </div>
              <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                Written and reviewed by <strong>{post.author.name}</strong>, creator of ToolOut. ToolOut provides free in-browser tools built with privacy-first engineering, ensuring files and personal drafts are processed locally on your device without server interception.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-400">
              <Link href="/blog" className="underline hover:text-slate-900 dark:hover:text-white">
                ← Back to all guides
              </Link>
              <Link href="/#tool-directory" className="underline hover:text-slate-900 dark:hover:text-white">
                Explore ToolOut directory →
              </Link>
            </div>
          </footer>
        </article>
      </main>
    </>
  );
}

