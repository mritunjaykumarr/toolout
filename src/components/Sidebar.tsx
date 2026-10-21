"use client";

import { NavMenu as Menu, Settings, LogOut, User, Search, Mail, Folder, Heart, Timer, ChevronDown, ChevronUp } from "lucide-react";
import { useAirtable } from "@/hooks/useAirtable";

export interface SidebarNavItem {
  title: string;
  href: string;
  description?: string;
  icon: typeof Menu | typeof Settings | typeof LogOut | typeof User | typeof Search | typeof Mail | typeof Folder | typeof Heart | typeof Timer;
}

export const SIDEBAR_NAV: SidebarNavItem[] = [
  { title: "My Workspace", href: "/dashboard", icon: User, description: "Your personal workspace" },
  { title: "Saved Tools", href: "/dashboard/saved", icon: Folder, description: "Your saved and favorited tools" },
  { title: "Recently Used", href: "/dashboard/recent", icon: Timer, description: "Tools you've used recently" },
  { title: "My Collections", href: "/dashboard/collections", icon: Mail, description: "Organized tool collections" },
  { title: "Settings", href: "/dashboard/settings", icon: Settings, description: "Account and preferences" },
];

export default function Sidebar() {
  return (
    <nav className="sidebar bg-[color:var(--surface-raised)] border-y border border-[var(--border)] flex-shrink-0 w-64 h-full flex flex-col pt-6">
      <div className="flex flex-col gap-4 px-3">
        {SIDEBAR_NAV.map((item) => (
          <button
            key={item.title}
            href={item.href}
            className="flex items-start gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-[color:var(--surface-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-soft)]"
            aria-label={item.title}
          >
            <item.icon className="shrink-0 flex-shrink-0 size-4" />
            <span className="hidden sm:inline">{item.title}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}