"use client";

import Link from "next/link";
import {
  Folder,
  LayoutDashboard,
  Mail,
  Settings,
  Timer,
  Crown,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

export interface SidebarNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const SIDEBAR_NAV: SidebarNavItem[] = [
  { title: "My Workspace", href: "/account#workspace", icon: LayoutDashboard },
  { title: "Saved Tools", href: "/account#saved-tools", icon: Folder },
  { title: "Recently Used", href: "/account#recently-used", icon: Timer },
  { title: "My Collections", href: "/account#collections", icon: Mail },
  { title: "Settings", href: "/account#settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Dashboard Sidebar">
      <div className="sidebar-nav-list">
        {SIDEBAR_NAV.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === 0;

          return (
            <Link
              key={item.title}
              href={item.href}
              className={`sidebar-nav-item ${isActive ? "is-active" : ""}`}
              aria-label={item.title}
            >
              <Icon size={18} className="sidebar-item-icon" />
              <span className="sidebar-item-label">{item.title}</span>
            </Link>
          );
        })}
      </div>

      {/* Pro Upgrade Callout Card */}
      <div className="sidebar-pro-card">
        <div className="sidebar-pro-header">
          <div className="sidebar-pro-badge">
            <Crown size={16} />
          </div>
          <div className="sidebar-pro-text">
            <h4>Unlock More</h4>
            <p>Get premium tools and advanced features.</p>
          </div>
        </div>
        <Link href="/pricing" className="sidebar-pro-btn">
          <span>Upgrade to Pro</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </aside>
  );
}
