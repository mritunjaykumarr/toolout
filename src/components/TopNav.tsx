"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Bell, Command, Menu, Search, X, ChevronDown, User, LogOut, Settings } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthProvider";
import { ProviderBadge, ProviderIcon, PROVIDER_LABELS } from "./AuthProviderIcon";
import NotificationsDropdown from "./NotificationsDropdown";

export default function TopNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, username, avatarUrl, authProvider, signOut } = useAuth();
  const [query, setQuery] = useState("");
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    dialog.current?.close();
    menuButton.current?.focus();
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    closeMenu();
    router.push(`/?q=${encodeURIComponent(query.trim())}`);
  };

  const handleSignOut = async () => {
    setUserDropdownOpen(false);
    await signOut();
    router.replace("/");
  };

  // Auth screens (login / password reset) are full-bleed and carry their own branding — no site chrome.
  if (pathname === "/login" || pathname.startsWith("/auth")) return null;

  const displayName = username || (user?.email ? user.email.split("@")[0] : "Account");

  return (
    <header className="dashboard-topnav site-header">
      <div className="header-inner">
        {/* Brand */}
        <Link href="/" className="site-brand" aria-label="ToolOut home">
          <span className="brand-mark">
            <Command size={18} strokeWidth={2.4} />
          </span>
          <span className="brand-name">
            toolout<span className="brand-dot">.</span>
          </span>
        </Link>

        {/* Global Search with shortcut badge */}
        <form onSubmit={handleSearch} className="header-search">
          <Search size={15} className="search-icon" />
          <input
            aria-label="Search tools, categories, or keywords"
            placeholder="Find a tool, category, or anything..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd className="search-kbd">Ctrl K</kbd>
        </form>

        {/* Right Action Icons */}
        <div className="header-actions">
          <ThemeToggle />

          {/* Notifications Dropdown */}
          <NotificationsDropdown />

          {/* User Profile Pill & Dropdown */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="header-user-pill"
                aria-expanded={userDropdownOpen}
                aria-label={`User account menu for ${displayName}`}
              >
                <div className="header-avatar-container">
                  <div className="header-avatar-wrap">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={displayName}
                        className="header-avatar-img"
                      />
                    ) : (
                      <div className="header-avatar-fallback">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <ProviderBadge provider={authProvider} size={13} iconSize={8} />
                </div>
                <span className="header-user-name">{displayName}</span>
                <ChevronDown size={14} className="header-chevron" />
              </button>

              {userDropdownOpen && (
                <div
                  className="header-user-dropdown"
                  onMouseLeave={() => setUserDropdownOpen(false)}
                >
                  <div className="dropdown-user-info">
                    <div className="dropdown-user-row">
                      <div className="header-avatar-container dropdown-avatar-container">
                        <div className="header-avatar-wrap dropdown-avatar-wrap">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={displayName}
                              className="header-avatar-img"
                            />
                          ) : (
                            <div className="header-avatar-fallback">
                              {displayName.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <ProviderBadge provider={authProvider} size={15} iconSize={9} />
                      </div>
                      <div className="dropdown-user-details">
                        <p className="dropdown-name">{displayName}</p>
                        <p className="dropdown-email">{user.email}</p>
                      </div>
                    </div>
                    <div className="dropdown-provider-tag">
                      <ProviderIcon provider={authProvider} size={12} />
                      <span>Signed in with {PROVIDER_LABELS[authProvider]}</span>
                    </div>
                  </div>
                  <div className="dropdown-links">
                    <Link
                      href="/account"
                      onClick={() => setUserDropdownOpen(false)}
                      className="dropdown-link"
                    >
                      <User size={14} /> My Workspace
                    </Link>
                    <Link
                      href="/account#settings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="dropdown-link"
                    >
                      <Settings size={14} /> Account Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="dropdown-link is-danger"
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link className="header-auth" href="/login">
              <User size={15} />
              <span>Log in</span>
            </Link>
          )}

          {/* Mobile hamburger button */}
          <button
            ref={menuButton}
            type="button"
            className="mobile-menu-button"
            onClick={() => dialog.current?.showModal()}
            aria-label="Open navigation"
            aria-haspopup="dialog"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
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
            <span>Navigation</span>
            <button type="button" onClick={closeMenu} aria-label="Close navigation">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSearch} className="mobile-search">
            <Search size={18} />
            <input
              aria-label="Search tools"
              placeholder="Find a tool..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" aria-label="Search">
              <ArrowUpRight size={18} />
            </button>
          </form>

          <nav aria-label="Mobile navigation">
            {user && (
              <div className="mobile-user-card">
                <div className="header-avatar-container">
                  <div className="header-avatar-wrap">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={displayName}
                        className="header-avatar-img"
                      />
                    ) : (
                      <div className="header-avatar-fallback">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <ProviderBadge provider={authProvider} size={13} iconSize={8} />
                </div>
                <div className="mobile-user-details">
                  <span className="mobile-user-name">{displayName}</span>
                  <span className="mobile-user-provider">Signed in via {PROVIDER_LABELS[authProvider]}</span>
                </div>
              </div>
            )}
            <Link href="/account#workspace" onClick={closeMenu}>
              My Workspace <ArrowUpRight size={16} />
            </Link>
            <Link href="/account#saved-tools" onClick={closeMenu}>
              Saved Tools <ArrowUpRight size={16} />
            </Link>
            <Link href="/account#recently-used" onClick={closeMenu}>
              Recently Used <ArrowUpRight size={16} />
            </Link>
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="text-left w-full text-red-400 py-2 flex items-center justify-between"
              >
                Sign out <LogOut size={16} />
              </button>
            ) : (
              <Link href="/login" onClick={closeMenu}>
                Log in <ArrowUpRight size={16} />
              </Link>
            )}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
