"use client";

import Link from "next/link";
import { Settings, User, Mail, Folder, Timer, type LucideIcon } from "lucide-react";

export interface SidebarNavItem {
  title: string;
  href: string;
  description?: string;
  icon: LucideIcon;
}

export const SIDEBAR_NAV: SidebarNavItem[] = [
  { title: "My Workspace", href: "/account#workspace", icon: User, description: "Your personal workspace" },
  { title: "Saved Tools", href: "/account#saved-tools", icon: Folder, description: "Your saved and favorited tools" },
  { title: "Recently Used", href: "/account#recently-used", icon: Timer, description: "Tools you've used recently" },
  { title: "My Collections", href: "/account#collections", icon: Mail, description: "Organized tool collections" },
  { title: "Settings", href: "/account#settings", icon: Settings, description: "Account and preferences" },
];

export default function Sidebar() {
  return (
    <nav className="sidebar bg-[color:var(--surface-raised)] border-y border border-[var(--border)] flex-shrink-0 w-64 h-full flex flex-col pt-6">
      <div className="flex flex-col gap-4 px-3">
        {SIDEBAR_NAV.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="flex items-start gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-[color:var(--surface-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-soft)]"
            aria-label={item.title}
          >
            <item.icon className="shrink-0 flex-shrink-0 size-4" />
            <span className="hidden sm:inline">{item.title}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
