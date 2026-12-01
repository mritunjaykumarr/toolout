"use client";

import "@/app/auth-dashboard.css";
import Link from "next/link";
import { Heart, Timer, ChevronDown, ChevronUp, CloudDownload } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import { StatCard } from "@/components/StatCard";
import { useAuth } from "@/components/AuthProvider";
import { useToolbox } from "@/components/ToolPreferences";
import { type ToolItemData } from "@/components/ToolCard";
import { TOOLS } from "@/lib/tools";

const byId = new Map(TOOLS.map((tool) => [tool.id, tool]));
const lookup = (ids: string[]): ToolItemData[] =>
  ids.map((id) => byId.get(id)).filter((tool): tool is ToolItemData => Boolean(tool));

export default function DashboardClient() {
  const { user, loading } = useAuth();
  const { saved, recent } = useToolbox();

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <p className="text-muted">Loading dashboard...</p>
      </div>
    );
  }

  const savedTools = lookup(saved);
  const recentlyUsed = lookup(recent);
  const totalSaved = savedTools.length;
  const totalRecent = recentlyUsed.length;
  const syncStatus = "Synced";

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="pt-8 pb-6">
        <div className="safe-container flex flex-col gap-6">
          <Sidebar />
          <div className="flex-1 w-full space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <StatCard
                title="Saved Tools"
                value={totalSaved}
                subtitle="Tools in your collections"
                icon={Heart}
                variant="primary"
              />
              <StatCard
                title="Recently Used"
                value={totalRecent}
                subtitle="Last 7 days"
                icon={Timer}
                variant="primary"
              />
              <StatCard
                title="Sync Status"
                value={syncStatus}
                subtitle="Last synced today"
                icon={CloudDownload}
                variant="secondary"
              />
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Saved Tools</h2>

              <div className="flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center mb-3">
                <div>
                  <input
                    type="text"
                    placeholder="Search saved tools..."
                    className="flex-1 rounded-lg border-border px-3 py-2 focus:ring-2 focus-ring-[color:accent-soft] focus:outline-none"
                  />
                  <div className="flex gap-2 mt-2">
                    <select className="rounded-lg border-border px-2 py-1">
                      <option>Sort by: Recent</option>
                      <option>Sort by: Name</option>
                      <option>Sort by: Category</option>
                    </select>
                    <select className="rounded-lg border-border px-2 py-1">
                      <option>View: Grid</option>
                      <option>View: List</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ChevronDown className="size-4" />
                  <ChevronUp className="size-4 hidden" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <article
                      key={tool.id}
                      className="rounded-xl border border-border p-4 flex flex-col h-64 overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col h-full">
                        <span className="absolute top-2 right-2 badge badge-ghost">{tool.badge}</span>
                        <Link href={tool.path} className="flex-1 text-primary hover:text-primary-strong transition-colors flex flex-col h-full">
                          <h3 className="flex-1 line-clamp-2 truncate">{tool.title}</h3>
                          <p className="text-sm line-clamp-1 text-muted truncate">{tool.desc}</p>
                        </Link>
                        <div className="mt-auto flex justify-between pt-2">
                          <span className="text-caption tag tag-outline">{tool.categoryLabel}</span>
                          <Icon aria-hidden="true" />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
