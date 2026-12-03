"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Menu, Search, X, Command, User } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthProvider";
import { ProviderBadge, PROVIDER_LABELS } from "./AuthProviderIcon";
import OrgSwitcher from "./OrgSwitcher";
import GlobalCommandPalette from "./GlobalCommandPalette";

const links = [
  { href: "/#tool-directory", label: "All tools" },
  { href: "/invoices", label: "Invoices" },
  { href: "/blog", label: "Blog" },
  { href: "/#collections", label: "Collections" },
  { href: "/#saved-tools", label: "Saved tools" },
  { href: "/about", label: "Our story" },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, username, avatarUrl, authProvider } = useAuth();
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = requestAnimationFrame(() => setScrolled(window.scrollY > 8));
    const update = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
    };
  }, []);

  const closeMenu = () => {
    dialog.current?.close();
    menuButton.current?.focus();
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    closeMenu();
    router.push(`/?q=${encodeURIComponent(query.trim())}#tool-directory`);
    window.dispatchEvent(new Event("toolout-url-change"));
  };

  // Auth screens (login / password reset) are full-bleed and carry their own branding — no site chrome.
  if (
    pathname === "/login" ||
    pathname.startsWith("/auth") ||
    pathname === "/account" ||
    pathname.startsWith("/dashboard")
  ) {
    return null;
  }

  return (
    <>
      <GlobalCommandPalette />
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="safe-container header-inner">
        {/* Brand Logo: Ink rounded square + Instrument Serif 34px with vermilion period */}
        <Link href="/" className="site-brand" aria-label="ToolOut home">
          <span className="brand-mark">
            <Command size={20} strokeWidth={2.4} />
          </span>
          <span className="brand-wordmark">
            toolout<span className="brand-dot">.</span>
          </span>
        </Link>

        {/* Desktop Navigation: 15px, medium, 2px vermilion underline on active */}
        <nav className="desktop-navigation" aria-label="Main navigation">
          {links.map((link) => {
            const isActive =
              (link.href === "/invoices" && (pathname.startsWith("/invoices") || pathname.startsWith("/clients") || pathname.startsWith("/org"))) ||
              (link.href === "/blog" && pathname === "/blog") ||
              (link.href === "/about" && pathname === "/about") ||
              (link.href === "/#tool-directory" && pathname === "/");
            return (
              <Link
                key={link.label}
                href={link.href}
                prefetch={false}
                onClick={() => {
                  if (link.href.startsWith("/#") && pathname === "/") {
                    requestAnimationFrame(() => window.dispatchEvent(new Event("toolout-url-change")));
                  }
                }}
                className={`editorial-nav-link ${isActive ? "is-active" : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Header Right Actions */}
        <div className="header-actions">
          {/* Find a tool / Ctrl K input hint */}
          <form onSubmit={submit} className="header-search-editorial">
            <Search size={15} className="header-search-ico" />
            <input
              aria-label="Search tools from header"
              placeholder="Find a tool…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <kbd className="header-search-kbd">Ctrl K</kbd>
          </form>

          <ThemeToggle />

          <OrgSwitcher />

          {/* Log in text link / Account badge */}
          {user ? (
            <Link className="header-auth is-account" href="/account" prefetch={false} aria-label="Your account">
              <div className="header-avatar-container header-avatar-container-sm">
                <div className="header-avatar-wrap header-avatar-wrap-sm">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={username ?? "Account"}
                      className="header-avatar-img"
                    />
                  ) : (
                    <div className="header-avatar-fallback">
                      {(username || "A").charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <ProviderBadge provider={authProvider} size={11} iconSize={7} />
              </div>
              <span>{username ?? "Account"}</span>
            </Link>
          ) : (
            <Link className="header-login-link" href="/login" prefetch={false}>
              <User size={15} />
              <span>Log in</span>
            </Link>
          )}

          {/* Solid ink "Open toolbox ↗" button: radius 12, 44px high */}
          <Link className="header-toolbox-btn" href="/#tool-directory" prefetch={false}>
            <span>Open toolbox</span>
            <ArrowUpRight size={15} />
          </Link>

          {/* Mobile hamburger menu */}
          <button
            ref={menuButton}
            type="button"
            className="mobile-menu-button"
            onClick={() => dialog.current?.showModal()}
            aria-label="Open navigation"
            aria-haspopup="dialog"
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dialog */}
      <dialog
        ref={dialog}
        className="mobile-navigation-dialog"
        aria-label="Site navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        onCancel={() => menuButton.current?.focus()}
      >
        <div className="mobile-menu-inner">
          <div className="mobile-menu-heading">
            <span className="mobile-menu-brand">toolout<span className="brand-dot">.</span></span>
            <button
              type="button"
              className="mobile-menu-close"
              onClick={closeMenu}
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={submit} className="mobile-search">
            <Search size={17} />
            <input
              aria-label="Search tools on mobile"
              placeholder="Find a tool…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" aria-label="Search">
              <ArrowUpRight size={17} />
            </button>
          </form>
          <nav aria-label="Mobile navigation">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                prefetch={false}
                onClick={() => {
                  closeMenu();
                  if (link.href.startsWith("/#") && pathname === "/") {
                    requestAnimationFrame(() => window.dispatchEvent(new Event("toolout-url-change")));
                  }
                }}
              >
                <span>{link.label}</span>
                <ArrowUpRight size={17} />
              </Link>
            ))}
            <Link href="/contact" prefetch={false} onClick={closeMenu}>
              <span>Get in touch</span>
              <ArrowUpRight size={17} />
            </Link>
            {user ? (
              <Link href="/account" prefetch={false} onClick={closeMenu} className="flex items-center gap-2">
                <div className="header-avatar-container header-avatar-container-sm">
                  <div className="header-avatar-wrap header-avatar-wrap-sm">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={username ?? "Account"}
                        className="header-avatar-img"
                      />
                    ) : (
                      <div className="header-avatar-fallback">
                        {(username || "A").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <ProviderBadge provider={authProvider} size={11} iconSize={7} />
                </div>
                <span>Your account ({PROVIDER_LABELS[authProvider]})</span>
                <ArrowUpRight size={17} />
              </Link>
            ) : (
              <Link href="/login" prefetch={false} onClick={closeMenu}>
                <span>Log in</span>
                <ArrowUpRight size={17} />
              </Link>
            )}
          </nav>
          <p className="mobile-menu-note">33 everyday tools for real work. 100% free.</p>
        </div>
      </dialog>
    </header>
    </>
  );
}
