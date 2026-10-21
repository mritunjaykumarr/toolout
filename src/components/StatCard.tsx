"use client";

import { Heart, Timer, CloudDownload } from "lucide-react";

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: typeof Heart | typeof Timer | typeof CloudDownload;
  variant?: "primary" | "secondary";
}

export function StatCard({ title, value, subtitle, icon, variant = "primary" }: StatCardProps) {
  const bg = variant === "primary" 
    ? "bg-[color:var(--surface-raised)] border border-[var(--border)]" 
    : "bg-[color:var(--surface-soft)] rounded-lg p-4";
  const textColor = variant === "primary" 
    ? "text-[color:var(--text)]" 
    : "text-[color:var(--text-muted)]";

  return (
    <div className={bg} style={{ padding: variant === "secondary" ? "1.5rem 1.25rem" : "1.5rem 1.5rem" }}>
      <div className="flex items-start gap-3">
        <icon className="size-5 mt-1 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className={textColor} style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>{title}</p>
          <p className={variant === "primary" ? "text-2xl font-medium" : "text-lg medium"}>{value}</p>
          {subtitle && <p className={textColor + " text-sm"}>{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}