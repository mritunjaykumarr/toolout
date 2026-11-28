import React from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon | React.ReactNode;
  title: string;
  description: string;
  badge?: string;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  badge,
  action,
  actionLabel,
  onAction,
  className = "",
}: EmptyStateProps) {
  const renderIcon = () => {
    if (React.isValidElement(icon)) {
      return icon;
    }
    if (typeof icon === "function") {
      const IconComponent = icon as LucideIcon;
      return <IconComponent className="w-6 h-6" />;
    }
    return null;
  };

  return (
    <div
      className={`rounded-[18px] border-[1.5px] border-dashed border-[var(--border)] bg-[var(--surface-2)] p-8 sm:p-10 text-center flex flex-col items-center justify-center transition-all ${className}`}
    >
      <div
        className="w-14 h-14 rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center mb-4"
        style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
      >
        {renderIcon()}
      </div>

      {badge && (
        <span className="text-xs uppercase font-bold tracking-[0.1em] px-3 py-1 rounded-md bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] mb-3 font-mono">
          {badge}
        </span>
      )}

      <h3
        className="text-xl font-normal text-[var(--text)] tracking-tight"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        {title}
      </h3>

      <p className="text-sm text-[var(--text-2)] max-w-md mt-2 leading-relaxed">
        {description}
      </p>

      {action ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">{action}</div>
      ) : actionLabel && onAction ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onAction}
            className="editorial-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
