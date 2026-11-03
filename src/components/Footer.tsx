"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Command } from "lucide-react";
const groups = [
  { title: "THE TOOLBOX", links: [{ label: "PDF Editor", href: "/tools/pdf-editor" }, { label: "Resume Builder", href: "/tools/resume-builder" }, { label: "Image Compressor", href: "/tools/image-resizer" }, { label: "All tools", href: "/tools" }] },
  { title: "A LITTLE MORE", links: [{ label: "Blog & Guides", href: "/blog" }, { label: "Our story", href: "/about" }, { label: "Collections", href: "/#workflows" }, { label: "Saved tools", href: "/?category=saved#tool-directory" }, { label: "Your account", href: "/account" }, { label: "Sitemap", href: "/sitemap" }] },
  { title: "HERE TO HELP", links: [{ label: "Contact & feedback", href: "/contact" }, { label: "Privacy policy", href: "/privacy" }, { label: "Terms of use", href: "/terms" }] },
];
export default function Footer() {
  const pathname = usePathname();
  // Match Header: the login / password-reset screens stand alone with no site chrome.
  if (pathname === "/login" || pathname.startsWith("/auth") || pathname === "/account" || pathname.startsWith("/dashboard")) return null;
  return <footer className="site-footer"><div className="safe-container"><div className="footer-grid"><div><Link href="/" className="site-brand" aria-label="ToolOut home"><span className="brand-mark"><Command size={21} strokeWidth={2.3} /></span><span>toolout<span className="brand-dot">.</span></span></Link><p>Small tools for the things that matter.<br />A little less busywork, every day.</p><span className="footer-india">Built in India. Made for everyone.</span></div>{groups.map(group => <div key={group.title}><h2>{group.title}</h2><ul>{group.links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul></div>)}</div><div className="footer-bottom"><span>© {new Date().getFullYear()} ToolOut. Make something happen.</span><Link href="https://mritify.online" target="_blank" rel="noopener noreferrer">A project by Mritunjay Kumar <ArrowUpRight size={12} /></Link></div></div></footer>;
}
