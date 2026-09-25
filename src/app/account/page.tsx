"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Bookmark, Clock, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useToolbox } from "@/components/ToolPreferences";
import { type ToolItemData } from "@/components/ToolCard";
import { TOOLS } from "@/lib/tools";

const byId = new Map(TOOLS.map((tool) => [tool.id, tool]));
const lookup = (ids: string[]): ToolItemData[] =>
  ids.map((id) => byId.get(id)).filter((tool): tool is ToolItemData => Boolean(tool));

export default function AccountPage() {
  const router = useRouter();
  const { user, username, loading, signOut } = useAuth();
  const { saved, recent, toggleSaved } = useToolbox();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="safe-container account-page">
        <p className="account-loading">Loading your workspace…</p>
      </div>
    );
  }

  const savedTools = lookup(saved);
  const recentTools = lookup(recent);
  const handle = username ?? user.email?.split("@")[0] ?? "there";
  const initial = handle.charAt(0).toUpperCase();
  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <div className="safe-container account-page">
      <Link href="/" className="account-back">← Back to tools</Link>

      <header className="account-hero">
        <span className="account-hero-glow" aria-hidden="true" />
        <div className="account-hero-main">
          <span className="account-avatar" aria-hidden="true">{initial}</span>
          <div className="account-hero-text">
            <span className="account-hero-kicker"><Sparkles size={13} /> YOUR WORKSPACE</span>
            <h1>{handle}</h1>
            <p>{user.email}</p>
          </div>
        </div>
        <div className="account-hero-side">
          {memberSince && <span className="account-since">Member since {memberSince}</span>}
          <button type="button" className="account-signout" onClick={handleSignOut}>
            <LogOut size={15} /> Log out
          </button>
        </div>
      </header>

      <div className="account-stats">
        <div className="account-stat">
          <span className="account-stat-icon"><Bookmark size={16} /></span>
          <span className="account-stat-num">{savedTools.length}</span>
          <span className="account-stat-label">Saved tools</span>
        </div>
        <div className="account-stat">
          <span className="account-stat-icon"><Clock size={16} /></span>
          <span className="account-stat-num">{recentTools.length}</span>
          <span className="account-stat-label">Recently used</span>
        </div>
        <div className="account-stat">
          <span className="account-stat-icon"><ShieldCheck size={16} /></span>
          <span className="account-stat-live"><span className="account-live-dot" /> Synced</span>
          <span className="account-stat-label">Across all your devices</span>
        </div>
      </div>

      <section className="account-block">
        <div className="account-block-head">
          <h2><Bookmark size={16} /> Saved tools</h2>
          <Link href="/#tool-directory" className="account-block-link">Browse all <ArrowUpRight size={13} /></Link>
        </div>
        {savedTools.length === 0 ? (
          <p className="account-empty">
            You haven’t saved any tools yet. Tap the bookmark on any tool to pin it here — it’ll follow you to every device you sign in on.
          </p>
        ) : (
          <ul className="account-grid">
            {savedTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <li key={tool.id} className="account-card">
                  <Link href={tool.path} className="account-card-body">
                    <span className="account-card-icon"><Icon size={19} /></span>
                    <span className="account-card-text">
                      <strong>{tool.title}</strong>
                      <span>{tool.categoryLabel}</span>
                    </span>
                    <ArrowUpRight size={15} className="account-card-go" />
                  </Link>
                  <button
                    type="button"
                    className="account-remove"
                    onClick={() => toggleSaved(tool.id)}
                    aria-label={`Remove ${tool.title} from saved`}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="account-block">
        <div className="account-block-head">
          <h2><Clock size={16} /> Recently used</h2>
        </div>
        {recentTools.length === 0 ? (
          <p className="account-empty">Tools you open will show up here for quick access.</p>
        ) : (
          <ul className="account-recent">
            {recentTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <li key={tool.id}>
                  <Link href={tool.path}>
                    <Icon size={15} /> {tool.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
