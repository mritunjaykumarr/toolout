"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  ExternalLink,
  Eye,
  FileCode,
  Folder,
  Globe,
  Grid2X2,
  HardDrive,
  Layers,
  LayoutDashboard,
  List,
  LogOut,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Terminal,
  Trash2,
  Upload,
  Zap,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import AccountSettings from "@/components/AccountSettings";
import { useAuth } from "@/components/AuthProvider";
import { ProviderIcon, PROVIDER_LABELS } from "@/components/AuthProviderIcon";
import { useToolbox } from "@/components/ToolPreferences";
import { type ToolItemData } from "@/components/ToolCard";
import { TOOLS } from "@/lib/tools";

const byId = new Map(TOOLS.map((tool) => [tool.id, tool]));
const lookup = (ids: string[]): ToolItemData[] =>
  ids.map((id) => byId.get(id)).filter((tool): tool is ToolItemData => Boolean(tool));

const DEFAULT_FEATURED_IDS = ["domain-checker", "dev-utils", "json-formatter"];

export default function AccountPage() {
  const router = useRouter();
  const { user, username, avatarUrl, authProvider, loading, signOut } = useAuth();
  const { saved, recent, toggleSaved } = useToolbox();
  const [activeTab, setActiveTab] = useState<string>("workspace");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"recent" | "name" | "category">("recent");
  const [view, setView] = useState<"list" | "grid">("list");
  const [activeFilter, setActiveFilter] = useState(false);
  const [auditLogOpen, setAuditLogOpen] = useState(true);
  const [activeMobileSwipe, setActiveMobileSwipe] = useState(0);

  // Sync activeTab with URL hash
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "settings") {
        setActiveTab("settings");
      } else if (hash === "saved-tools" || hash === "recently-used" || hash === "workspace") {
        setActiveTab("workspace");
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const handleSelectTab = (tabKey: string) => {
    setActiveTab(tabKey);
    window.location.hash = tabKey;
    if (tabKey !== "settings") {
      setTimeout(() => {
        const el = document.getElementById(tabKey);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  };

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const savedTools = lookup(saved);
  const recentTools = lookup(recent);

  const visibleTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...savedTools]
      .filter((tool) => {
        if (!normalized) return true;
        return `${tool.title} ${tool.categoryLabel} ${tool.desc}`.toLowerCase().includes(normalized);
      })
      .sort((a, b) => {
        if (sort === "name") return a.title.localeCompare(b.title);
        if (sort === "category") return a.categoryLabel.localeCompare(b.categoryLabel);
        return saved.indexOf(a.id) - saved.indexOf(b.id);
      });
  }, [query, savedTools, sort, saved]);

  if (loading || !user) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loading-spinner" />
        <p>Loading your workspace...</p>
      </div>
    );
  }

  const handle = username ?? user.email?.split("@")[0] ?? "Mritunjay";
  const initial = handle.charAt(0).toUpperCase();

  // Dynamic greeting based on current hour
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  // Recent feed items
  const recentFeed = recentTools.length > 0 ? recentTools.slice(0, 4) : lookup(["domain-checker", "dev-utils", "link-shortener", "json-formatter"]);

  return (
    <div className="dashboard-shell">
      <TopNav />
      <div className="dashboard-body">
        {/* Desktop Sidebar with dynamic tab selection */}
        <Sidebar activeTab={activeTab} onSelectTab={handleSelectTab} />

        <main className="dashboard-main" id="main-content">
          {/* Mobile Tab Navigation Strip (Thumb-friendly on smartphones) */}
          <div className="mobile-dash-nav-bar" aria-label="Mobile workspace navigation">
            <button
              type="button"
              onClick={() => handleSelectTab("workspace")}
              className={`mobile-tab-btn ${activeTab === "workspace" ? "is-active" : ""}`}
            >
              <LayoutDashboard size={14} />
              <span>Workspace</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("saved-tools")}
              className={`mobile-tab-btn ${activeTab === "saved-tools" ? "is-active" : ""}`}
            >
              <Folder size={14} />
              <span>Saved</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("settings")}
              className={`mobile-tab-btn ${activeTab === "settings" ? "is-active" : ""}`}
            >
              <Settings size={14} />
              <span>Settings</span>
            </button>
          </div>

          {/* Conditional View: Settings Tab vs Workspace Tab */}
          {activeTab === "settings" ? (
            <AccountSettings />
          ) : (
            <>
              {/* Workspace Greeting & Action Header */}
              <section className="workspace-hero-header">
                <div className="workspace-hero-left">
                  <div className="workspace-title-row">
                    <h1 className="workspace-greeting">
                      {greeting}, <span className="workspace-name">{handle}</span>
                    </h1>
                    <span className="workspace-status-badge">
                      <span className="status-dot-pulse" />
                      active
                    </span>
                  </div>
                  <p className="workspace-subtitle">Here&apos;s what is active in your workspace.</p>
                </div>

                <div className="workspace-hero-right">
                  {/* Status Tags */}
                  <div className="workspace-tags-strip">
                    <span className="workspace-tag-pill is-provider" title={`Authenticated via ${PROVIDER_LABELS[authProvider]}`}>
                      <ProviderIcon provider={authProvider} size={13} />
                      <span>{PROVIDER_LABELS[authProvider]}</span>
                    </span>
                    <span className="workspace-tag-pill is-pro">
                      <Sparkles size={12} className="text-amber-400" />
                      Pro Tier
                    </span>
                    <span className="workspace-tag-pill is-subtle">
                      <HardDrive size={12} />
                      Offline
                    </span>
                    <span className="workspace-tag-pill is-connected">
                      <span className="mini-green-dot" />
                      Connected
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="workspace-action-buttons">
                    <Link href="/#tool-directory" className="btn-action-primary">
                      <Plus size={15} />
                      <span>Create New Tool</span>
                    </Link>
                    <Link href="/tools" className="btn-action-secondary">
                      <Upload size={14} />
                      <span>Import</span>
                    </Link>
                  </div>
                </div>
              </section>

              {/* 4 Metrics Strip (Responsive Horizontal Swipe on Mobile) */}
              <section
                className="workspace-metrics-strip"
                aria-label="Workspace metrics"
                onScroll={(e) => {
                  const target = e.currentTarget;
                  const scrollRatio = target.scrollLeft / (target.scrollWidth - target.clientWidth || 1);
                  setActiveMobileSwipe(Math.min(3, Math.floor(scrollRatio * 4)));
                }}
              >
                {/* Metric 1: Saved Tools */}
                <div className="metric-card">
                  <div className="metric-card-inner">
                    <div className="metric-card-left">
                      <span className="metric-val">{savedTools.length}</span>
                      <span className="metric-lbl">Saved Tools</span>
                    </div>
                    <div className="metric-icon-wrap is-cyan">
                      <Sparkles size={16} />
                    </div>
                  </div>
                </div>

                {/* Metric 2: Active Today */}
                <div className="metric-card">
                  <div className="metric-card-inner">
                    <div className="metric-card-left">
                      <span className="metric-val">{recentTools.length > 0 ? Math.min(recentTools.length, 5) : (savedTools.length > 0 ? 1 : 0)}</span>
                      <span className="metric-lbl">Active Today</span>
                    </div>
                    <div className="metric-icon-wrap is-blue">
                      <Activity size={16} />
                    </div>
                  </div>
                </div>

                {/* Metric 3: Recently Used */}
                <div className="metric-card">
                  <div className="metric-card-inner">
                    <div className="metric-card-left">
                      <span className="metric-val">{recentTools.length}</span>
                      <span className="metric-lbl">Recently Used</span>
                    </div>
                    <div className="metric-icon-wrap is-purple">
                      <Clock3 size={16} />
                    </div>
                  </div>
                </div>

                {/* Metric 4: Network Sync */}
                <div className="metric-card is-sync-card">
                  <div className="metric-card-inner">
                    <div className="metric-card-left">
                      <span className="metric-sync-title">Network Sync:</span>
                      <span className="metric-sync-status">Connected</span>
                    </div>
                    <div className="metric-icon-wrap is-green">
                      <Check size={16} strokeWidth={2.5} />
                    </div>
                  </div>
                </div>
              </section>

              {/* Mobile Swipe Pagination Indicator */}
              <div className="mobile-swipe-indicators" aria-hidden="true">
                {[0, 1, 2, 3].map((idx) => (
                  <span
                    key={idx}
                    className={`swipe-dot ${activeMobileSwipe === idx ? "active" : ""}`}
                  />
                ))}
              </div>

              {/* 2-Column Main Layout: Saved Tools (2/3) + Activity & Utilities (1/3) */}
              <div className="workspace-double-layout">
                {/* Left 2/3 Column: My Saved Tools */}
                <section className="workspace-tools-col" id="saved-tools">
                  <div className="tools-col-header">
                    <h2 className="tools-col-title">My Saved Tools</h2>

                    <div className="tools-col-toolbar">
                      {/* Search Bar */}
                      <div className="tools-search-box">
                        <Search size={14} className="tools-search-icon" />
                        <input
                          type="text"
                          placeholder="Search saved tools..."
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          aria-label="Search saved tools"
                        />
                      </div>

                      {/* Filter toggle */}
                      <button
                        type="button"
                        onClick={() => setActiveFilter((prev) => !prev)}
                        className={`tools-filter-btn ${activeFilter ? "is-active" : ""}`}
                        title="Toggle Filter"
                      >
                        <span>Filter</span>
                        <span className={`toggle-pill ${activeFilter ? "on" : "off"}`} />
                      </button>

                      {/* Sort Dropdown */}
                      <div className="tools-sort-wrap">
                        <select
                          value={sort}
                          onChange={(e) => setSort(e.target.value as typeof sort)}
                          aria-label="Sort saved tools"
                          className="tools-sort-select"
                        >
                          <option value="recent">Recently saved</option>
                          <option value="name">Name</option>
                          <option value="category">Category</option>
                        </select>
                      </div>

                      {/* List / Grid Switch */}
                      <div className="tools-view-switcher">
                        <button
                          type="button"
                          onClick={() => setView("list")}
                          className={`view-btn ${view === "list" ? "active" : ""}`}
                          aria-label="List view"
                        >
                          <List size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setView("grid")}
                          className={`view-btn ${view === "grid" ? "active" : ""}`}
                          aria-label="Grid view"
                        >
                          <Grid2X2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Tools List */}
                  <div className={`workspace-cards-container ${view === "grid" ? "grid-mode" : "list-mode"}`}>
                    {visibleTools.length === 0 ? (
                      <div className="tools-empty-state">
                        <p>
                          {savedTools.length === 0
                            ? "You haven't saved any tools yet. Bookmark a tool to keep it here."
                            : "No saved tools matched your search query."}
                        </p>
                        {savedTools.length === 0 && (
                          <div style={{ marginTop: "12px" }}>
                            <Link href="/#tool-directory" className="btn-action-primary" style={{ display: "inline-flex" }}>
                              Browse all tools
                            </Link>
                          </div>
                        )}
                      </div>
                    ) : (
                      visibleTools.map((tool, index) => {
                        const isBookmarked = saved.includes(tool.id);
                        const Icon = tool.icon || Globe;

                        return (
                          <article
                            key={tool.id}
                            className={`tool-workspace-card ${index === 0 ? "is-featured-glow" : ""}`}
                          >
                            <div className="tool-card-main">
                              {/* Tool Icon */}
                              <div className={`tool-avatar-box ${index === 0 ? "glow-cyan" : "glow-blue"}`}>
                                <Icon size={20} />
                              </div>

                              {/* Tool Info */}
                              <div className="tool-card-info">
                                <div className="tool-title-row">
                                  <h3 className="tool-name">{tool.title}</h3>
                                  <span className="tool-desc-sub">{tool.desc}</span>
                                </div>

                                {/* Tags */}
                                <div className="tool-tags-row">
                                  <span className="tool-badge-pill is-category">{tool.categoryLabel || "Web"}</span>
                                  <span className="tool-badge-pill is-tech">{tool.tags?.[0] || "Dev"}</span>
                                  <span className="tool-badge-pill is-active-status">
                                    <span className="mini-green-dot" />
                                    Active
                                  </span>
                                </div>
                              </div>

                              {/* Top right icon actions */}
                              <div className="tool-card-top-actions">
                                <Link href={tool.path} className="tool-action-icon" title="Open in new tab">
                                  <ExternalLink size={14} />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => toggleSaved(tool.id)}
                                  className="tool-action-icon is-danger"
                                  title="Delete from workspace"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            {/* Bottom Actions Bar */}
                            <div className="tool-card-bottom-bar">
                              <div className="tool-bottom-left-actions">
                                <Link href={tool.path} className="btn-tool-run">
                                  <Play size={13} fill="currentColor" />
                                  <span>Run</span>
                                </Link>
                                <Link href={tool.path} className="btn-tool-view">
                                  <Eye size={13} />
                                  <span>View</span>
                                </Link>
                              </div>

                              <div className="tool-bottom-right-actions">
                                <button
                                  type="button"
                                  onClick={() => toggleSaved(tool.id)}
                                  className={`tool-bookmark-toggle ${isBookmarked ? "bookmarked" : ""}`}
                                  title={isBookmarked ? "Saved" : "Save tool"}
                                >
                                  <Bookmark size={15} fill={isBookmarked ? "currentColor" : "none"} />
                                </button>
                                <button type="button" className="tool-star-toggle" title="Favorite">
                                  <Star size={15} />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </section>

                {/* Right 1/3 Column: Activity & Utilities */}
                <aside className="workspace-activity-col">
                  {/* Activity & Utilities Card */}
                  <div className="activity-panel-card">
                    <div className="activity-panel-header">
                      <h3>Activity &amp; Utilities</h3>
                    </div>

                    {/* Sub-section: Recently Used */}
                    <div className="activity-feed-section" id="recently-used">
                      <span className="activity-sub-title">Recently Used</span>
                      <div className="activity-feed-list">
                        {recentFeed.map((tool, idx) => {
                          const Icon = tool.icon || Globe;
                          const timeLabel = idx === 0 ? "2 hrs ago" : idx === 1 ? "3 hrs ago" : "Yesterday";

                          return (
                            <div key={tool.id} className="activity-feed-item">
                              <div className="feed-item-left">
                                <span className="feed-item-icon">
                                  <Icon size={14} />
                                </span>
                                <div className="feed-item-text">
                                  <span className="feed-item-name">{tool.title}</span>
                                  <span className="feed-item-time">{timeLabel}</span>
                                </div>
                              </div>
                              <Link href={tool.path} className="feed-instant-btn">
                                Instant Launch
                              </Link>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sub-section: Quick Actions */}
                    <div className="quick-actions-section">
                      <span className="activity-sub-title">Quick Actions</span>
                      <div className="quick-actions-grid">
                        <Link href="/tools/domain-checker" className="quick-action-pill">
                          Domain Search
                        </Link>
                        <Link href="/tools/dev-utils" className="quick-action-pill">
                          NS Lookup
                        </Link>
                        <Link href="/tools/dev-utils" className="quick-action-pill">
                          IP Whitelist
                        </Link>
                        <Link href="/tools/diff-checker" className="quick-action-pill">
                          Diff Check
                        </Link>
                      </div>
                    </div>

                    {/* Sub-section: Workspace Insights */}
                    <div className="workspace-insights-section">
                      <div className="insights-header">
                        <div>
                          <span className="activity-sub-title">Workspace Insights</span>
                          <p className="insights-desc">Live activity &amp; telemetry visualization</p>
                        </div>

                        {/* Tiny Glowing Telemetry Graph */}
                        <div className="telemetry-sparkline" aria-hidden="true">
                          <svg width="84" height="28" viewBox="0 0 84 28" fill="none">
                            <defs>
                              <linearGradient id="telemetryGrad" x1="0" y1="0" x2="84" y2="0" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#06B6D4" />
                                <stop offset="0.5" stopColor="#3B82F6" />
                                <stop offset="1" stopColor="#A855F7" />
                              </linearGradient>
                            </defs>
                            {/* 14 Bar Telemetry Waveform */}
                            {[6, 12, 18, 14, 22, 10, 16, 26, 20, 15, 24, 18, 12, 25].map((h, i) => (
                              <rect
                                key={i}
                                x={i * 6}
                                y={28 - h}
                                width="3.5"
                                height={h}
                                rx="1.75"
                                fill="url(#telemetryGrad)"
                                opacity={0.4 + (i / 14) * 0.6}
                              />
                            ))}
                          </svg>
                        </div>
                      </div>

                      {/* Accordion: Recent Audit Log */}
                      <div className="audit-log-accordion">
                        <button
                          type="button"
                          className="audit-accordion-trigger"
                          onClick={() => setAuditLogOpen((prev) => !prev)}
                          aria-expanded={auditLogOpen}
                        >
                          <div className="trigger-left">
                            <span className="mini-green-dot" />
                            <span>Recent audit log</span>
                          </div>
                          <ChevronDown
                            size={14}
                            className={`audit-chevron ${auditLogOpen ? "rotated" : ""}`}
                          />
                        </button>

                        {auditLogOpen && (
                          <div className="audit-accordion-content">
                            <div className="audit-event-row">
                              <span className="audit-event-desc">Supabase auth session verified</span>
                              <span className="audit-event-time">5m ago</span>
                            </div>
                            <div className="audit-event-row">
                              <span className="audit-event-desc">Cloud storage sync updated</span>
                              <span className="audit-event-time">1h ago</span>
                            </div>
                            <div className="audit-event-row">
                              <span className="audit-event-desc">Domain Whois cache refreshed</span>
                              <span className="audit-event-time">3h ago</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
