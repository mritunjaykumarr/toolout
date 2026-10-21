export const metadata = pageMetadata("/tools", "Browse Free Online Tools by Task | ToolOut", "Find tools for PDFs, images, resumes, text, code, quizzes and everyday work. Browse by task and open the workspace you need.");

export default function ToolsDirectory() {
  return (
    <div className="safe-container py-12">
      <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span>Tools</span></nav>
      <h1 className="mt-6 text-3xl font-semibold">Find the right tool for your task</h1>
      <p className="mt-3">Choose a workspace below. Each tool explains its features and data handling.</p>
      {CATEGORIES.filter(category => ![ "all", "trending" ].includes(category.key)).map(category => (
        <section key={category.key} id={category.key} className="mt-10">
          <h2 className="text-2xl font-semibold">{category.label}</h2><p className="mt-2">{category.description}</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{TOOLS.filter(tool => tool.category === category.key).map(tool => (
            <li key={tool.id} className="rounded-xl border border-slate-300 p-5 dark:border-slate-700">
              <Link href={tool.path} className="font-semibold underline">{tool.title}</Link><p className="mt-2 text-sm">{tool.desc}</p>
            </li>
          ))}</ul>
        </section>
      ))}
    </div>
  );
}
import { pageMetadata } from "@/lib/seo";
}
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/tools", "Browse Free Online Tools by Task | ToolOut", "Find tools for PDFs, images, resumes, text, code, quizzes and everyday work. Browse by task and open the workspace you need.");

export default function ToolsDirectory() {
  return <div className="safe-container py-12">
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span>Tools</span></nav>
    <h1 className="mt-6 text-3xl font-semibold">Find the right tool for your task</h1>
    <p className="mt-3">Choose a workspace below. Each tool explains its features and data handling.</p>
    {CATEGORIES.filter(category => !["all", "trending"].includes(category.key)).map(category => <section key={category.key} id={category.key} className="mt-10">
      <h2 className="text-2xl font-semibold">{category.label}</h2><p className="mt-2">{category.description}</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{TOOLS.filter(tool => tool.category === category.key).map(tool => <li key={tool.id} className="rounded-xl border border-slate-300 p-5 dark:border-slate-700">
        <Link href={tool.path} className="font-semibold underline">{tool.title}</Link><p className="mt-2 text-sm">{tool.desc}</p>
      </li>)}</ul>
    </section>)}
  </div>;
}
