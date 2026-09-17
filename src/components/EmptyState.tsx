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
      className={`rounded-2xl border border-dashed border-slate-700/60 bg-slate-900/40 p-8 sm:p-12 text-center flex flex-col items-center justify-center transition-all ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center mb-3 shadow-inner">
        {renderIcon()}
      </div>

      {badge && (
        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20 mb-2 font-mono">
          {badge}
        </span>
      )}

      <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight">
        {title}
      </h3>

      <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-1.5 leading-relaxed">
        {description}
      </p>

      {action ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{action}</div>
      ) : actionLabel && onAction ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onAction}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
