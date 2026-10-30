"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  Check,
  ChevronRight,
  Clock3,
  Grid2X2,
  List,
  LogOut,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import { useAuth } from "@/components/AuthProvider";
import { useToolbox } from "@/components/ToolPreferences";
import { type ToolItemData } from "@/components/ToolCard";
import { TOOLS } from "@/lib/tools";

const byId = new Map(TOOLS.map((tool) => [tool.id, tool]));
const lookup = (ids: string[]): ToolItemData[] =>
  ids.map((id) => byId.get(id)).filter((tool): tool is ToolItemData => Boolean(tool));

export default function AccountPage() {
  const router = useRouter();
  const { user, username, avatarUrl, loading, signOut } = useAuth();
  const { saved, recent, toggleSaved } = useToolbox();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"recent" | "name" | "category">("recent");
  const [view, setView] = useState<"grid" | "list">("list");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const savedTools = lookup(saved);
  const recentTools = lookup(recent);

  const visibleTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...savedTools]
      .filter(
        (tool) =>
          !normalized ||
          `${tool.title} ${tool.categoryLabel} ${tool.desc}`.toLowerCase().includes(normalized)
      )
      .sort((a, b) =>
        sort === "name"
          ? a.title.localeCompare(b.title)
          : sort === "category"
          ? a.categoryLabel.localeCompare(b.categoryLabel)
          : saved.indexOf(a.id) - saved.indexOf(b.id)
      );
  }, [query, savedTools, sort, saved]);

  if (loading || !user) {
    return (
      <div className="dashboard-loading">
        <p>Loading your workspace...</p>
      </div>
    );
  }

  const handle = username ?? user.email?.split("@")[0] ?? "there";
  const initial = handle.charAt(0).toUpperCase();
  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "September 2026";

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <div className="dashboard-shell">
      <TopNav />
      <div className="dashboard-body">
        <Sidebar />
        <main className="dashboard-main" id="main-content">
          {/* Profile Header Card */}
          <section className="dashboard-profile" id="workspace">
            <div className="dashboard-profile-copy">
              <span className="dashboard-eyebrow">MY WORKSPACE</span>
              <div className="dashboard-identity">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={handle}
                    className="dashboard-avatar"
                  />
                ) : (
                  <span className="dashboard-avatar" aria-hidden="true">
                    {initial}
                  </span>
                )}
                <div className="dashboard-identity-text">
                  <h1>{handle}</h1>
                  <p>{user.email}</p>
                </div>
              </div>
            </div>

            <div className="dashboard-profile-meta">
              <div className="member-since-badge">
                <Calendar size={15} />
                <span>
                  Member since <strong className="font-medium text-slate-300">{memberSince}</strong>
                </span>
              </div>
              <button
                type="button"
                className="dashboard-signout"
                onClick={handleSignOut}
                aria-label="Sign out of account"
              >
                <LogOut size={14} />
                <span>Log out</span>
              </button>
            </div>
          </section>

          {/* Statistics Grid */}
          <section className="dashboard-stat-grid" aria-label="Workspace statistics">
            {/* Saved Tools Stat */}
            <Link href="#saved-tools" className="dashboard-stat group">
              <span className="dashboard-stat-icon stat-blue">
                <Bookmark size={18} />
              </span>
              <div className="dashboard-stat-info">
                <strong>{savedTools.length}</strong>
                <span>Saved tools</span>
              </div>
              <ChevronRight size={16} className="dashboard-stat-arrow" />
            </Link>

            {/* Recently Used Stat */}
            <Link href="#recently-used" className="dashboard-stat group">
              <span className="dashboard-stat-icon stat-purple">
                <Clock3 size={18} />
              </span>
              <div className="dashboard-stat-info">
                <strong>{recentTools.length}</strong>
                <span>Recently used</span>
              </div>
              <ChevronRight size={16} className="dashboard-stat-arrow" />
            </Link>

            {/* Sync Status Stat */}
            <div className="dashboard-stat is-status">
              <span className="dashboard-stat-icon stat-green">
                <ShieldCheck size={18} />
              </span>
              <div className="dashboard-stat-info">
                <strong>Synced</strong>
                <span>Across your devices</span>
              </div>
              <div className="dashboard-stat-check">
                <Check size={14} strokeWidth={2.5} />
              </div>
            </div>
          </section>

          {/* Saved Tools Panel */}
          <section className="saved-tools-panel" id="saved-tools">
            <div className="saved-tools-heading">
              <div>
                <span className="dashboard-eyebrow">YOUR TOOLBOX</span>
                <h2>Saved tools</h2>
                <p>Keep your most useful workspaces one click away.</p>
              </div>
              <Link href="/#tool-directory" className="dashboard-browse">
                Browse all <ArrowUpRight size={14} />
              </Link>
            </div>

            {/* Search and Sort Toolbar */}
            <div className="saved-tools-controls">
              <label className="saved-search">
                <Search size={15} />
                <input
                  aria-label="Search saved tools"
                  placeholder="Search saved tools..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>

              <div className="controls-right-group">
                <label className="saved-sort">
                  <SlidersHorizontal size={14} />
                  <span>Sort</span>
                  <select
                    aria-label="Sort saved tools"
                    value={sort}
                    onChange={(event) => setSort(event.target.value as typeof sort)}
                  >
                    <option value="recent">Recently saved</option>
                    <option value="name">Name</option>
                    <option value="category">Category</option>
                  </select>
                </label>

                <div className="saved-view-toggle" aria-label="Saved tools view">
                  <button
                    type="button"
                    className={view === "list" ? "active" : ""}
                    onClick={() => setView("list")}
                    aria-label="List view"
                    title="List view"
                  >
                    <List size={16} />
                  </button>
                  <button
                    type="button"
                    className={view === "grid" ? "active" : ""}
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                    title="Grid view"
                  >
                    <Grid2X2 size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Tool Listing or Empty State */}
            {visibleTools.length === 0 ? (
              <div className="saved-tools-empty">
                {savedTools.length === 0
                  ? "You haven't saved any tools yet. Bookmark a tool to pin it here."
                  : "No saved tools match your search query."}
              </div>
            ) : (
              <div className={`saved-tool-list ${view === "grid" ? "is-grid" : ""}`}>
                {visibleTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <article className="saved-tool-row" key={tool.id}>
                      <Link href={tool.path} className="saved-tool-link">
                        <span className="saved-tool-icon">
                          <Icon size={18} />
                        </span>
                        <span className="saved-tool-copy">
                          <strong>{tool.title}</strong>
                          <span>{tool.desc}</span>
                        </span>
                        <span className="saved-tool-category">{tool.categoryLabel}</span>
                        <ArrowUpRight size={16} className="saved-tool-arrow" />
                      </Link>
                      <button
                        type="button"
                        className="saved-tool-remove"
                        onClick={() => toggleSaved(tool.id)}
                        aria-label={`Remove ${tool.title} from saved`}
                        title="Remove from saved"
                      >
                        Remove
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recently Used Section */}
          <section className="dashboard-recent" id="recently-used">
            <div className="dashboard-recent-header">
              <div>
                <span className="dashboard-eyebrow">QUICK ACCESS</span>
                <h2>Recently used</h2>
              </div>
              <Link href="/#tool-directory" className="dashboard-browse">
                View all <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="dashboard-recent-cards">
              {recentTools.length > 0 ? (
                recentTools.slice(0, 4).map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link href={tool.path} key={tool.id} className="recent-card group">
                      <div className="recent-card-left">
                        <div className="recent-card-icon">
                          <Icon size={18} />
                        </div>
                        <div className="recent-card-text">
                          <span className="recent-title">{tool.title}</span>
                          <span className="recent-desc">{tool.desc}</span>
                        </div>
                      </div>
                      <ChevronRight size={15} className="recent-arrow" />
                    </Link>
                  );
                })
              ) : (
                <div className="recent-empty">
                  <span>Tools you open will automatically show up here for quick access.</span>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
