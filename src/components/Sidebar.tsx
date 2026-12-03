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
  FileText,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface SidebarNavItem {
  title: string;
  tabKey: string;
  href: string;
  icon: LucideIcon;
  isRoute?: boolean;
}

export const SIDEBAR_NAV: SidebarNavItem[] = [
  { title: "My Workspace", tabKey: "workspace", href: "/account#workspace", icon: LayoutDashboard },
  { title: "Invoices", tabKey: "invoices", href: "/invoices", icon: FileText, isRoute: true },
  { title: "Team & Orgs", tabKey: "team-orgs", href: "/org/members", icon: Users, isRoute: true },
  { title: "Saved Tools", tabKey: "saved-tools", href: "/account#saved-tools", icon: Folder },
  { title: "Recently Used", tabKey: "recently-used", href: "/account#recently-used", icon: Timer },
  { title: "My Collections", tabKey: "collections", href: "/account#collections", icon: Mail },
  { title: "Settings", tabKey: "settings", href: "/account#settings", icon: Settings },
];

interface SidebarProps {
  activeTab?: string;
  onSelectTab?: (tabKey: string) => void;
}

export default function Sidebar({ activeTab = "workspace", onSelectTab }: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Dashboard Sidebar">
      <div className="sidebar-nav-list">
        {SIDEBAR_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.tabKey;

          if (item.isRoute) {
            return (
              <Link
                key={item.tabKey}
                href={item.href}
                className={`sidebar-nav-item ${isActive ? "is-active" : ""}`}
                aria-label={item.title}
              >
                <Icon size={18} className="sidebar-item-icon" />
                <span className="sidebar-item-label">{item.title}</span>
              </Link>
            );
          }

          return (
            <button
              key={item.tabKey}
              type="button"
              onClick={() => onSelectTab?.(item.tabKey)}
              className={`sidebar-nav-item ${isActive ? "is-active" : ""}`}
              aria-label={item.title}
            >
              <Icon size={18} className="sidebar-item-icon" />
              <span className="sidebar-item-label">{item.title}</span>
            </button>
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
