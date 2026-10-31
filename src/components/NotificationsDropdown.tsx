"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  ExternalLink,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "sync" | "feature" | "security" | "system";
  link?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Cloud Sync Complete",
    message: "Your saved tools, workspace preferences, and recent items are synchronized across all devices.",
    time: "Just now",
    read: false,
    type: "sync",
    link: "/account#workspace",
  },
  {
    id: "notif-2",
    title: "X (Twitter) OAuth 2.0 Active",
    message: "X / Twitter modern OAuth 2.0 authorization is connected and active for one-click login.",
    time: "15m ago",
    read: false,
    type: "security",
    link: "/login",
  },
  {
    id: "notif-3",
    title: "New Tool: Domain Checker & SSL",
    message: "Check live DNS records, SSL certificates, Whois data, and domain availability instantly.",
    time: "2h ago",
    read: false,
    type: "feature",
    link: "/tools/domain-checker",
  },
  {
    id: "notif-4",
    title: "AI ATS Resume Scanner",
    message: "Updated with automated field auto-fill and high-match keyword suggestions.",
    time: "1d ago",
    read: true,
    type: "feature",
    link: "/tools/ats-checker",
  },
  {
    id: "notif-5",
    title: "Workspace Security Verified",
    message: "Supabase authentication guard and session tokens verified secure.",
    time: "2d ago",
    read: true,
    type: "system",
  },
];

export default function NotificationsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("toolout_notifications");
        if (saved) return JSON.parse(saved);
      } catch {
        // Fallback to initial
      }
    }
    return INITIAL_NOTIFICATIONS;
  });
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("toolout_notifications", JSON.stringify(notifications));
    } catch {
      // Ignore quota errors
    }
  }, [notifications]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const filtered = activeTab === "unread"
    ? notifications.filter((n) => !n.read)
    : notifications;

  const getTypeIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "sync":
        return <RefreshCw size={14} className="text-emerald-400" />;
      case "feature":
        return <Sparkles size={14} className="text-blue-400" />;
      case "security":
        return <ShieldCheck size={14} className="text-cyan-400" />;
      default:
        return <Info size={14} className="text-slate-400" />;
    }
  };

  return (
    <div className="relative notifications-wrapper" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`header-icon-btn ${isOpen ? "is-active" : ""}`}
        aria-label="Notifications"
        aria-expanded={isOpen}
        title="Notifications"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="notification-badge" aria-label={`${unreadCount} unread`}>
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Popover */}
      {isOpen && (
        <div className="notifications-dropdown-menu" role="dialog" aria-label="Notifications panel">
          {/* Header */}
          <div className="notif-header">
            <div className="notif-header-title">
              <h3>Notifications</h3>
              {unreadCount > 0 && (
                <span className="notif-pill-count">{unreadCount} new</span>
              )}
            </div>
            <div className="notif-header-actions">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="notif-action-btn"
                  title="Mark all as read"
                >
                  <CheckCheck size={14} />
                  <span>Mark read</span>
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="notif-action-btn is-clear"
                  title="Clear all"
                >
                  <Trash2 size={13} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="notif-close-btn"
                aria-label="Close notifications"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="notif-tabs">
            <button
              type="button"
              className={`notif-tab ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              className={`notif-tab ${activeTab === "unread" ? "active" : ""}`}
              onClick={() => setActiveTab("unread")}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* Notifications List */}
          <div className="notif-list">
            {filtered.length === 0 ? (
              <div className="notif-empty">
                <div className="notif-empty-icon">
                  <Check size={22} />
                </div>
                <p className="notif-empty-title">All caught up!</p>
                <p className="notif-empty-sub">
                  {activeTab === "unread"
                    ? "You have no unread notifications."
                    : "No notifications right now."}
                </p>
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  className={`notif-item ${item.read ? "is-read" : "is-unread"}`}
                  onClick={() => markAsRead(item.id)}
                >
                  <div className={`notif-icon-wrap type-${item.type}`}>
                    {getTypeIcon(item.type)}
                  </div>
                  <div className="notif-content">
                    <div className="notif-item-top">
                      <span className="notif-title">{item.title}</span>
                      <span className="notif-time">
                        <Clock size={11} className="inline mr-1" />
                        {item.time}
                      </span>
                    </div>
                    <p className="notif-message">{item.message}</p>
                    {item.link && (
                      <Link
                        href={item.link}
                        onClick={() => {
                          markAsRead(item.id);
                          setIsOpen(false);
                        }}
                        className="notif-link"
                      >
                        <span>Open details</span>
                        <ExternalLink size={11} />
                      </Link>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => deleteNotification(item.id, e)}
                    className="notif-item-delete"
                    title="Dismiss"
                    aria-label="Dismiss notification"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="notif-footer">
            <span className="notif-status-dot" />
            <span>Workspace live sync • Real-time alerts</span>
          </div>
        </div>
      )}
    </div>
  );
}

