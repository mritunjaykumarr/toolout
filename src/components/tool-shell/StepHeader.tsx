import React from "react";

interface StepHeaderProps {
  step: number | string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export default function StepHeader({
  step,
  title,
  subtitle,
  badge,
  action,
  className = "",
}: StepHeaderProps) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-soft)] ${className}`}>
      <div className="flex items-center gap-2.5">
        <span className="w-7 h-7 rounded-lg bg-[var(--surface-2)] text-[var(--accent)] border border-[var(--border)] font-mono font-bold text-xs flex items-center justify-center shrink-0 shadow-[1px_1px_0_var(--border)]">
          {step}
        </span>
        <h2 className="text-sm font-bold tracking-tight text-[var(--text)] m-0">
          {title}
        </h2>
        {badge}
      </div>
      {(subtitle || action) && (
        <div className="flex items-center gap-2 text-xs text-[var(--text-3)]">
          {subtitle && <span>{subtitle}</span>}
          {action}
        </div>
      )}
    </div>
  );
}
