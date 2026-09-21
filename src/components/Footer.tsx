import Link from "next/link";
import { ArrowUpRight, Lock, ShieldCheck } from "lucide-react";
import IndiaFlag from "./IndiaFlag";

const footerGroups = [
  { title: "Popular", links: [{ label: "PDF Editor", href: "/tools/pdf-editor" }, { label: "Resume Builder", href: "/tools/resume-builder" }, { label: "Image Compressor", href: "/tools/image-resizer" }, { label: "PDF Suite", href: "/tools/pdf-suite" }] },
  { title: "Explore", links: [{ label: "All tools", href: "/#tool-directory" }, { label: "Career tools", href: "/?q=resume#tool-directory" }, { label: "Developer tools", href: "/?q=json#tool-directory" }, { label: "About ToolOut", href: "/about" }] },
  { title: "Support", links: [{ label: "Contact", href: "/contact" }, { label: "Sitemap", href: "/sitemap" }, { label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }] },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-700/70 bg-[#060e1a]">
      <div className="safe-container py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[1.45fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-sky-200 to-sky-400 text-sm font-black text-slate-950">T</span><span><strong className="block text-base tracking-[-.04em] text-white">ToolOut</strong><small className="block text-[.62rem] font-semibold uppercase tracking-[.13em] text-slate-500">simple online tools</small></span></Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">A calmer place to edit files, prepare work, and complete everyday tasks online.</p>
            <div className="mt-5 flex items-center gap-2 text-xs text-sky-200"><Lock className="h-3.5 w-3.5" />Privacy-first by design</div>
          </div>
          {footerGroups.map((group) => <div key={group.title}><h2 className="text-xs font-bold uppercase tracking-[.13em] text-slate-300">{group.title}</h2><ul className="mt-4 space-y-2.5">{group.links.map((link) => <li key={link.href}><Link href={link.href} className="text-xs text-slate-400 transition-colors hover:text-sky-200">{link.label}</Link></li>)}</ul></div>)}
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-sky-300" />© {new Date().getFullYear()} ToolOut. Built for useful work.</div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 shadow-xs">
              <IndiaFlag className="h-3 w-[18px] rounded-[2px] shadow-sm shrink-0" /> Engineered in India
            </span>
          </div>
          <div className="flex items-center gap-4"><Link href="https://mritify.online" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-sky-200">Mritunjay Kumar <ArrowUpRight className="h-3 w-3" /></Link><Link href="https://github.com/mritunjaykumarr" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-sky-200">GitHub <ArrowUpRight className="h-3 w-3" /></Link></div></div>
      </div>
    </footer>
  );
}
