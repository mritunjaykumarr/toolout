"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Menu, Search, X, Command, User } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthProvider";

const links = [{ href: "/#tool-directory", label: "All tools" }, { href: "/blog", label: "Blog" }, { href: "/#workflows", label: "Collections" }, { href: "/?category=saved#tool-directory", label: "Saved tools" }, { href: "/about", label: "Our story" }];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, username, avatarUrl } = useAuth();
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const closeMenu = () => { dialog.current?.close(); menuButton.current?.focus(); };
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!query.trim()) return; closeMenu(); router.push(`/?q=${encodeURIComponent(query.trim())}#tool-directory`); };
  // Auth screens (login / password reset) are full-bleed and carry their own branding — no site chrome.
  if (pathname === "/login" || pathname.startsWith("/auth") || pathname === "/account" || pathname.startsWith("/dashboard")) return null;
  return <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <div className="safe-container header-inner">
      <Link href="/" className="site-brand" aria-label="ToolOut home"><span className="brand-mark"><Command size={21} strokeWidth={2.3} /></span><span>toolout<span className="brand-dot">.</span></span></Link>
      <nav className="desktop-navigation" aria-label="Main navigation">{links.map(link => <Link key={link.label} href={link.href}>{link.label}</Link>)}</nav>
      <div className="header-actions"><form onSubmit={submit} className="header-search"><Search size={15} /><input aria-label="Search tools from header" placeholder="Find a tool…" value={query} onChange={event => setQuery(event.target.value)} /></form><ThemeToggle />{user ? (
          <Link className="header-auth is-account" href="/account" aria-label="Your account">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={username ?? "Account"}
                className="w-4 h-4 rounded-full object-cover inline-block"
                style={{ width: 18, height: 18, borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              <User size={15} />
            )}
            <span>{username ?? "Account"}</span>
          </Link>
        ) : (
          <Link className="header-auth" href="/login">
            <User size={15} />
            <span>Log in</span>
          </Link>
        )}<Link className="header-explore" href="/#tool-directory">Open toolbox <ArrowUpRight size={15} /></Link><button ref={menuButton} type="button" className="mobile-menu-button" onClick={() => dialog.current?.showModal()} aria-label="Open navigation" aria-haspopup="dialog"><Menu size={21} /></button></div>
    </div>
    <dialog ref={dialog} className="mobile-navigation-dialog" aria-label="Site navigation" onClick={event => { if (event.target === event.currentTarget) closeMenu(); }} onCancel={() => menuButton.current?.focus()}><div className="mobile-menu-inner"><div className="mobile-menu-heading"><span>Find your next tool.</span><button type="button" onClick={closeMenu} aria-label="Close navigation"><X size={22} /></button></div><form onSubmit={submit} className="mobile-search"><Search size={18} /><input aria-label="Search tools on mobile" placeholder="What do you need to do?" value={query} onChange={event => setQuery(event.target.value)} /><button type="submit" aria-label="Search"><ArrowUpRight size={18} /></button></form><nav aria-label="Mobile navigation">{links.map(link => <Link key={link.label} href={link.href} onClick={closeMenu}>{link.label}<ArrowUpRight size={18} /></Link>)}<Link href="/contact" onClick={closeMenu}>Get in touch<ArrowUpRight size={18} /></Link>{user ? (
            <Link href="/account" onClick={closeMenu} className="flex items-center gap-2">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={username ?? "Account"}
                  style={{ width: 20, height: 20, borderRadius: "50%", objectFit: "cover" }}
                />
              ) : null}
              <span>Your account</span>
              <ArrowUpRight size={18} />
            </Link>
          ) : (
            <Link href="/login" onClick={closeMenu}>
              Log in
              <ArrowUpRight size={18} />
            </Link>
          )}</nav><p>Useful tools. A little less busywork.</p></div></dialog>
  </header>;
}
