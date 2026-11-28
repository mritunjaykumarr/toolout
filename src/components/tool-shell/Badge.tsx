import React from 'react';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
  icon?: React.ReactNode;
}

export default function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
  icon,
}: BadgeProps) {
  const variantStyles: Record<BadgeVariant, string> = {
    neutral: 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)]',
    success: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/25',
    warning: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/25',
    danger: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/25',
    info: 'bg-[var(--info-soft)] text-[var(--info)] border-[var(--info)]/25',
    accent: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30',
  };

  const sizeStyles: Record<BadgeSize, string> = {
    sm: 'px-2.5 py-0.5 text-[12px]',
    md: 'px-3 py-1 text-[12.5px]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-semibold tracking-wide uppercase transition-colors ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
